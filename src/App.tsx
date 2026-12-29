import React, { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  Home, Film, Users, ShoppingBag, Bell, Play, MessageCircle,
  Heart, MessageSquare, Share2, PlusCircle, LogOut,
  Search, CheckCheck, Video, Image as ImageIcon,
  UserPlus, Check, Tag, Send, Upload, Loader2, Crown, Trash2, ShieldCheck,
  Mic, MicOff, Volume2, Square, Brain, Trophy, Flame, RotateCcw
} from 'lucide-react';
import TabContent from './TabContent';

import { BookOpen } from 'lucide-react';
import StoryVault from './StoryVault';
import { MapPin } from 'lucide-react';
import LocalHelp from './LocalHelp';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'YOUR_SUPABASE_URL';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const ADMIN_EMAIL = 'globalhub.founder@gmail.com';

type TabType = 'home' | 'reels' | 'friends' | 'marketplace' | 'notifications' | 'youtube' | 'chat' | 'brain' | 'vault' | 'local' | 'admin';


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

interface QuizScore {
  user_id: string;
  score: number;
  streak: number;
  last_played: string;
  profiles?: Profile;
}

const DAILY_QUESTIONS = [
  {
    q: 'Which historic temple in Hanamkonda is famous for its star-shaped Kakatiya architecture?',
    options: ['Thousand Pillar Temple', 'Brihadeeswarar Temple', 'Konark Sun Temple', 'Meenakshi Temple'],
    answer: 0,
    tag: 'Culture & Heritage'
  },
  {
    q: 'Riddle: I have cities, but no houses. I have mountains, but no trees. I have water, but no fish. What am I?',
    options: ['A Dream', 'A Map', 'A Mirror', 'A Painting'],
    answer: 1,
    tag: 'All-Age Riddle'
  },
  {
    q: 'Which vitamin does the human body naturally produce when exposed to morning sunlight?',
    options: ['Vitamin A', 'Vitamin C', 'Vitamin D', 'Vitamin B12'],
    answer: 2,
    tag: 'Health & Science'
  },
  {
    q: 'If 5 machines take 5 minutes to make 5 widgets, how long would 100 machines take to make 100 widgets?',
    options: ['100 minutes', '20 minutes', '5 minutes', '1 minute'],
    answer: 2,
    tag: 'Logic Puzzle'
  },
  {
    q: 'Which planet in our solar system has the shortest day (rotating once in under 10 hours)?',
    options: ['Mercury', 'Mars', 'Jupiter', 'Saturn'],
    answer: 2,
    tag: 'Space & GK'
  }
];

function BrandCLogo({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const dims =
    size === 'lg' ? 'w-20 h-20 text-5xl rounded-full' :
    size === 'sm' ? 'w-10 h-10 text-2xl rounded-full' :
    'w-12 h-12 text-3xl rounded-full';

  return (
    <div
      className={`${dims} bg-gradient-to-b from-[#1877F2] via-[#166FE5] to-[#0D47A1] flex items-center justify-center shadow-lg shadow-blue-600/40 ring-2 ring-blue-400/30 select-none flex-shrink-0`}
    >
      <span
        className="font-black text-white tracking-tighter leading-none"
        style={{ fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
      >
        C
      </span>
    </div>
  );
}

function UserAvatar({ name, size = 'md' }: { name?: string; size?: 'sm' | 'md' | 'lg' }) {
  const initial = (name || 'U').charAt(0).toUpperCase();
  const dims =
    size === 'lg' ? 'w-16 h-16 text-xl' :
    size === 'sm' ? 'w-9 h-9 text-sm' :
    'w-10 h-10 text-base';
  return (
    <div
      className={`${dims} rounded-full bg-gradient-to-tr from-[#1877F2] to-indigo-500 text-white font-extrabold flex items-center justify-center border-2 border-blue-400/40 flex-shrink-0 select-none`}
    >
      {initial}
    </div>
  );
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

  // Composer & Upload States
  const [composerTitle, setComposerTitle] = useState('');
  const [composerPrice, setComposerPrice] = useState('');
  const [composerText, setComposerText] = useState('');
  const [composerMedia, setComposerMedia] = useState('');
  const [uploadingFile, setUploadingFile] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [commentsMap, setCommentsMap] = useState<Record<string, any[]>>({});
  const [commentInput, setCommentInput] = useState<Record<string, string>>({});

  // Feature 1: Voice-First States
  const [isListening, setIsListening] = useState(false);
  const [speakingPostId, setSpeakingPostId] = useState<string | null>(null);

  // Feature 2: Daily Brain Arena States
  const [qIndex, setQIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [sessionScore, setSessionScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [leaderboard, setLeaderboard] = useState<QuizScore[]>([]);

  const isAdmin = session?.user?.email?.trim().toLowerCase() === ADMIN_EMAIL;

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
    fetchLeaderboard();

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

  // Feature 1: Voice Dictation
  function startVoiceDictation() {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setUploadStatus('Voice typing works best in Google Chrome or Android Chrome.');
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
    setIsListening(true);
    setUploadStatus('Listening... Speak now!');

    recognition.onresult = (event: any) => {
      const spoken = event.results[0][0].transcript;
      setComposerText((prev) => (prev ? `${prev} ${spoken}` : spoken));
      setUploadStatus('Voice captured!');
    };
    recognition.onerror = () => {
      setIsListening(false);
      setUploadStatus('Could not hear clearly. Please tap Speak again.');
    };
    recognition.onend = () => setIsListening(false);
    recognition.start();
  }

  // Feature 1: Read Aloud
  function toggleSpeakText(id: string, textToRead: string) {
    if (!('speechSynthesis' in window)) return;
    if (speakingPostId === id) {
      window.speechSynthesis.cancel();
      setSpeakingPostId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.rate = 0.95;
    utterance.onend = () => setSpeakingPostId(null);
    setSpeakingPostId(id);
    window.speechSynthesis.speak(utterance);
  }

  // Feature 2: Quiz & Leaderboard Functions
  async function fetchLeaderboard() {
    const { data } = await supabase
      .from('quiz_scores')
      .select('*, profiles(*)')
      .order('score', { ascending: false })
      .limit(15);
    if (data) setLeaderboard(data as any);
  }

  async function handleAnswerSelect(optIdx: number) {
    if (selectedOption !== null) return;
    setSelectedOption(optIdx);
    const isCorrect = optIdx === DAILY_QUESTIONS[qIndex].answer;
    const earned = isCorrect ? 20 : 0;
    const updatedSessionScore = sessionScore + earned;
    setSessionScore(updatedSessionScore);

    if (profile && isCorrect) {
      const { data: existing } = await supabase
        .from('quiz_scores')
        .select('*')
        .eq('user_id', profile.id)
        .single();

      const totalScore = (existing?.score || 0) + earned;
      const newStreak = (existing?.streak || 0) + 1;
      await supabase.from('quiz_scores').upsert({
        user_id: profile.id,
        score: totalScore,
        streak: newStreak,
        last_played: new Date().toISOString().split('T')[0],
        updated_at: new Date().toISOString()
      });
      fetchLeaderboard();
    }
  }

  function nextQuestion() {
    if (qIndex + 1 < DAILY_QUESTIONS.length) {
      setQIndex(qIndex + 1);
      setSelectedOption(null);
    } else {
      setQuizFinished(true);
    }
  }

  function restartQuiz() {
    setQIndex(0);
    setSelectedOption(null);
    setSessionScore(0);
    setQuizFinished(false);
  }

  async function loadOrCreateProfile(user: any) {
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
    if (data) {
      setProfile(data);
      fetchFollows(user.id);
    } else {
      const isFounder = user.email?.trim().toLowerCase() === ADMIN_EMAIL;
      const uname = isFounder
        ? 'founder_admin'
        : (user.email?.split('@')[0] || 'user') + '_' + Math.floor(Math.random() * 900 + 100);
      const display = isFounder ? 'Founder Admin' : (fullName || user.email?.split('@')[0] || 'Creator');
      const newProf = {
        id: user.id,
        email: user.email,
        full_name: display,
        username: uname,
        avatar_url: '',
        bio: isFounder ? 'Official Chocolate Admin' : 'Connected on Chocolate'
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

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !profile) return;

    setUploadingFile(true);
    setUploadStatus(`Uploading ${file.name}...`);

    try {
      const ext = file.name.split('.').pop();
      const filePath = `${profile.id}/${Date.now()}.${ext}`;
      const { error: uploadErr } = await supabase.storage.from('media').upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      });

      if (uploadErr) throw uploadErr;

      const { data: publicData } = supabase.storage.from('media').getPublicUrl(filePath);
      setComposerMedia(publicData.publicUrl);
      setUploadStatus(`Attached: ${file.name}`);
    } catch {
      if (file.size <= 3 * 1024 * 1024) {
        const reader = new FileReader();
        reader.onload = () => {
          setComposerMedia(reader.result as string);
          setUploadStatus(`Attached locally: ${file.name}`);
        };
        reader.readAsDataURL(file);
      } else {
        setUploadStatus('Create a public "media" bucket in Supabase Storage for large videos.');
      }
    } finally {
      setUploadingFile(false);
    }
  }

   async function fetchPosts() {
    const { data } = await supabase
      .from('posts')
      .select('*, profiles(*)')
      .order('is_pinned', { ascending: false })
      .order('created_at', { ascending: false });
    if (data) setPosts(data as any);
  }

  async function togglePinPost(postId: string, currentPinned: boolean) {
    await supabase
      .from('posts')
      .update({ is_pinned: !currentPinned })
      .eq('id', postId);
    fetchPosts();
  }

  async function deletePost(postId: string) {
    await supabase.from('posts').delete().eq('id', postId);
    fetchPosts();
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

  async function deleteRoom(roomId: string) {
    await supabase.from('rooms').delete().eq('id', roomId);
    if (selectedRoom?.id === roomId) setSelectedRoom(null);
    fetchRooms();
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
    if (!profile || (!composerText.trim() && !composerMedia)) return;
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
      content: composerText.trim() || 'Shared media',
      media_url: composerMedia.trim() || null
    });
    setComposerTitle('');
    setComposerPrice('');
    setComposerText('');
    setComposerMedia('');
    setUploadStatus('');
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

  function isVideoFile(url?: string) {
    if (!url) return false;
    return /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url) || url.startsWith('data:video/');
  }

  function getYouTubeEmbed(url?: string) {
    if (!url) return null;
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/);
    return match ? `https://youtube.com{match[1]}` : null;
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-[#0b1736] to-slate-950 p-4">
        <div className="w-full max-w-md bg-slate-900/95 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 shadow-2xl">
          <div className="flex flex-col items-center text-center mb-7">
            <BrandCLogo size="lg" />
            <h1 className="text-3xl font-extrabold text-white tracking-tight mt-4">Chocolate</h1>
            <div className="flex items-center justify-center gap-2.5 mt-4 flex-wrap">
              <span className="p-2.5 rounded-2xl bg-gradient-to-tr from-blue-500 to-indigo-600 text-white shadow"><Home className="w-4 h-4" /></span>
              <span className="p-2.5 rounded-2xl bg-gradient-to-tr from-pink-500 to-rose-600 text-white shadow"><Film className="w-4 h-4" /></span>
              <span className="p-2.5 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-600 text-white shadow"><Users className="w-4 h-4" /></span>
              <span className="p-2.5 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-600 text-white shadow"><ShoppingBag className="w-4 h-4" /></span>
              <span className="p-2.5 rounded-2xl bg-gradient-to-tr from-purple-500 to-violet-600 text-white shadow"><Bell className="w-4 h-4" /></span>
              <span className="p-2.5 rounded-2xl bg-gradient-to-tr from-red-500 to-rose-600 text-white shadow"><Play className="w-4 h-4" /></span>
              <span className="p-2.5 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 text-white shadow"><MessageCircle className="w-4 h-4" /></span>
              <span className="p-2.5 rounded-2xl bg-gradient-to-tr from-fuchsia-500 to-purple-600 text-white shadow"><Brain className="w-4 h-4" /></span>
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
                className="w-full px-4 py-3.5 rounded-2xl bg-slate-800/90 border border-slate-700 text-white placeholder-slate-400 focus:outline-none focus:border-[#1877F2]"
              />
            )}
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3.5 rounded-2xl bg-slate-800/90 border border-slate-700 text-white placeholder-slate-400 focus:outline-none focus:border-[#1877F2]"
            />
            <input
              type="password"
              placeholder="Password (min 6 characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-3.5 rounded-2xl bg-slate-800/90 border border-slate-700 text-white placeholder-slate-400 focus:outline-none focus:border-[#1877F2]"
            />
            {authError && <p className="text-sm text-rose-400 font-medium">{authError}</p>}
            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#1877F2] to-[#0D47A1] hover:opacity-95 font-bold text-white text-base shadow-lg shadow-blue-600/30 transition"
            >
              {authMode === 'login' ? 'Log In' : 'Create New Account'}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-slate-800 text-center">
            <button
              onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-sm font-bold text-white transition"
            >
              {authMode === 'login' ? 'Create New Account' : 'Back to Log In'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const baseNavItems: { id: TabType; label: string; icon: any; gradient: string }[] = [
    { id: 'home', label: 'Home', icon: Home, gradient: 'from-blue-500 to-indigo-600' },
    { id: 'reels', label: 'Reels', icon: Film, gradient: 'from-pink-500 to-rose-600' },
    { id: 'friends', label: 'Friends', icon: Users, gradient: 'from-emerald-500 to-teal-600' },
    { id: 'marketplace', label: 'Marketplace', icon: ShoppingBag, gradient: 'from-amber-500 to-orange-600' },
    { id: 'notifications', label: 'Notifications', icon: Bell, gradient: 'from-purple-500 to-violet-600' },
    { id: 'youtube', label: 'YouTube', icon: Play, gradient: 'from-red-500 to-rose-600' },
    { id: 'chat', label: 'Messenger Chat', icon: MessageCircle, gradient: 'from-cyan-500 to-blue-600' },
    { id: 'brain', label: 'Brain Arena', icon: Brain, gradient: 'from-fuchsia-500 to-purple-600' },
    { id: 'vault', label: 'Story Vault', icon: BookOpen, gradient: 'from-amber-500 to-orange-600' },
    { id: 'local', label: 'Local Help', icon: MapPin, gradient: 'from-teal-500 to-emerald-600' },
  ];

  const navItems = isAdmin
    ? [...baseNavItems, { id: 'admin' as TabType, label: 'Admin Panel', icon: Crown, gradient: 'from-amber-400 to-yellow-600' }]
    : baseNavItems;

  const filteredPosts = posts.filter((p) => {
    const matchesSearch =
      !searchQuery ||
      p.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.title?.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;
    if (activeTab === 'home') return true;
    if (activeTab === 'reels') return p.module === 'gram' || p.module === 'story' || isVideoFile(p.media_url);
    if (activeTab === 'marketplace') return p.module === 'x';
    if (activeTab === 'youtube') return p.module === 'tube' || Boolean(getYouTubeEmbed(p.media_url)) || isVideoFile(p.media_url);
    return true;
  });

  const currentQ = DAILY_QUESTIONS[qIndex];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* TOP NAVBAR */}
      <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur border-b border-slate-800 px-4 py-2.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <BrandCLogo size="sm" />
            <div className="hidden lg:block relative w-48">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search..."
                className="w-full pl-9 pr-4 py-2 rounded-full bg-slate-800 border border-slate-700 text-xs focus:outline-none focus:border-[#1877F2]"
              />
            </div>
          </div>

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
                      : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300'
                  }`}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  <span className="hidden xl:inline text-xs font-bold">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            {isAdmin && (
              <button
                onClick={() => setActiveTab('admin')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-500/20 to-yellow-500/20 border border-amber-400/50 text-amber-300 text-xs font-extrabold hover:bg-amber-500/30 transition"
              >
                <Crown className="w-3.5 h-3.5 text-amber-400" />
                <span>ADMIN</span>
              </button>
            )}
            <UserAvatar name={profile?.full_name || session?.user?.email} size="sm" />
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

      {/* MAIN LAYOUT */}
      <div className="max-w-7xl w-full mx-auto flex-1 grid grid-cols-1 md:grid-cols-12 gap-6 p-4">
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
                  <div className={`p-2.5 rounded-xl bg-gradient-to-tr ${item.gradient} text-white shadow`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-sm">{item.label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        <main className="md:col-span-9 space-y-5">
          {/* FEATURE 2: DAILY BRAIN & KNOWLEDGE ARENA */}
          {activeTab === 'brain' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Interactive Quiz Card */}
              <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-5 shadow-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-2xl bg-gradient-to-tr from-fuchsia-500 to-purple-600 text-white shadow">
                      <Brain className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-lg font-extrabold text-white">Daily Brain Arena</h2>
                      <p className="text-xs text-fuchsia-300">{currentQ.tag}</p>
                    </div>
                  </div>

                  {/* Listen to Question Button for Kids & Elders */}
                  <button
                    onClick={() => toggleSpeakText('quiz_' + qIndex, `${currentQ.q}. Options are: ${currentQ.options.join(', ')}`)}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-fuchsia-500/20 hover:bg-fuchsia-500/30 text-fuchsia-300 text-xs font-bold"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>{speakingPostId === 'quiz_' + qIndex ? 'Stop' : 'Listen'}</span>
                  </button>
                </div>

                {!quizFinished ? (
                  <>
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>Question {qIndex + 1} of {DAILY_QUESTIONS.length}</span>
                      <span className="font-bold text-amber-400">Points Earned: {sessionScore}</span>
                    </div>

                    <div className="bg-slate-800/80 border border-slate-700/70 rounded-2xl p-4">
                      <p className="text-base font-bold text-white leading-relaxed">{currentQ.q}</p>
                    </div>

                    <div className="space-y-2.5">
                      {currentQ.options.map((opt, idx) => {
                        const isPicked = selectedOption === idx;
                        const isRight = idx === currentQ.answer;
                        let btnStyle = 'bg-slate-800/70 hover:bg-slate-800 border-slate-700 text-slate-200';
                        if (selectedOption !== null) {
                          if (isRight) btnStyle = 'bg-emerald-600/30 border-emerald-400 text-emerald-200 font-bold';
                          else if (isPicked) btnStyle = 'bg-rose-600/30 border-rose-400 text-rose-200';
                        }

                        return (
                          <button
                            key={idx}
                            onClick={() => handleAnswerSelect(idx)}
                            className={`w-full text-left px-4 py-3.5 rounded-2xl border text-sm transition flex items-center justify-between ${btnStyle}`}
                          >
                            <span>{opt}</span>
                            {selectedOption !== null && isRight && <Check className="w-4 h-4 text-emerald-400" />}
                          </button>
                        );
                      })}
                    </div>

                    {selectedOption !== null && (
                      <div className="flex items-center justify-between pt-2">
                        <p className="text-xs font-bold text-emerald-400">
                          {selectedOption === currentQ.answer
                            ? '🎉 Correct! +20 Points added to your rank!'
                            : `💡 Good try! Correct answer: ${currentQ.options[currentQ.answer]}`}
                        </p>
                        <button
                          onClick={nextQuestion}
                          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-fuchsia-600 to-purple-600 text-xs font-bold text-white shadow"
                        >
                          {qIndex + 1 < DAILY_QUESTIONS.length ? 'Next Question →' : 'Finish Challenge'}
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-8 space-y-4">
                    <div className="w-16 h-16 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
                      <Trophy className="w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-extrabold text-white">Challenge Complete!</h3>
                    <p className="text-sm text-slate-300">
                      You scored <span className="font-extrabold text-amber-400">{sessionScore} points</span> today.
                    </p>
                    <button
                      onClick={restartQuiz}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 text-xs font-bold text-white"
                    >
                      <RotateCcw className="w-4 h-4" /> Play Again
                    </button>
                  </div>
                )}
              </div>

              {/* Family & Friends Leaderboard */}
              <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-600 text-white">
                    <Trophy className="w-5 h-5" />
                  </div>
                  <h3 className="font-extrabold text-base text-white">Family & Friends Rank</h3>
                </div>

                <div className="space-y-2.5">
                  {leaderboard.map((entry, idx) => (
                    <div
                      key={entry.user_id}
                      className="flex items-center justify-between bg-slate-800/70 border border-slate-800 px-3.5 py-3 rounded-2xl"
                    >
                      <div className="flex items-center gap-3">
                        <span className={`w-6 text-center font-black text-sm ${idx === 0 ? 'text-amber-400' : 'text-slate-400'}`}>
                          #{idx + 1}
                        </span>
                        <UserAvatar name={entry.profiles?.full_name} size="sm" />
                        <div>
                          <p className="text-xs font-bold text-white">{entry.profiles?.full_name || 'Player'}</p>
                          <p className="text-[10px] text-amber-400 flex items-center gap-1">
                            <Flame className="w-3 h-3" /> {entry.streak} streak
                          </p>
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-fuchsia-500/20 text-fuchsia-300 text-xs font-extrabold">
                        {entry.score} pts
                      </span>
                    </div>
                  ))}
                  {leaderboard.length === 0 && (
                    <p className="text-xs text-slate-400">Answer any question on the left to claim the #1 spot!</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ADMIN PANEL */}
          {activeTab === 'admin' && isAdmin && (
            <div className="space-y-5">
              <div className="bg-gradient-to-r from-amber-500/15 via-slate-900 to-slate-900 border border-amber-500/30 rounded-3xl p-5 flex items-center justify-between">
                <div className="flex items-center gap-3.5">
                  <div className="p-3 rounded-2xl bg-gradient-to-tr from-amber-400 to-yellow-600 text-slate-950 shadow-lg">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-lg font-extrabold text-white">Super Admin Control Center</h2>
                    <p className="text-xs text-amber-300">{ADMIN_EMAIL}</p>
                  </div>
                </div>
                <div className="flex gap-4 text-center">
                  <div className="bg-slate-900/90 px-4 py-2 rounded-2xl border border-slate-800">
                    <p className="text-lg font-extrabold text-white">{allUsers.length}</p>
                    <p className="text-[11px] text-slate-400">Users</p>
                  </div>
                  <div className="bg-slate-900/90 px-4 py-2 rounded-2xl border border-slate-800">
                    <p className="text-lg font-extrabold text-white">{posts.length}</p>
                    <p className="text-[11px] text-slate-400">Posts</p>
                  </div>
                  <div className="bg-slate-900/90 px-4 py-2 rounded-2xl border border-slate-800">
                    <p className="text-lg font-extrabold text-white">{rooms.length}</p>
                    <p className="text-[11px] text-slate-400">Chats</p>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-3">
                <h3 className="font-bold text-base text-white">Manage All Posts ({posts.length})</h3>
                {posts.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-3 bg-slate-800/60 p-3.5 rounded-2xl border border-slate-800"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-amber-300">{p.profiles?.full_name || 'User'}</p>
                      <p className="text-sm text-slate-200 truncate">{p.title ? `${p.title}: ` : ''}{p.content}</p>
                    </div>
                    <button
                      onClick={() => deletePost(p.id)}
                      className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white flex items-center gap-1.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </div>
                ))}
                {posts.length === 0 && <p className="text-xs text-slate-400">No posts published yet.</p>}
              </div>
            </div>
          )}

          {/* MESSENGER CHAT */}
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
                      <div key={room.id} className="flex items-center gap-1.5">
                        <button
                          onClick={() => setSelectedRoom(room)}
                          className={`flex-1 text-left px-3.5 py-3 rounded-2xl text-sm transition ${
                            selectedRoom?.id === room.id
                              ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-semibold shadow'
                              : 'bg-slate-800/60 hover:bg-slate-800 text-slate-300'
                          }`}
                        >
                          {room.name}
                        </button>
                        {isAdmin && (
                          <button
                            onClick={() => deleteRoom(room.id)}
                            title="Delete Room"
                            className="p-2 rounded-xl bg-slate-800 hover:bg-rose-600/20 text-rose-400"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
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
                <div className="px-4 py-3 border-b border-slate-800 flex items-center gap-2.5 bg-slate-900">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <h3 className="font-bold text-sm">{selectedRoom?.name || 'Chat'}</h3>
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
<TabContent activeTab={activeTab} />

          {/* FRIENDS */}
          {activeTab === 'friends' && (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-600 text-white">
                  <Users className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-bold">Friends</h2>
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
                        <UserAvatar name={u.full_name} size="lg" />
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
              </div>
            </div>
          )}

          {/* NOTIFICATIONS */}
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
                    <UserAvatar name={p.profiles?.full_name} />
                    <div className="flex-1 text-sm">
                      <span className="font-bold text-white">{p.profiles?.full_name || 'Member'}</span>{' '}
                      <span className="text-slate-300">posted:</span>{' '}
                      <span className="text-indigo-300">"{p.content.slice(0, 50)}"</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
{activeTab === 'vault' && (
  <StoryVault
    supabase={supabase}
    profile={profile}
    posts={posts}
    isAdmin={isAdmin}
    onRefresh={fetchPosts}
    onDelete={deletePost}
    onLike={handleLike}
  />
)}
{activeTab === 'local' && (
  <LocalHelp
    supabase={supabase}
    profile={profile}
    posts={posts}
    isAdmin={isAdmin}
    onRefresh={fetchPosts}
    onDelete={deletePost}
    onLike={handleLike}
  />
)}

          {/* HOME, REELS, MARKETPLACE & YOUTUBE */}
          {(activeTab === 'home' || activeTab === 'reels' || activeTab === 'marketplace' || activeTab === 'youtube') && (
            <>
              {(activeTab === 'home' || activeTab === 'reels') && (
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4">
                  <div className="flex gap-3.5 overflow-x-auto pb-1">
                    {posts
                      .filter((p) => p.media_url && !getYouTubeEmbed(p.media_url) && !isVideoFile(p.media_url))
                      .slice(0, 10)
                      .map((story) => (
                        <div key={story.id} className="flex-shrink-0 w-24 text-center">
                          <div className="p-0.5 rounded-2xl bg-gradient-to-tr from-amber-500 via-pink-500 to-blue-500 mx-auto w-20 h-28 shadow-md overflow-hidden">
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
                    {posts.filter((p) => p.media_url && !getYouTubeEmbed(p.media_url) && !isVideoFile(p.media_url)).length === 0 && (
                      <div className="flex items-center gap-3 text-xs text-slate-400 py-1">
                        <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-pink-500 to-amber-500 text-white">
                          <ImageIcon className="w-5 h-5" />
                        </div>
                        <span>Upload a photo below to feature it in the colorful Stories bar!</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* COMPOSER */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 space-y-3 shadow-lg">
                {activeTab === 'marketplace' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={composerTitle}
                      onChange={(e) => setComposerTitle(e.target.value)}
                      placeholder="Item Name..."
                      className="px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-sm"
                    />
                    <input
                      type="text"
                      value={composerPrice}
                      onChange={(e) => setComposerPrice(e.target.value)}
                      placeholder="Price (₹)..."
                      className="px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-sm"
                    />
                  </div>
                )}

                {activeTab === 'youtube' && (
                  <input
                    type="text"
                    value={composerTitle}
                    onChange={(e) => setComposerTitle(e.target.value)}
                    placeholder="Video Title..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-sm"
                  />
                )}

                <textarea
                  rows={2}
                  value={composerText}
                  onChange={(e) => setComposerText(e.target.value)}
                  placeholder="Type or tap Speak to dictate a photo, video, or update..."
                  className="w-full px-4 py-3 rounded-2xl bg-slate-800 border border-slate-700 text-sm focus:outline-none focus:border-[#1877F2]"
                />

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={startVoiceDictation}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white shadow transition ${
                      isListening
                        ? 'bg-amber-500 animate-pulse'
                        : 'bg-gradient-to-r from-violet-600 to-purple-600 hover:opacity-95'
                    }`}
                  >
                    {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    <span>{isListening ? 'Listening...' : 'Speak'}</span>
                  </button>

                  <label className="cursor-pointer flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:opacity-95 text-xs font-bold text-white shadow">
                    <ImageIcon className="w-4 h-4" />
                    <span>Photo File</span>
                    <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                  </label>

                  <label className="cursor-pointer flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:opacity-95 text-xs font-bold text-white shadow">
                    <Video className="w-4 h-4" />
                    <span>Video File</span>
                    <input type="file" accept="video/*" onChange={handleFileUpload} className="hidden" />
                  </label>

                  <input
                    type="text"
                    value={composerMedia}
                    onChange={(e) => setComposerMedia(e.target.value)}
                    placeholder="Or paste photo / video link..."
                    className="flex-1 min-w-[160px] px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs focus:outline-none"
                  />

                  <button
                    onClick={createPost}
                    disabled={uploadingFile}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#1877F2] to-[#0D47A1] hover:opacity-95 text-xs font-bold text-white flex items-center gap-1.5 shadow"
                  >
                    {uploadingFile ? <Loader2 className="w-4 h-4 animate-spin" /> : <PlusCircle className="w-4 h-4" />}
                    <span>Post</span>
                  </button>
                </div>

                {uploadStatus && (
                  <p className="text-xs text-emerald-400 font-medium flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" /> {uploadStatus}
                  </p>
                )}
              </div>

              {/* FEED CARDS */}
              <div
                className={
                  activeTab === 'reels' || activeTab === 'marketplace'
                    ? 'grid grid-cols-1 sm:grid-cols-2 gap-4'
                    : 'space-y-4'
                }
              >
                {filteredPosts.map((post) => {
                  const ytEmbed = getYouTubeEmbed(post.media_url);
                  const isVid = isVideoFile(post.media_url);
                  const isSpeaking = speakingPostId === post.id;
                  return (
                    <article
                      key={post.id}
                      className="bg-slate-900 border border-slate-800 rounded-3xl p-4 space-y-3 shadow-md"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <UserAvatar name={post.profiles?.full_name} />
                          <div>
                                                 <p className="text-sm font-bold text-white flex items-center gap-2">
                        {post.profiles?.full_name || 'User'}
                        {post.is_pinned && (
                          <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full">
                            📌 Pinned
                          </span>
                        )}
                      </p>

                            <p className="text-[11px] text-slate-400">
                              {new Date(post.created_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                                              {isAdmin && (
                      <button
                        onClick={() => togglePinPost(post.id, !!post.is_pinned)}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition bg-amber-500/20 hover:bg-amber-500/30 text-amber-300"
                        title={post.is_pinned ? 'Unpin Post' : 'Pin Post'}
                      >
                        <span>{post.is_pinned ? 'Unpin' : '📌 Pin'}</span>
                      </button>
                    )}

                          <button
                            onClick={() =>
                              toggleSpeakText(
                                post.id,
                                `${post.profiles?.full_name || 'Member'} says: ${post.title ? post.title + '. ' : ''}${post.content}`
                              )
                            }
                            title="Listen Aloud"
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                              isSpeaking
                                ? 'bg-amber-500 text-slate-950'
                                : 'bg-violet-500/20 hover:bg-violet-500/30 text-violet-300'
                            }`}
                          >
                            {isSpeaking ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                            <span>{isSpeaking ? 'Stop' : 'Listen'}</span>
                          </button>

                          {activeTab === 'marketplace' && (
                            <span className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
                              <Tag className="w-4 h-4" />
                            </span>
                          )}
                          {(isAdmin || post.user_id === profile?.id) && (
                            <button
                              onClick={() => deletePost(post.id)}
                              title="Delete Post"
                              className="p-2 rounded-xl bg-slate-800 hover:bg-rose-600/20 text-slate-400 hover:text-rose-400 transition"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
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
                      ) : isVid && post.media_url ? (
                        <video
                          src={post.media_url}
                          controls
                          playsInline
                          className="w-full max-h-[450px] rounded-2xl bg-black border border-slate-800"
                        />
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
                              className="px-3.5 py-1.5 rounded-xl bg-[#1877F2] text-xs font-bold text-white"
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

