import React, { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  Home, Hash, Camera, MessageCircle, Send, PlaySquare,
  Heart, MessageSquare, Share2, PlusCircle, Users, LogOut,
  Search, Bell, CheckCheck, Sparkles, Video, Image as ImageIcon
} from 'lucide-react';

// Replace with your new Supabase Project URL and Anon Key (or set in Vercel Env Vars)
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'YOUR_SUPABASE_URL';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

type TabType = 'feed' | 'x' | 'gram' | 'whatsapp' | 'telegram' | 'tube';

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
  module: 'feed' | 'x' | 'gram' | 'tube' | 'story';
  title?: string;
  content: string;
  media_url?: string;
  hashtags?: string[];
  likes_count: number;
  views_count: number;
  created_at: string;
  profiles?: Profile;
}

interface Room {
  id: string;
  name: string;
  room_type: 'whatsapp_dm' | 'telegram_channel' | 'fb_group';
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
  const [activeTab, setActiveTab] = useState<TabType>('feed');
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [authError, setAuthError] = useState('');

  // Content States
  const [posts, setPosts] = useState<Post[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [newRoomName, setNewRoomName] = useState('');

  // Composer States
  const [composerTitle, setComposerTitle] = useState('');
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
    } else {
      const uname = (user.email?.split('@')[0] || 'user') + '_' + Math.floor(Math.random() * 900 + 100);
      const newProf = {
        id: user.id,
        email: user.email,
        full_name: fullName || user.email?.split('@')[0] || 'Creator',
        username: uname,
        avatar_url: `https://dicebear.com{encodeURIComponent(user.email || 'U')}`,
        bio: 'Exploring Social, Chat, Reels & Video in one place.'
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

  async function createPost(moduleType: Post['module']) {
    if (!profile || !composerText.trim()) return;
    const tags = composerText.match(/#[a-zA-Z0-9_]+/g) || [];
    await supabase.from('posts').insert({
      user_id: profile.id,
      module: moduleType,
      title: composerTitle.trim() || null,
      content: composerText.trim(),
      media_url: composerMedia.trim() || null,
      hashtags: tags
    });
    setComposerTitle('');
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

  async function createRoom(type: Room['room_type']) {
    if (!newRoomName.trim() || !profile) return;
    const { data } = await supabase
      .from('rooms')
      .insert({ name: newRoomName.trim(), room_type: type, created_by: profile.id })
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

  // AUTH SCREEN
  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 rounded-xl bg-indigo-600 text-white">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">OmniSocial</h1>
              <p className="text-xs text-slate-400">Facebook • X • Instagram • WhatsApp • Telegram • YouTube</p>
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
                className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-indigo-500"
              />
            )}
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-indigo-500"
            />
            <input
              type="password"
              placeholder="Password (min 6 characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-indigo-500"
            />
            {authError && <p className="text-sm text-rose-400">{authError}</p>}
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-semibold text-white transition"
            >
              {authMode === 'login' ? 'Sign In to SuperApp' : 'Create Free Account'}
            </button>
          </form>

          <button
            onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
            className="w-full mt-4 text-sm text-indigo-400 hover:underline"
          >
            {authMode === 'login' ? 'New user? Create an account' : 'Already have an account? Sign in'}
          </button>
        </div>
      </div>
    );
  }

  const filteredPosts = posts.filter((p) => {
    const matchesSearch =
      !searchQuery ||
      p.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.title?.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;
    if (activeTab === 'feed') return true;
    if (activeTab === 'x') return p.module === 'x';
    if (activeTab === 'gram') return p.module === 'gram' || p.module === 'story';
    if (activeTab === 'tube') return p.module === 'tube';
    return true;
  });

  const navItems: { id: TabType; label: string; badge: string; icon: any; color: string }[] = [
    { id: 'feed', label: 'Social Feed', badge: 'Facebook', icon: Home, color: 'text-blue-400' },
    { id: 'x', label: 'Pulse Threads', badge: 'X / Twitter', icon: Hash, color: 'text-sky-400' },
    { id: 'gram', label: 'Stories & Reels', badge: 'Instagram', icon: Camera, color: 'text-pink-400' },
    { id: 'whatsapp', label: 'Direct Chat', badge: 'WhatsApp', icon: MessageCircle, color: 'text-emerald-400' },
    { id: 'telegram', label: 'Broadcast Channels', badge: 'Telegram', icon: Send, color: 'text-cyan-400' },
    { id: 'tube', label: 'Video Studio', badge: 'YouTube', icon: PlaySquare, color: 'text-rose-400' }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* TOP BAR */}
      <header className="sticky top-0 z-30 bg-slate-900/90 backdrop-blur border-b border-slate-800 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-600">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">OmniSocial</span>
          </div>

          <div className="flex-1 max-w-md relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search posts, #hashtags, videos, people..."
              className="w-full pl-10 pr-4 py-2 rounded-full bg-slate-800 border border-slate-700 text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 bg-slate-800 px-3 py-1.5 rounded-full">
              <img src={profile?.avatar_url} alt="" className="w-6 h-6 rounded-full" />
              <span className="text-xs font-medium">{profile?.full_name}</span>
            </div>
            <button
              onClick={() => supabase.auth.signOut()}
              title="Sign Out"
              className="p-2 rounded-xl bg-slate-800 hover:bg-rose-600/20 text-slate-300 hover:text-rose-400 transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* MAIN LAYOUT */}
      <div className="max-w-7xl w-full mx-auto flex-1 grid grid-cols-1 md:grid-cols-12 gap-6 p-4">
        {/* LEFT MODULE SWITCHER */}
        <aside className="md:col-span-3 space-y-2">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 space-y-1">
            <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              All-in-One Modules
            </p>
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition ${
                    active ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800 text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-5 h-5 ${active ? 'text-white' : item.color}`} />
                    <span className="text-sm font-medium">{item.label}</span>
                  </div>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full ${
                      active ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {item.badge}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* CENTER WORKSPACE */}
        <main className="md:col-span-9 space-y-5">
          {/* WHATSAPP & TELEGRAM REAL-TIME MESSENGER VIEW */}
          {(activeTab === 'whatsapp' || activeTab === 'telegram') ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-3 h-[75vh]">
              {/* Rooms / Channels List */}
              <div className="border-r border-slate-800 p-4 flex flex-col justify-between bg-slate-900/60">
                <div className="space-y-3 overflow-y-auto">
                  <h2 className="font-bold text-base flex items-center gap-2">
                    {activeTab === 'whatsapp' ? (
                      <><MessageCircle className="w-5 h-5 text-emerald-400" /> WhatsApp Chats & Groups</>
                    ) : (
                      <><Send className="w-5 h-5 text-cyan-400" /> Telegram Broadcast Channels</>
                    )}
                  </h2>
                  <div className="space-y-1.5">
                    {rooms
                      .filter((r) =>
                        activeTab === 'whatsapp'
                          ? r.room_type !== 'telegram_channel'
                          : r.room_type === 'telegram_channel'
                      )
                      .map((room) => (
                        <button
                          key={room.id}
                          onClick={() => setSelectedRoom(room)}
                          className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition ${
                            selectedRoom?.id === room.id
                              ? 'bg-indigo-600 text-white font-medium'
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
                    placeholder={activeTab === 'whatsapp' ? 'New chat/group name...' : 'New channel name...'}
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs"
                  />
                  <button
                    onClick={() =>
                      createRoom(activeTab === 'whatsapp' ? 'whatsapp_dm' : 'telegram_channel')
                    }
                    className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold"
                  >
                    + Create
                  </button>
                </div>
              </div>

              {/* Active Chat Window */}
              <div className="md:col-span-2 flex flex-col h-full">
                <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between bg-slate-900">
                  <div>
                    <h3 className="font-semibold text-sm">{selectedRoom?.name || 'Select a Room'}</h3>
                    <p className="text-[11px] text-emerald-400">● Live Realtime Sync Enabled</p>
                  </div>
                  <Users className="w-4 h-4 text-slate-400" />
                </div>

                <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-950/50">
                  {messages.map((m) => {
                    const isMine = m.user_id === profile?.id;
                    return (
                      <div key={m.id} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                        <span className="text-[10px] text-slate-400 mb-1">
                          {m.profiles?.full_name || 'Member'}
                        </span>
                        <div
                          className={`max-w-xs sm:max-w-md px-4 py-2.5 rounded-2xl text-sm ${
                            isMine
                              ? 'bg-emerald-600 text-white rounded-br-none'
                              : 'bg-slate-800 text-slate-100 rounded-bl-none'
                          }`}
                        >
                          <p>{m.content}</p>
                          <div className="flex items-center justify-end gap-1 mt-1 opacity-75">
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
                    placeholder="Type a message..."
                    className="flex-1 px-4 py-2.5 rounded-full bg-slate-800 border border-slate-700 text-sm focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-sm font-semibold text-white"
                  >
                    Send
                  </button>
                </form>
              </div>
            </div>
          ) : (
            <>
              {/* INSTAGRAM STORIES BAR (Visible on Feed & Gram) */}
              {(activeTab === 'feed' || activeTab === 'gram') && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                  <p className="text-xs font-semibold text-slate-400 mb-3">24-Hour Stories (Instagram Mode)</p>
                  <div className="flex gap-3 overflow-x-auto pb-1">
                    {posts
                      .filter((p) => p.media_url)
                      .slice(0, 8)
                      .map((story) => (
                        <div key={story.id} className="flex-shrink-0 w-24 text-center">
                          <div className="p-0.5 rounded-full bg-gradient-to-tr from-amber-500 via-pink-500 to-indigo-500 mx-auto w-16 h-16">
                            <img
                              src={story.media_url}
                              alt=""
                              className="w-full h-full object-cover rounded-full border-2 border-slate-950"
                            />
                          </div>
                          <p className="text-[11px] truncate mt-1.5 text-slate-300">
                            {story.profiles?.full_name || 'Story'}
                          </p>
                        </div>
                      ))}
                    {posts.filter((p) => p.media_url).length === 0 && (
                      <p className="text-xs text-slate-500">
                        Post any photo URL below to appear in the live Stories strip!
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* UNIVERSAL COMPOSER */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">
                    Create in {navItems.find((n) => n.id === activeTab)?.badge}
                  </span>
                </div>

                {activeTab === 'tube' && (
                  <input
                    type="text"
                    value={composerTitle}
                    onChange={(e) => setComposerTitle(e.target.value)}
                    placeholder="Video Title (e.g., My First Vlog in Warangal)"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-sm"
                  />
                )}

                <textarea
                  rows={2}
                  value={composerText}
                  onChange={(e) => setComposerText(e.target.value)}
                  placeholder={
                    activeTab === 'x'
                      ? "What's happening? Use #hashtags to trend..."
                      : activeTab === 'tube'
                      ? 'Video description...'
                      : "Share an update, photo caption, or thought..."
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-sm focus:outline-none focus:border-indigo-500"
                />

                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="flex-1 flex items-center gap-2 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2">
                    {activeTab === 'tube' ? (
                      <Video className="w-4 h-4 text-rose-400" />
                    ) : (
                      <ImageIcon className="w-4 h-4 text-pink-400" />
                    )}
                    <input
                      type="text"
                      value={composerMedia}
                      onChange={(e) => setComposerMedia(e.target.value)}
                      placeholder={
                        activeTab === 'tube'
                          ? 'Paste YouTube Video URL (https://youtube.com...)'
                          : 'Optional Image URL (https://...)'
                      }
                      className="w-full bg-transparent text-xs focus:outline-none"
                    />
                  </div>
                  <button
                    onClick={() => createPost(activeTab as Post['module'])}
                    className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-semibold text-white flex items-center justify-center gap-1.5"
                  >
                    <PlusCircle className="w-4 h-4" /> Publish
                  </button>
                </div>
              </div>

              {/* POSTS / VIDEOS / THREADS STREAM */}
              <div className={activeTab === 'gram' ? 'grid grid-cols-1 sm:grid-cols-2 gap-4' : 'space-y-4'}>
                {filteredPosts.map((post) => {
                  const ytEmbed = getYouTubeEmbed(post.media_url);
                  return (
                    <article
                      key={post.id}
                      className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={post.profiles?.avatar_url}
                            alt=""
                            className="w-9 h-9 rounded-full bg-slate-800"
                          />
                          <div>
                            <p className="text-sm font-semibold">{post.profiles?.full_name || 'User'}</p>
                            <p className="text-[11px] text-slate-400">
                              @{post.profiles?.username} • {new Date(post.created_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <span className="text-[10px] uppercase px-2.5 py-1 rounded-full bg-slate-800 text-indigo-400 font-semibold">
                          {post.module}
                        </span>
                      </div>

                      {post.title && <h3 className="text-base font-bold text-white">{post.title}</h3>}
                      <p className="text-sm text-slate-200 whitespace-pre-line">{post.content}</p>

                      {ytEmbed ? (
                        <div className="aspect-video rounded-xl overflow-hidden bg-black">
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
                            className="w-full max-h-96 object-cover rounded-xl border border-slate-800"
                          />
                        )
                      )}

                      {/* ACTION BAR */}
                      <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                        <button
                          onClick={() => handleLike(post)}
                          className="flex items-center gap-1.5 hover:text-rose-400 transition"
                        >
                          <Heart className="w-4 h-4" /> {post.likes_count} Likes
                        </button>
                        <button
                          onClick={() => loadComments(post.id)}
                          className="flex items-center gap-1.5 hover:text-indigo-400 transition"
                        >
                          <MessageSquare className="w-4 h-4" /> Comments
                        </button>
                        <button
                          onClick={() => navigator.clipboard?.writeText(post.content)}
                          className="flex items-center gap-1.5 hover:text-emerald-400 transition"
                        >
                          <Share2 className="w-4 h-4" /> Copy Share
                        </button>
                      </div>

                      {/* COMMENTS DRAWER */}
                      {commentsMap[post.id] && (
                        <div className="pt-2 space-y-2 border-t border-slate-800/70">
                          {commentsMap[post.id].map((c) => (
                            <div key={c.id} className="bg-slate-800/60 px-3 py-2 rounded-xl text-xs">
                              <span className="font-semibold text-indigo-300">
                                {c.profiles?.full_name}:{' '}
                              </span>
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
                              className="flex-1 px-3 py-1.5 rounded-lg bg-slate-800 text-xs"
                            />
                            <button
                              onClick={() => addComment(post.id)}
                              className="px-3 py-1.5 rounded-lg bg-indigo-600 text-xs font-semibold text-white"
                            >
                              Reply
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
