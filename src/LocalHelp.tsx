import React, { useState } from 'react';
import {
  MapPin, HeartPulse, Search, Calendar, Wrench,
  PlusCircle, Phone, Volume2, Square, Trash2, CheckCircle2
} from 'lucide-react';

interface LocalHelpProps {
  supabase: any;
  profile: any;
  posts: any[];
  isAdmin: boolean;
  onRefresh: () => void;
  onDelete: (id: string) => void;
  onLike: (post: any) => void;
}

type AlertCategory = 'Blood Donor' | 'Lost & Found' | 'Local Event' | 'Trusted Service';

const SAMPLE_LOCAL_ALERTS = [
  {
    id: 'local-1',
    category: 'Blood Donor' as AlertCategory,
    area: 'Subedari, Hanamkonda',
    title: 'Urgent O+ Positive Blood Needed',
    content: 'Required at MGM / private hospital near Subedari. Healthy donors nearby please reach out immediately.',
    contact: '+91 98490 XXXXX'
  },
  {
    id: 'local-2',
    category: 'Local Event' as AlertCategory,
    area: 'Thousand Pillar Temple Road, Hanamkonda',
    title: 'Weekend Senior Citizens Yoga & Health Camp',
    content: 'Free morning breathing exercises, BP checkup, and herbal tea for elders and families this Sunday at 6:30 AM.',
    contact: 'Community Welfare Team'
  }
];

export default function LocalHelp({
  supabase,
  profile,
  posts,
  isAdmin,
  onRefresh,
  onDelete,
  onLike
}: LocalHelpProps) {
  const [category, setCategory] = useState<AlertCategory>('Blood Donor');
  const [area, setArea] = useState('Subedari, Hanamkonda');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [contact, setContact] = useState('');
  const [filterCat, setFilterCat] = useState<string>('All');
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const localPosts = posts.filter((p) => p.module === 'local_help');

  function toggleReadAlert(id: string, text: string) {
    if (!('speechSynthesis' in window)) return;
    if (speakingId === id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.onend = () => setSpeakingId(null);
    setSpeakingId(id);
    window.speechSynthesis.speak(utterance);
  }

  async function publishAlert() {
    if (!profile || !title.trim() || !content.trim()) return;
    const formattedTitle = `[${category}] ${title.trim()} (${area.trim() || 'Local Area'})`;
    const formattedBody = contact.trim()
      ? `${content.trim()}\n📞 Contact: ${contact.trim()}`
      : content.trim();

    await supabase.from('posts').insert({
      user_id: profile.id,
      module: 'local_help',
      title: formattedTitle,
      content: formattedBody
    });

    setTitle('');
    setContent('');
    setContact('');
    onRefresh();
  }

  const categories: { label: AlertCategory; icon: any; badgeColor: string }[] = [
    { label: 'Blood Donor', icon: HeartPulse, badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/40' },
    { label: 'Lost & Found', icon: Search, badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40' },
    { label: 'Local Event', icon: Calendar, badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' },
    { label: 'Trusted Service', icon: Wrench, badgeColor: 'bg-sky-500/20 text-sky-300 border-sky-500/40' }
  ];

  const visiblePosts =
    filterCat === 'All'
      ? localPosts
      : localPosts.filter((p) => p.title?.startsWith(`[${filterCat}]`));

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-teal-500/20 via-emerald-500/10 to-slate-900 border border-teal-500/30 rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3.5 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-600 text-white shadow-lg">
            <MapPin className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-white">Neighborhood Help & Local Alerts</h2>
            <p className="text-xs text-teal-200">
              Blood donors, lost & found, community events & trusted local services
            </p>
          </div>
        </div>
      </div>

      {/* Post Local Alert Box */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-3 shadow-lg">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const active = category === cat.label;
            return (
              <button
                key={cat.label}
                type="button"
                onClick={() => setCategory(cat.label)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                  active
                    ? 'bg-gradient-to-r from-teal-500 to-emerald-600 text-white shadow'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Alert Headline (e.g., B+ Blood Needed / Lost Keys)..."
            className="px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-sm text-white"
          />
          <input
            type="text"
            value={area}
            onChange={(e) => setArea(e.target.value)}
            placeholder="Neighborhood / Area (e.g., Subedari, Hanamkonda)"
            className="px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-sm text-white"
          />
        </div>

        <textarea
          rows={2}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Share clear details so neighbors can help fast..."
          className="w-full px-4 py-3 rounded-2xl bg-slate-800 border border-slate-700 text-sm text-white focus:outline-none focus:border-teal-500"
        />

        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="flex-1 flex items-center gap-2 bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2">
            <Phone className="w-4 h-4 text-teal-400" />
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="Optional phone or landmark..."
              className="w-full bg-transparent text-xs focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={publishAlert}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 hover:opacity-95 text-xs font-bold text-white flex items-center justify-center gap-1.5 shadow"
          >
            <PlusCircle className="w-4 h-4" /> Post Local Alert
          </button>
        </div>
      </div>

      {/* Category Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {['All', 'Blood Donor', 'Lost & Found', 'Local Event', 'Trusted Service'].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilterCat(tab)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
              filterCat === tab
                ? 'bg-teal-500 text-slate-950'
                : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Live Community Alerts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visiblePosts.map((post) => {
          const isSpeaking = speakingId === post.id;
          return (
            <article
              key={post.id}
              className="bg-slate-900 border border-teal-500/25 rounded-3xl p-4 space-y-3 shadow-md flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-teal-300">
                    {post.profiles?.full_name || 'Neighbor'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => toggleReadAlert(post.id, `${post.title}. ${post.content}`)}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold ${
                        isSpeaking ? 'bg-amber-400 text-slate-950' : 'bg-teal-500/20 text-teal-200'
                      }`}
                    >
                      {isSpeaking ? <Square className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                      <span>{isSpeaking ? 'Stop' : 'Listen'}</span>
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
                <p className="text-sm text-slate-300 whitespace-pre-line">{post.content}</p>
              </div>

              <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <button
                  onClick={() => onLike(post)}
                  className="flex items-center gap-1.5 hover:text-emerald-400 font-semibold"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> {post.likes_count} Helpful
                </button>
                <span>{new Date(post.created_at).toLocaleDateString()}</span>
              </div>
            </article>
          );
        })}

        {/* Built-in Sample Community Notices */}
        {SAMPLE_LOCAL_ALERTS.filter((s) => filterCat === 'All' || s.category === filterCat).map((item) => {
          const isSpeaking = speakingId === item.id;
          return (
            <article
              key={item.id}
              className="bg-slate-900/80 border border-slate-800 rounded-3xl p-4 space-y-2.5 shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-teal-500/20 text-teal-300">
                  {item.category} • {item.area}
                </span>
                <button
                  onClick={() => toggleReadAlert(item.id, `${item.title}. ${item.content}`)}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold ${
                    isSpeaking ? 'bg-amber-400 text-slate-950' : 'bg-teal-500/20 text-teal-200'
                  }`}
                >
                  {isSpeaking ? <Square className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                  <span>{isSpeaking ? 'Stop' : 'Listen'}</span>
                </button>
              </div>
              <h3 className="text-base font-extrabold text-white">{item.title}</h3>
              <p className="text-sm text-slate-300">{item.content}</p>
              <p className="text-xs font-semibold text-teal-300">📞 {item.contact}</p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
