import React, { useState } from 'react';
import {
  BookOpen, Mic, MicOff, Volume2, Square, PlusCircle,
  Image as ImageIcon, Trash2, Sparkles, Utensils, HeartHandshake
} from 'lucide-react';

interface StoryVaultProps {
  supabase: any;
  profile: any;
  posts: any[];
  isAdmin: boolean;
  onRefresh: () => void;
  onDelete: (id: string) => void;
  onLike: (post: any) => void;
}

const STARTER_STORIES = [
  {
    id: 'starter-1',
    title: 'The Honest Woodcutter & The Golden Axe',
    category: 'Bedtime Story',
    author: 'Grandma Heritage Collection',
    content:
      'Once upon a time near a quiet forest stream, a poor woodcutter accidentally dropped his iron axe into the deep water. A kind river spirit appeared holding a gleaming golden axe, then a silver axe, and finally his old iron axe. Because the woodcutter spoke only the truth and refused the gold and silver, the spirit rewarded his honesty with all three axes.',
    media_url: 'https://unsplash.com'
  },
  {
    id: 'starter-2',
    title: 'Traditional Telangana Sarvapindi & Pachi Pulusu',
    category: 'Family Recipe',
    author: 'Kitchen Heritage Vault',
    content:
      'Mix rice flour with roasted chana dal, crushed peanuts, sesame seeds, finely chopped onions, curry leaves, green chillies, and cumin. Press the dough thinly onto an oiled pan, make small holes for crispiness, and roast on a slow flame until golden brown. Serve hot with tangy tamarind Pachi Pulusu!',
    media_url: 'https://unsplash.com'
  }
];

export default function StoryVault({
  supabase,
  profile,
  posts,
  isAdmin,
  onRefresh,
  onDelete,
  onLike
}: StoryVaultProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<'Bedtime Story' | 'Family Recipe' | 'Life Wisdom'>('Bedtime Story');
  const [content, setContent] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const vaultPosts = posts.filter((p) => p.module === 'story_vault');

  function startDictation() {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setStatusMsg('Voice dictation works best in Google Chrome.');
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
    setIsListening(true);
    setStatusMsg('Listening... Tell your story or recipe aloud!');

    recognition.onresult = (e: any) => {
      const transcript = e.results[0][0].transcript;
      setContent((prev) => (prev ? `${prev} ${transcript}` : transcript));
      setStatusMsg('Story captured!');
    };
    recognition.onerror = () => {
      setIsListening(false);
      setStatusMsg('Could not hear clearly. Please tap Speak Story again.');
    };
    recognition.onend = () => setIsListening(false);
    recognition.start();
  }

  function toggleReadAloud(id: string, storyTitle: string, storyBody: string) {
    if (!('speechSynthesis' in window)) return;
    if (speakingId === id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(`${storyTitle}. ${storyBody}`);
    utterance.rate = 0.92;
    utterance.onend = () => setSpeakingId(null);
    setSpeakingId(id);
    window.speechSynthesis.speak(utterance);
  }

  async function saveToVault() {
    if (!profile || !title.trim() || !content.trim()) return;
    await supabase.from('posts').insert({
      user_id: profile.id,
      module: 'story_vault',
      title: `[${category}] ${title.trim()}`,
      content: content.trim(),
      media_url: mediaUrl.trim() || null
    });
    setTitle('');
    setContent('');
    setMediaUrl('');
    setStatusMsg('Saved to Family Heritage Vault!');
    onRefresh();
  }

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-500/20 via-orange-500/10 to-slate-900 border border-amber-500/30 rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3.5 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-600 text-white shadow-lg">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-white">Grandma's Story & Heritage Vault</h2>
            <p className="text-xs text-amber-200">
              Record bedtime stories, family recipes & life lessons for kids and future generations
            </p>
          </div>
        </div>
      </div>

      {/* Story & Recipe Recorder Box */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-3 shadow-lg">
        <div className="flex flex-wrap gap-2">
          {(['Bedtime Story', 'Family Recipe', 'Life Wisdom'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                category === cat
                  ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {cat === 'Bedtime Story' && '📖 '}
              {cat === 'Family Recipe' && '🍲 '}
              {cat === 'Life Wisdom' && '✨ '}
              {cat}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Story or Recipe Title (e.g., Grandma's Mango Pickle Recipe)..."
          className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-sm text-white"
        />

        <textarea
          rows={3}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write your story/recipe or tap 'Speak Story' so elders can narrate with voice..."
          className="w-full px-4 py-3 rounded-2xl bg-slate-800 border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-500"
        />

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={startDictation}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white shadow ${
              isListening ? 'bg-rose-600 animate-pulse' : 'bg-gradient-to-r from-violet-600 to-purple-600'
            }`}
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            <span>{isListening ? 'Listening...' : 'Speak Story'}</span>
          </button>

          <div className="flex-1 min-w-[180px] flex items-center gap-2 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2">
            <ImageIcon className="w-4 h-4 text-amber-400" />
            <input
              type="text"
              value={mediaUrl}
              onChange={(e) => setMediaUrl(e.target.value)}
              placeholder="Optional photo URL..."
              className="w-full bg-transparent text-xs focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={saveToVault}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:opacity-95 text-xs font-bold text-white flex items-center gap-1.5 shadow"
          >
            <PlusCircle className="w-4 h-4" /> Save to Vault
          </button>
        </div>

        {statusMsg && <p className="text-xs text-amber-300 font-medium">{statusMsg}</p>}
      </div>

      {/* Saved Family Stories & Recipes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {vaultPosts.map((post) => {
          const isSpeaking = speakingId === post.id;
          return (
            <article
              key={post.id}
              className="bg-slate-900 border border-amber-500/20 rounded-3xl p-4 space-y-3 shadow-md flex flex-col justify-between"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-amber-300">
                    By {post.profiles?.full_name || 'Family Elder'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => toggleReadAloud(post.id, post.title || 'Family Story', post.content)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                        isSpeaking
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-200'
                      }`}
                    >
                      {isSpeaking ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                      <span>{isSpeaking ? 'Stop' : 'Listen Story'}</span>
                    </button>
                    {(isAdmin || post.user_id === profile?.id) && (
                      <button
                        onClick={() => onDelete(post.id)}
                        className="p-1.5 rounded-xl bg-slate-800 hover:bg-rose-600/20 text-rose-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <h3 className="text-base font-extrabold text-white">{post.title}</h3>
                {post.media_url && (
                  <img src={post.media_url} alt="" className="w-full h-44 object-cover rounded-2xl" />
                )}
                <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">{post.content}</p>
              </div>

              <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <button
                  onClick={() => onLike(post)}
                  className="flex items-center gap-1.5 hover:text-amber-400 font-semibold"
                >
                  <HeartHandshake className="w-4 h-4 text-amber-400" /> {post.likes_count} Blessings
                </button>
                <span>{new Date(post.created_at).toLocaleDateString()}</span>
              </div>
            </article>
          );
        })}

        {/* Built-in Classic Bedtime Story & Traditional Recipe */}
        {STARTER_STORIES.map((s) => {
          const isSpeaking = speakingId === s.id;
          return (
            <article
              key={s.id}
              className="bg-slate-900/80 border border-slate-800 rounded-3xl p-4 space-y-3 shadow-md"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300">
                  {s.category === 'Family Recipe' ? <Utensils className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}
                  {s.category}
                </span>
                <button
                  onClick={() => toggleReadAloud(s.id, s.title, s.content)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                    isSpeaking
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-200'
                  }`}
                >
                  {isSpeaking ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  <span>{isSpeaking ? 'Stop' : 'Listen Story'}</span>
                </button>
              </div>
              <h3 className="text-base font-extrabold text-white">{s.title}</h3>
              <img src={s.media_url} alt="" className="w-full h-44 object-cover rounded-2xl" />
              <p className="text-sm text-slate-300 leading-relaxed">{s.content}</p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
