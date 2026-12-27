import React, { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  Home, Film, Users, ShoppingBag, Bell, Play, MessageCircle,
  Heart, MessageSquare, Share2, PlusCircle, LogOut,
  Search, CheckCheck, Sparkles, Video, Image as ImageIcon,
  UserPlus, Check, Tag, Send
} from 'lucide-react';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'YOUR_SUPABASE_URL';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

type TabType = 'home' | 'reels' | 'friends' | 'marketplace' | 'notifications' | 'youtube' | 'chat';

interface Profile {
  id: string;
  email: string;
  full_name: string;
  username: string;
  avatar_url: string;
  bio: string;
}

interface Post {
  id: string;
  user_id: string;
  module: string;
  title?: string;
  content: string;
  media_url?: string;
  likes_count: number;
  created_at: string;
  profiles?: Profile;
}

interface Room {
  id: string;
  name: string;
  room_type: string;
}

interface Message {
  id: string;
  room_id: string;
  user_id: string;
  content: string;
  created_at: string;
  profiles?: Profile;
}

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [authError, setAuthError] = useState('');

  // Data States
  const [posts, setPosts] = useState<Post[]>([]);
  const [allUsers, setAllUsers] = useState<Profile[]>([]);
  const [followingIds, setFollowingIds] = useState<string[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [newRoomName, setNewRoomName] = useState('');

  // Composer States
  const [composerTitle, setComposerTitle] = useState('');
  const [composerPrice, setComposerPrice] = useState('');
  const [composerText, setComposerText] = useState('');
  const [composerMedia, setComposerMedia] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [commentsMap, setCommentsMap] = useState<Record<string, any[]>>({});
  const [commentInput, setCommentInput] = useState<Record<string, string>>({});

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (data.session?.user) loadOrCreateProfile(data.session.user);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      if (newSession?.user) loadOrCreateProfile(newSession.user);
      else setProfile(null);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) return;
    fetchPosts();
    fetchRooms();
    fetchUsers();

    const postChannel = supabase
      .channel('public:posts')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, () => fetchPosts())
      .subscribe();

    return () => {
      supabase.removeChannel(postChannel);
    };
  }, [session]);

  useEffect(() => {
    if (!selectedRoom) return;
    fetchMessages(selectedRoom.id);

    const msgChannel = supabase
      .channel(`room:${selectedRoom.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `room_id=eq.${selectedRoom.id}` },
        () => fetchMessages(selectedRoom.id)
      )
      .subscribe();

    return () => {
      supabase.removeChannel(msgChannel);
    };
  }, [selectedRoom]);

  async function loadOrCreateProfile(user: any) {
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
    if (data) {
      setProfile(data);
      fetchFollows(user.id);
    } else {
      const uname = (user.email?.split('@')[0] || 'user') + '_' + Math.floor(Math.random() * 900 + 100);
      const newProf = {
        id: user.id,
        email: user.email,
        full_name: fullName || user.email?.split('@')[0] || 'Creator',
        username: uname,
        avatar_url: `https://dicebear.com{encodeURIComponent(user.email || 'U')}`,
        bio: 'Connected on OmniSocial'
      };
      await supabase.from('profiles').upsert(newProf);
      setProfile(newProf);
    }
  }

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    if (authMode === 'signup') {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) setAuthError(error.message);
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setAuthError(error.message);
    }
  }

  async function fetchPosts() {
    const { data } = await supabase
      .from('posts')
      .select('*, profiles(*)')
      .order('created_at', { ascending: false });
    if (data) setPosts(data as any);
  }

  async function fetchUsers() {
    const { data } = await supabase.from('profiles').select('*');
    if (data) setAllUsers(data as Profile[]);
  }

  async function fetchFollows(uid: string) {
    const { data } = await supabase.from('follows').select('following_id').eq('follower_id', uid);
    if (data) setFollowingIds(data.map((f: any) => f.following_id));
  }

  async function toggleFollow(targetId: string) {
    if (!profile) return;
    if (followingIds.includes(targetId)) {
      await supabase.from('follows').delete().eq('follower_id', profile.id).eq('following_id', targetId);
      setFollowingIds((prev) => prev.filter((id) => id !== targetId));
    } else {
      await supabase.from('follows').insert({ follower_id: profile.id, following_id: targetId });
      setFollowingIds((prev) => [...prev, targetId]);
    }
  }

  async function fetchRooms() {
    const { data } = await supabase.from('rooms').select('*').order('created_at', { ascending: true });
    if (data) {
      setRooms(data as Room[]);
      if (!selectedRoom && data.length > 0) setSelectedRoom(data[0] as Room);
    }
  }

  async function fetchMessages(roomId: string) {
    const { data } = await supabase
      .from('messages')
      .select('*, profiles(*)')
      .eq('room_id', roomId)
      .order('created_at', { ascending: true });
    if (data) setMessages(data as any);
  }

  async function createPost() {
    if (!profile || !composerText.trim()) return;
    const dbModule =
      activeTab === 'reels' ? 'gram' :
      activeTab === 'youtube' ? 'tube' :
      activeTab === 'marketplace' ? 'x' : 'feed';

    const finalTitle =
      activeTab === 'marketplace' && composerPrice
        ? `${composerTitle || 'Item'} — ₹${composerPrice}`
        : composerTitle.trim() || null;

    await supabase.from('posts').insert({
      user_id: profile.id,
      module: dbModule,
      title: finalTitle,
      content: composerText.trim(),
      media_url: composerMedia.trim() || null
    });
    setComposerTitle('');
    setComposerPrice('');
    setComposerText('');
    setComposerMedia('');
    fetchPosts();
  }

  async function handleLike(post: Post) {
    await supabase.from('posts').update({ likes_count: post.likes_count + 1 }).eq('id', post.id);
    fetchPosts();
  }

  async function loadComments(postId: string) {
    const { data } = await supabase
      .from('comments')
      .select('*, profiles(*)')
      .eq('post_id', postId)
      .order('created_at', { ascending: true });
    setCommentsMap((prev) => ({ ...prev, [postId]: data || [] }));
  }

  async function addComment(postId: string) {
    const text = commentInput[postId]?.trim();
    if (!text || !profile) return;
    await supabase.from('comments').insert({ post_id: postId, user_id: profile.id, content: text });
    setCommentInput((prev) => ({ ...prev, [postId]: '' }));
    loadComments(postId);
  }

  async function sendChatMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!chatInput.trim() || !selectedRoom || !profile) return;
    await supabase.from('messages').insert({
      room_id: selectedRoom.id,
      user_id: profile.id,
      content: chatInput.trim()
    });
    setChatInput('');
  }

  async function createRoom() {
    if (!newRoomName.trim() || !profile) return;
    const { data } = await supabase
      .from('rooms')
      .insert({ name: newRoomName.trim(), room_type: 'whatsapp_dm', created_by: profile.id })
      .select()
      .single();
    setNewRoomName('');
    fetchRooms();
    if (data) setSelectedRoom(data as Room);
  }

  function getYouTubeEmbed(url?: string) {
    if (!url) return null;
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/);
    return match ? `https://youtube.com{match[1]}` : null;
  }

  // COLORFUL SIGN-IN SCREEN
  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 p-4">
        <div className="w-full max-w-md bg-slate-900/90 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 shadow-2xl">
          <div className="flex flex-col items-center text-center mb-6">
            <div className="p-4 rounded-2xl bg-gradient-to-tr from-blue-500 via-pink-500 to-amber-500 text-white shadow-lg mb-3">
              <Sparkles className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">OmniSocial</h1>
            <div className="flex items-center gap-3 mt-3">
              <span className="p-2 rounded-xl bg-blue-500/20 text-blue-400"><Home className="w-4 h-4" /></span>
              <span className="p-2 rounded-xl bg-pink-500/20 text-pink-400"><Film className="w-4 h-4" /></span>
              <span className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400"><Users className="w-4 h-4" /></span>
              <span className="p-2 rounded-xl bg-amber-500/20 text-amber-400"><ShoppingBag className="w-4 h-4" /></span>
              <span className="p-2 rounded-xl bg-rose-500/20 text-rose-400"><Play className="w-4 h-4" /></span>
              <span className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400"><MessageCircle className="w-4 h-4" /></span>
            </div>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            {authMode === 'signup' && (
              <input
                type="text"
                placeholder="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-white focus:outline-none focus:border-pink-500"
              />
            )}
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-white focus:outline-none focus:border-pink-500"
            />
            <input
              type="password"
              placeholder="Password (min 6 characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-white focus:outline-none focus:border-pink-500"
            />
            {authError && <p className="text-sm text-rose-400">{authError}</p>}
            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-pink-600 hover:opacity-95 font-bold text-white shadow-lg transition"
            >
              {authMode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <button
            onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
            className="w-full mt-4 text-sm text-sky-400 hover:underline"
          >
            {authMode === 'login' ? 'New user? Create an account' : 'Already have an account? Sign in'}
          </button>
        </div>
      </div>
    );
  }

  const navItems: { id: TabType; label: string; icon: any; gradient: string }[] = [
    { id: 'home', label: 'Home', icon: Home, gradient: 'from-blue-500 to-indigo-600' },
    { id: 'reels', label: 'Reels', icon: Film, gradient: 'from-pink-500 to-rose-600' },
    { id: 'friends', label: 'Friends', icon: Users, gradient: 'from-emerald-500 to-teal-600' },
    { id: 'marketplace', label: 'Marketplace', icon: ShoppingBag, gradient: 'from-amber-500 to-orange-600' },
    { id: 'notifications', label: 'Notifications', icon: Bell, gradient: 'from-purple-500 to-violet-600' },
    { id: 'youtube', label: 'YouTube', icon: Play, gradient: 'from-red-500 to-rose-600' },
    { id: 'chat', label: 'Messenger Chat', icon: MessageCircle, gradient: 'from-cyan-500 to-blue-600' }
  ];

  const filteredPosts = posts.filter((p) => {
    const matchesSearch =
      !searchQuery ||
      p.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.title?.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;
    if (activeTab === 'home') return true;
    if (activeTab === 'reels') return p.module === 'gram' || p.module === 'story';
    if (activeTab === 'marketplace') return p.module === 'x';
    if (activeTab === 'youtube') return p.module === 'tube';
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* COLORFUL ICON TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur border-b border-slate-800 px-4 py-2.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          {/* Brand & Search */}
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-blue-500 via-pink-500 to-amber-500 shadow-md">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div className="hidden lg:block relative w-60">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search..."
                className="w-full pl-9 pr-4 py-2 rounded-full bg-slate-800 border border-slate-700 text-xs focus:outline-none focus:border-pink-500"
              />
            </div>
          </div>

          {/* Center Colorful Symbol Bar (Home, Reels, Friends, Marketplace, Notifications, YouTube, Messenger Chat) */}
          <nav className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto py-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  title={item.label}
                  className={`flex items-center gap-2 px-3 py-2 rounded-2xl transition-all ${
                    active
                      ? `bg-gradient-to-r ${item.gradient} text-white shadow-lg scale-105`
                      : 'bg-slate-800/70 hover:bg-slate-800 text-slate-300'
                  }`}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  <span className="hidden xl:inline text-xs font-semibold">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* User Avatar & Sign Out */}
          <div className="flex items-center gap-2.5">
            <img
              src={profile?.avatar_url}
              alt=""
              className="w-9 h-9 rounded-full border-2 border-pink-500 bg-slate-800"
            />
            <button
              onClick={() => supabase.auth.signOut()}
              title="Sign Out"
              className="p-2.5 rounded-xl bg-slate-800 hover:bg-rose-600/20 text-slate-300 hover:text-rose-400 transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <div className="max-w-7xl w-full mx-auto flex-1 grid grid-cols-1 md:grid-cols-12 gap-6 p-4">
        {/* LEFT COLORFUL SYMBOL SIDEBAR */}
        <aside className="hidden md:block md:col-span-3 space-y-2">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-3 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3.5 px-3.5 py-3 rounded-2xl text-left transition ${
                    active
                      ? 'bg-slate-800 text-white font-bold shadow-inner'
                      : 'hover:bg-slate-800/50 text-slate-300'
                  }`}
                >
                  <div className={`p-2 rounded-xl bg-gradient-to-tr ${item.gradient} text-white shadow`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-sm">{item.label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* CENTER DYNAMIC VIEW */}
        <main className="md:col-span-9 space-y-5">
          {/* 1. MESSENGER CHAT VIEW */}
          {activeTab === 'chat' && (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden grid grid-cols-1 md:grid-cols-3 h-[76vh]">
              <div className="border-r border-slate-800 p-4 flex flex-col justify-between bg-slate-900/70">
                <div className="space-y-3 overflow-y-auto">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 text-white">
                      <MessageCircle className="w-5 h-5" />
                    </div>
                    <h2 className="font-bold text-base">Messenger Chat</h2>
                  </div>
                  <div className="space-y-1.5">
                    {rooms.map((room) => (
                      <button
                        key={room.id}
                        onClick={() => setSelectedRoom(room)}
                        className={`w-full text-left px-3.5 py-3 rounded-2xl text-sm transition ${
                          selectedRoom?.id === room.id
                            ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-semibold shadow'
                            : 'bg-slate-800/60 hover:bg-slate-800 text-slate-300'
                        }`}
                      >
                        {room.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800 flex gap-2">
                  <input
                    type="text"
                    value={newRoomName}
                    onChange={(e) => setNewRoomName(e.target.value)}
                    placeholder="New chat group..."
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs"
                  />
                  <button
                    onClick={createRoom}
                    className="px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-xs font-bold text-white"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="md:col-span-2 flex flex-col h-full">
                <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between bg-slate-900">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                    <h3 className="font-bold text-sm">{selectedRoom?.name || 'Chat'}</h3>
                  </div>
                </div>

                <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-950/60">
                  {messages.map((m) => {
                    const isMine = m.user_id === profile?.id;
                    return (
                      <div key={m.id} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                        <span className="text-[10px] text-slate-400 mb-1">
                          {m.profiles?.full_name || 'User'}
                        </span>
                        <div
                          className={`max-w-xs sm:max-w-md px-4 py-2.5 rounded-2xl text-sm shadow ${
                            isMine
                              ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-br-none'
                              : 'bg-slate-800 text-slate-100 rounded-bl-none'
                          }`}
                        >
                          <p>{m.content}</p>
                          <div className="flex items-center justify-end gap-1 mt-1 opacity-80">
                            <span className="text-[9px]">
                              {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            {isMine && <CheckCheck className="w-3 h-3 text-sky-200" />}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <form onSubmit={sendChatMessage} className="p-3 border-t border-slate-800 flex gap-2 bg-slate-900">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Write a message..."
                    className="flex-1 px-4 py-2.5 rounded-full bg-slate-800 border border-slate-700 text-sm focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="p-3 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* 2. FRIENDS VIEW */}
          {activeTab === 'friends' && (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-600 text-white">
                  <Users className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-bold">Friends & People</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {allUsers
                  .filter((u) => u.id !== profile?.id)
                  .map((u) => {
                    const isFriend = followingIds.includes(u.id);
                    return (
                      <div
                        key={u.id}
                        className="bg-slate-800/70 border border-slate-700/70 rounded-2xl p-4 flex flex-col items-center text-center gap-3"
                      >
                        <img
                          src={u.avatar_url}
                          alt=""
                          className="w-16 h-16 rounded-full border-2 border-emerald-400 bg-slate-900"
                        />
                        <div>
                          <p className="font-bold text-sm text-white">{u.full_name}</p>
                          <p className="text-xs text-slate-400">@{u.username}</p>
                        </div>
                        <button
                          onClick={() => toggleFollow(u.id)}
                          className={`w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                            isFriend
                              ? 'bg-slate-700 text-emerald-300'
                              : 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white'
                          }`}
                        >
                          {isFriend ? <><Check className="w-4 h-4" /> Connected</> : <><UserPlus className="w-4 h-4" /> Add Friend</>}
                        </button>
                      </div>
                    );
                  })}
                {allUsers.length <= 1 && (
                  <p className="text-sm text-slate-400 col-span-full">
                    Invite friends to sign up—their colorful profile cards will appear right here!
                  </p>
                )}
              </div>
            </div>
          )}

          {/* 3. NOTIFICATIONS VIEW */}
          {activeTab === 'notifications' && (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-purple-500 to-violet-600 text-white">
                  <Bell className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-bold">Notifications</h2>
              </div>
              <div className="space-y-2.5">
                {posts.slice(0, 10).map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center gap-3 bg-slate-800/60 border border-slate-800 p-3.5 rounded-2xl"
                  >
                    <img src={p.profiles?.avatar_url} alt="" className="w-10 h-10 rounded-full" />
                    <div className="flex-1 text-sm">
                      <span className="font-bold text-white">{p.profiles?.full_name || 'Member'}</span>{' '}
                      <span className="text-slate-300">shared a new update:</span>{' '}
                      <span className="text-indigo-300">"{p.content.slice(0, 50)}"</span>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {new Date(p.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. HOME, REELS, MARKETPLACE & YOUTUBE STREAM */}
          {(activeTab === 'home' || activeTab === 'reels' || activeTab === 'marketplace' || activeTab === 'youtube') && (
            <>
              {/* COLORFUL VISUAL STORIES STRIP */}
              {(activeTab === 'home' || activeTab === 'reels') && (
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4">
                  <div className="flex gap-3.5 overflow-x-auto pb-1">
                    {posts
                      .filter((p) => p.media_url && !getYouTubeEmbed(p.media_url))
                      .slice(0, 10)
                      .map((story) => (
                        <div key={story.id} className="flex-shrink-0 w-24 text-center">
                          <div className="p-0.5 rounded-2xl bg-gradient-to-tr from-amber-500 via-pink-500 to-indigo-500 mx-auto w-20 h-28 shadow-md overflow-hidden">
                            <img
                              src={story.media_url}
                              alt=""
                              className="w-full h-full object-cover rounded-[14px]"
                            />
                          </div>
                          <p className="text-[11px] font-medium truncate mt-1.5 text-slate-200">
                            {story.profiles?.full_name || 'Story'}
                          </p>
                        </div>
                      ))}
                    {posts.filter((p) => p.media_url && !getYouTubeEmbed(p.media_url)).length === 0 && (
                      <div className="flex items-center gap-3 text-xs text-slate-400 py-2">
                        <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-pink-500 to-amber-500 text-white">
                          <ImageIcon className="w-5 h-5" />
                        </div>
                        <span>Share any image URL below to light up the colorful photo stories bar!</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* COMPOSER */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 space-y-3">
                {activeTab === 'marketplace' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={composerTitle}
                      onChange={(e) => setComposerTitle(e.target.value)}
                      placeholder="Item Name..."
                      className="px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-sm"
                    />
                    <input
                      type="text"
                      value={composerPrice}
                      onChange={(e) => setComposerPrice(e.target.value)}
                      placeholder="Price (₹)..."
                      className="px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-sm"
                    />
                  </div>
                )}

                {activeTab === 'youtube' && (
                  <input
                    type="text"
                    value={composerTitle}
                    onChange={(e) => setComposerTitle(e.target.value)}
                    placeholder="Video Title..."
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-sm"
                  />
                )}

                <textarea
                  rows={2}
                  value={composerText}
                  onChange={(e) => setComposerText(e.target.value)}
                  placeholder={
                    activeTab === 'marketplace'
                      ? 'Describe the item condition and location...'
                      : activeTab === 'youtube'
                      ? 'Video description...'
                      : "What's on your mind?"
                  }
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-800 border border-slate-700 text-sm focus:outline-none focus:border-pink-500"
                />

                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="flex-1 flex items-center gap-2 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2">
                    {activeTab === 'youtube' ? (
                      <Video className="w-4 h-4 text-rose-400" />
                    ) : (
                      <ImageIcon className="w-4 h-4 text-pink-400" />
                    )}
                    <input
                      type="text"
                      value={composerMedia}
                      onChange={(e) => setComposerMedia(e.target.value)}
                      placeholder={
                        activeTab === 'youtube'
                          ? 'Paste video link (https://youtube.com...)'
                          : 'Paste colorful photo URL (https://...)'
                      }
                      className="w-full bg-transparent text-xs focus:outline-none"
                    />
                  </div>
                  <button
                    onClick={createPost}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-pink-600 hover:opacity-95 text-sm font-bold text-white flex items-center justify-center gap-1.5 shadow"
                  >
                    <PlusCircle className="w-4 h-4" /> Post
                  </button>
                </div>
              </div>

              {/* VISUAL FEED / REELS / MARKETPLACE / YOUTUBE GRID */}
              <div
                className={
                  activeTab === 'reels' || activeTab === 'marketplace'
                    ? 'grid grid-cols-1 sm:grid-cols-2 gap-4'
                    : 'space-y-4'
                }
              >
                {filteredPosts.map((post) => {
                  const ytEmbed = getYouTubeEmbed(post.media_url);
                  return (
                    <article
                      key={post.id}
                      className="bg-slate-900 border border-slate-800 rounded-3xl p-4 space-y-3 shadow-md"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={post.profiles?.avatar_url}
                            alt=""
                            className="w-10 h-10 rounded-full border border-indigo-500 bg-slate-800"
                          />
                          <div>
                            <p className="text-sm font-bold text-white">{post.profiles?.full_name || 'User'}</p>
                            <p className="text-[11px] text-slate-400">
                              {new Date(post.created_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        {activeTab === 'marketplace' && (
                          <span className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
                            <Tag className="w-4 h-4" />
                          </span>
                        )}
                      </div>

                      {post.title && <h3 className="text-base font-extrabold text-amber-300">{post.title}</h3>}
                      <p className="text-sm text-slate-200 whitespace-pre-line">{post.content}</p>

                      {ytEmbed ? (
                        <div className="aspect-video rounded-2xl overflow-hidden bg-black">
                          <iframe
                            src={ytEmbed}
                            title={post.title || 'Video'}
                            className="w-full h-full"
                            allowFullScreen
                          />
                        </div>
                      ) : (
                        post.media_url && (
                          <img
                            src={post.media_url}
                            alt=""
                            className="w-full max-h-96 object-cover rounded-2xl border border-slate-800"
                          />
                        )
                      )}

                      <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                        <button
                          onClick={() => handleLike(post)}
                          className="flex items-center gap-1.5 hover:text-rose-400 transition font-medium"
                        >
                          <Heart className="w-4 h-4 text-rose-500" /> {post.likes_count}
                        </button>
                        <button
                          onClick={() => loadComments(post.id)}
                          className="flex items-center gap-1.5 hover:text-indigo-400 transition font-medium"
                        >
                          <MessageSquare className="w-4 h-4 text-indigo-400" /> Comment
                        </button>
                        <button
                          onClick={() => navigator.clipboard?.writeText(post.content)}
                          className="flex items-center gap-1.5 hover:text-emerald-400 transition font-medium"
                        >
                          <Share2 className="w-4 h-4 text-emerald-400" /> Share
                        </button>
                      </div>

                      {commentsMap[post.id] && (
                        <div className="pt-2 space-y-2 border-t border-slate-800/70">
                          {commentsMap[post.id].map((c) => (
                            <div key={c.id} className="bg-slate-800/70 px-3 py-2 rounded-xl text-xs">
                              <span className="font-bold text-sky-300">{c.profiles?.full_name}: </span>
                              <span>{c.content}</span>
                            </div>
                          ))}
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={commentInput[post.id] || ''}
                              onChange={(e) =>
                                setCommentInput((prev) => ({ ...prev, [post.id]: e.target.value }))
                              }
                              placeholder="Write a comment..."
                              className="flex-1 px-3 py-1.5 rounded-xl bg-slate-800 text-xs"
                            />
                            <button
                              onClick={() => addComment(post.id)}
                              className="px-3.5 py-1.5 rounded-xl bg-indigo-600 text-xs font-bold text-white"
                            >
                              Send
                            </button>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
