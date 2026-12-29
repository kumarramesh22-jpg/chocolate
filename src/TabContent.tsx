import React, { useState } from 'react';

interface TabContentProps {
  activeTab: string;
  onOpenChatWith?: (name: string) => void;
}

const SAMPLE_FRIENDS = [
  { id: 'f1', name: 'Ananya Sharma', role: 'UI/UX Designer • Hanamkonda', mutual: 14, online: true },
  { id: 'f2', name: 'Rohan Verma', role: 'Full Stack Developer • Hyderabad', mutual: 9, online: true },
  { id: 'f3', name: 'Priya Reddy', role: 'Digital Creator • Warangal', mutual: 21, online: false },
  { id: 'f4', name: 'Karthik Rao', role: 'Startup Founder • Kazipet', mutual: 7, online: true },
  { id: 'f5', name: 'Sneha Nair', role: 'Product Manager • Bengaluru', mutual: 11, online: false },
  { id: 'f6', name: 'Vikram Aditya', role: 'AI Researcher • Chennai', mutual: 5, online: true },
];

const SAMPLE_REELS = [
  { id: 'r1', author: 'Priya Reddy', handle: '@priyacreates', title: 'Sunset vibes at Thousand Pillar Temple ✨', category: 'Travel', likes: 1240, comments: 84, gradient: 'from-pink-600 via-rose-600 to-amber-500' },
  { id: 'r2', author: 'Rohan Verma', handle: '@rohandev', title: '3 React tricks every developer should know 🚀', category: 'Tech', likes: 892, comments: 43, gradient: 'from-blue-600 via-indigo-600 to-purple-700' },
  { id: 'r3', author: 'Ananya Sharma', handle: '@ananyadesign', title: 'Dark mode UI color palette secret 🎨', category: 'Design', likes: 2150, comments: 119, gradient: 'from-emerald-600 via-teal-600 to-cyan-700' },
];

const SAMPLE_MARKETPLACE = [
  { id: 'm1', title: 'MacBook Air M2 (8GB / 256GB)', price: '₹68,500', location: 'Subedari, Hanamkonda', seller: 'Rohan Verma', category: 'Electronics', condition: 'Like New' },
  { id: 'm2', title: 'Ergonomic Mesh Office Chair', price: '₹4,800', location: 'Nakkalagutta, Hanamkonda', seller: 'Ananya Sharma', category: 'Furniture', condition: 'Good' },
  { id: 'm3', title: 'Sony WH-1000XM5 Headphones', price: '₹18,900', location: 'Kazipet, Warangal', seller: 'Karthik Rao', category: 'Audio', condition: 'Mint' },
  { id: 'm4', title: 'Royal Enfield Classic 350 (2023)', price: '₹1,62,000', location: 'LB Nagar, Warangal', seller: 'Vikram Aditya', category: 'Vehicles', condition: 'Excellent' },
];

const SAMPLE_VIDEOS = [
  { id: 'v1', title: 'Build & Deploy Full-Stack Apps in 2026', channel: 'Chocolate Dev Studio', views: '48K views', time: '2 days ago', duration: '18:24', color: 'from-blue-600 to-indigo-700' },
  { id: 'v2', title: 'Top 10 Hidden Gems in Telangana You Must Visit', channel: 'Explore Deccan', views: '112K views', time: '1 week ago', duration: '12:45', color: 'from-emerald-600 to-teal-700' },
  { id: 'v3', title: 'Daily Brain Training: Boost Focus & Memory', channel: 'MindSpark India', views: '29K views', time: '4 days ago', duration: '09:15', color: 'from-purple-600 to-pink-600' },
  { id: 'v4', title: 'Modern UI/UX Design Systems Crash Course', channel: 'PixelCraft', views: '64K views', time: '3 weeks ago', duration: '24:10', color: 'from-amber-600 to-orange-600' },
];

const INITIAL_NOTIFICATIONS = [
  { id: 'n1', text: 'Ananya Sharma sent you a friend request.', time: '5m ago', unread: true, icon: '👋' },
  { id: 'n2', text: 'Rohan Verma liked your recent post on Chocolate.', time: '28m ago', unread: true, icon: '❤️' },
  { id: 'n3', text: 'New Marketplace inquiry on MacBook Air M2.', time: '1h ago', unread: true, icon: '🛍️' },
  { id: 'n4', text: 'Daily Brain Arena: New quiz questions are live!', time: '3h ago', unread: false, icon: '🧠' },
];

export default function TabContent({ activeTab }: TabContentProps) {
  const [friendSearch, setFriendSearch] = useState('');
  const [addedFriends, setAddedFriends] = useState<string[]>(['f2']);
  const [likedReels, setLikedReels] = useState<string[]>([]);
  const [marketCategory, setMarketCategory] = useState('All');
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [selectedChatUser, setSelectedChatUser] = useState(SAMPLE_FRIENDS[0]);
  const [chatHistory, setChatHistory] = useState<Record<string, { sender: 'me' | 'them'; text: string; time: string }[]>>({
    f1: [
      { sender: 'them', text: 'Hey! Chocolate UI is looking super clean 🔥', time: '19:15' },
      { sender: 'me', text: 'Thanks Ananya! Just added new interactive tabs.', time: '19:18' },
    ],
    f2: [{ sender: 'them', text: 'Are we testing the new Vercel build tonight?', time: '18:40' }],
    f4: [{ sender: 'them', text: 'Let me know when Marketplace goes live!', time: '16:10' }],
  });
  const [draftMsg, setDraftMsg] = useState('');

  if (activeTab === 'friends') {
    const filtered = SAMPLE_FRIENDS.filter((f) =>
      f.name.toLowerCase().includes(friendSearch.toLowerCase()) ||
      f.role.toLowerCase().includes(friendSearch.toLowerCase())
    );
    return (
      <div className="space-y-4">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white">Friends & Connections</h2>
            <p className="text-xs text-slate-400">Connect with creators and friends across Chocolate</p>
          </div>
          <input
            type="text"
            value={friendSearch}
            onChange={(e) => setFriendSearch(e.target.value)}
            placeholder="Filter friends by name or city..."
            className="bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((friend) => {
            const isAdded = addedFriends.includes(friend.id);
            return (
              <div key={friend.id} className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between gap-4 hover:border-slate-700 transition">
                <div className="flex items-center gap-3">
                  <div className="relative w-12 h-12 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white font-bold text-base shrink-0">
                    {friend.name[0]}
                    {friend.online && <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 ring-2 ring-slate-900" />}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-white">{friend.name}</h3>
                    <p className="text-xs text-slate-400">{friend.role}</p>
                    <p className="text-[11px] text-emerald-400 mt-0.5">{friend.mutual} mutual friends</p>
                  </div>
                </div>
                <button
                  onClick={() =>
                    setAddedFriends((prev) =>
                      prev.includes(friend.id) ? prev.filter((id) => id !== friend.id) : [...prev, friend.id]
                    )
                  }
                  className={`w-full py-2 rounded-xl text-xs font-bold transition ${
                    isAdded
                      ? 'bg-slate-800 text-emerald-400 border border-emerald-500/30'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  }`}
                >
                  {isAdded ? '✓ Connected' : '+ Add Friend'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (activeTab === 'reels') {
    return (
      <div className="max-w-md mx-auto space-y-5">
        {SAMPLE_REELS.map((reel) => {
          const liked = likedReels.includes(reel.id);
          return (
            <div key={reel.id} className={`relative h-[440px] rounded-3xl bg-gradient-to-br ${reel.gradient} p-5 flex flex-col justify-between shadow-xl overflow-hidden`}>
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-black/30 backdrop-blur-md text-[11px] font-bold text-white">
                  {reel.category} Reel
                </span>
                <span className="text-xs text-white/80 font-medium">▶ 0:30</span>
              </div>

              <div className="flex items-end justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur flex items-center justify-center font-bold text-xs text-white">
                      {reel.author[0]}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">{reel.author}</p>
                      <p className="text-[11px] text-white/75">{reel.handle}</p>
                    </div>
                  </div>
                  <p className="text-sm font-semibold text-white leading-snug">{reel.title}</p>
                </div>

                <div className="flex flex-col items-center gap-3">
                  <button
                    onClick={() =>
                      setLikedReels((prev) =>
                        prev.includes(reel.id) ? prev.filter((id) => id !== reel.id) : [...prev, reel.id]
                      )
                    }
                    className="w-11 h-11 rounded-full bg-black/35 backdrop-blur-md flex flex-col items-center justify-center text-white hover:scale-105 transition"
                  >
                    <span className="text-base">{liked ? '❤️' : '🤍'}</span>
                    <span className="text-[10px] font-bold">{reel.likes + (liked ? 1 : 0)}</span>
                  </button>
                  <div className="w-11 h-11 rounded-full bg-black/35 backdrop-blur-md flex flex-col items-center justify-center text-white">
                    <span className="text-base">💬</span>
                    <span className="text-[10px] font-bold">{reel.comments}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  if (activeTab === 'marketplace') {
    const categories = ['All', 'Electronics', 'Furniture', 'Audio', 'Vehicles'];
    const visibleItems = marketCategory === 'All'
      ? SAMPLE_MARKETPLACE
      : SAMPLE_MARKETPLACE.filter((item) => item.category === marketCategory);

    return (
      <div className="space-y-4">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white">Chocolate Marketplace</h2>
            <p className="text-xs text-slate-400">Buy and sell locally in Hanamkonda & Warangal</p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setMarketCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  marketCategory === cat ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {visibleItems.map((item) => (
            <div key={item.id} className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-3 hover:border-amber-500/40 transition">
              <div className="h-36 rounded-xl bg-gradient-to-tr from-slate-800 to-slate-700 flex items-center justify-between p-4">
                <span className="px-2.5 py-1 rounded-lg bg-slate-950/60 text-[11px] font-semibold text-amber-400">{item.category}</span>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-[11px] font-semibold text-emerald-300">{item.condition}</span>
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-white">{item.title}</h3>
                  <span className="font-extrabold text-sm text-amber-400">{item.price}</span>
                </div>
                <p className="text-xs text-slate-400 mt-1">📍 {item.location} • Seller: {item.seller}</p>
              </div>
              <button
                onClick={() => alert(`Inquiry sent to ${item.seller} for ${item.title}!`)}
                className="w-full py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500 hover:text-slate-950 text-amber-400 font-bold text-xs transition"
              >
                Message Seller
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === 'notifications') {
    return (
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Notifications</h2>
          <button
            onClick={() => setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))}
            className="text-xs font-semibold text-indigo-400 hover:text-indigo-300"
          >
            Mark all as read
          </button>
        </div>
        <div className="space-y-2">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${
                n.unread ? 'bg-indigo-500/10 border-indigo-500/30' : 'bg-slate-800/50 border-slate-800'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-lg">{n.icon}</span>
                <div>
                  <p className="text-xs font-medium text-slate-100">{n.text}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">{n.time}</p>
                </div>
              </div>
              {n.unread && <span className="w-2.5 h-2.5 rounded-full bg-indigo-400 shrink-0" />}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === 'youtube') {
    return (
      <div className="space-y-4">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
          <h2 className="text-lg font-bold text-white">Chocolate Video Hub</h2>
          <p className="text-xs text-slate-400">Trending tech tutorials, travel vlogs, and learning videos</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {SAMPLE_VIDEOS.map((vid) => (
            <div key={vid.id} className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden hover:border-rose-500/40 transition">
              <div className={`h-40 bg-gradient-to-br ${vid.color} p-4 flex flex-col justify-between`}>
                <span className="self-end px-2 py-0.5 rounded bg-black/60 text-[11px] font-bold text-white">{vid.duration}</span>
                <div className="w-11 h-11 rounded-full bg-white/25 backdrop-blur flex items-center justify-center text-white text-base self-center">
                  ▶
                </div>
                <span className="text-[11px] font-semibold text-white/80">HD • 1080p</span>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-sm text-white line-clamp-1">{vid.title}</h3>
                <p className="text-xs text-slate-400 mt-1">{vid.channel} • {vid.views} • {vid.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === 'chat') {
    const messages = chatHistory[selectedChatUser.id] || [];
    const sendMessage = (e: React.FormEvent) => {
      e.preventDefault();
      if (!draftMsg.trim()) return;
      const newEntry = { sender: 'me' as const, text: draftMsg.trim(), time: 'Just now' };
      setChatHistory((prev) => ({
        ...prev,
        [selectedChatUser.id]: [...(prev[selectedChatUser.id] || []), newEntry],
      }));
      setDraftMsg('');
    };

    return (
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-3 min-h-[460px]">
        <div className="border-b md:border-b-0 md:border-r border-slate-800 p-3 space-y-1.5">
          <p className="text-xs font-bold text-slate-400 px-2 py-1 uppercase tracking-wider">Direct Messages</p>
          {SAMPLE_FRIENDS.slice(0, 4).map((person) => (
            <button
              key={person.id}
              onClick={() => setSelectedChatUser(person)}
              className={`w-full flex items-center gap-3 p-2.5 rounded-xl text-left transition ${
                selectedChatUser.id === person.id ? 'bg-sky-500/20 border border-sky-500/30' : 'hover:bg-slate-800/70'
              }`}
            >
              <div className="w-9 h-9 rounded-full bg-sky-600 flex items-center justify-center font-bold text-xs text-white shrink-0">
                {person.name[0]}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">{person.name}</p>
                <p className="text-[11px] text-slate-400 truncate">{person.online ? '● Online' : 'Offline'}</p>
              </div>
            </button>
          ))}
        </div>

        <div className="md:col-span-2 flex flex-col justify-between p-4">
          <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">{selectedChatUser.name}</h3>
              <p className="text-[11px] text-emerald-400">{selectedChatUser.online ? 'Active now' : 'Last seen recently'}</p>
            </div>
          </div>

          <div className="flex-1 py-4 space-y-2.5 overflow-y-auto max-h-[300px]">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex ${m.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[75%] px-3.5 py-2 rounded-2xl text-xs ${
                  m.sender === 'me' ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-100'
                }`}>
                  <p>{m.text}</p>
                  <p className="text-[10px] opacity-70 mt-1 text-right">{m.time}</p>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={sendMessage} className="flex gap-2 pt-2 border-t border-slate-800">
            <input
              type="text"
              value={draftMsg}
              onChange={(e) => setDraftMsg(e.target.value)}
              placeholder={`Message ${selectedChatUser.name}...`}
              className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
            />
            <button type="submit" className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-xs font-bold text-white">
              Send
            </button>
          </form>
        </div>
      </div>
    );
  }

  return null;
}
