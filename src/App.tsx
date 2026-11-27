import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Copy, 
  Check, 
  Bookmark, 
  BookmarkCheck, 
  RefreshCw, 
  Share2, 
  Calendar, 
  LayoutTemplate, 
  MessageSquareText, 
  Wand2, 
  Instagram, 
  Facebook, 
  Linkedin, 
  Twitter, 
  Flame, 
  Tag, 
  Send, 
  Trash2, 
  Edit3,
  Lightbulb,
  Search,
  CheckCircle2
} from 'lucide-react';
import { SocialPlatform, ToneType, GoalType, GeneratedPost, HookSuggestion } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<'generate' | 'hooks' | 'rewrite' | 'library'>('generate');

  // Generator form state
  const [topic, setTopic] = useState('');
  const [platform, setPlatform] = useState<SocialPlatform>('instagram');
  const [tone, setTone] = useState<ToneType>('friendly');
  const [goal, setGoal] = useState<GoalType>('engagement');
  const [length, setLength] = useState('適中 (約 200-300 字)');
  const [targetAudience, setTargetAudience] = useState('一般大眾與潛在客戶');
  const [extraPrompt, setExtraPrompt] = useState('');
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentPost, setCurrentPost] = useState<GeneratedPost | null>(null);
  const [previewTab, setPreviewTab] = useState<'preview' | 'editor' | 'image'>('preview');
  const [copied, setCopied] = useState(false);
  const [savedPosts, setSavedPosts] = useState<GeneratedPost[]>([]);

  // Hook generator state
  const [hookTopic, setHookTopic] = useState('');
  const [isGeneratingHooks, setIsGeneratingHooks] = useState(false);
  const [hookResults, setHookResults] = useState<HookSuggestion[]>([]);

  // Rewrite state
  const [rawDraft, setRawDraft] = useState('');
  const [rewriteTone, setRewriteTone] = useState<ToneType>('professional');
  const [rewritePlatform, setRewritePlatform] = useState<SocialPlatform>('linkedin');
  const [isRewriting, setIsRewriting] = useState(false);
  const [rewrittenResult, setRewrittenResult] = useState('');

  // Load saved posts on mount
  useEffect(() => {
    const loaded = localStorage.getItem('ai_social_saved_posts');
    if (loaded) {
      try {
        setSavedPosts(JSON.parse(loaded));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  // Save to local storage
  const savePostsToStorage = (posts: GeneratedPost[]) => {
    setSavedPosts(posts);
    localStorage.setItem('ai_social_saved_posts', JSON.stringify(posts));
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setIsGenerating(true);
    try {
      const res = await fetch('/api/generate-post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, platform, tone, goal, length, targetAudience, extraPrompt }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '產生失敗');

      const newPost: GeneratedPost = {
        id: 'post_' + Date.now(),
        topic,
        platform,
        tone,
        goal,
        hook: data.hook || '',
        body: data.body || '',
        cta: data.cta || '',
        hashtags: data.hashtags || [],
        imagePrompt: data.imagePrompt || '',
        createdAt: Date.now(),
        isSaved: false,
      };

      setCurrentPost(newPost);
      setPreviewTab('preview');
    } catch (err: any) {
      alert(err.message || '連線錯誤，請稍後再試');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateHooks = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hookTopic.trim()) return;

    setIsGeneratingHooks(true);
    try {
      const res = await fetch('/api/generate-hooks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: hookTopic }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '產生失敗');
      setHookResults(data.hooks || []);
    } catch (err: any) {
      alert(err.message || '產生 Hook 失敗');
    } finally {
      setIsGeneratingHooks(false);
    }
  };

  const handleRewrite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawDraft.trim()) return;

    setIsRewriting(true);
    try {
      const res = await fetch('/api/rewrite-post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: rawDraft, targetTone: rewriteTone, targetPlatform: rewritePlatform }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '改寫失敗');
      setRewrittenResult(data.result || '');
    } catch (err: any) {
      alert(err.message || '改寫失敗');
    } finally {
      setIsRewriting(false);
    }
  };

  const fullPostText = currentPost 
    ? `${currentPost.hook}\n\n${currentPost.body}\n\n${currentPost.cta}\n\n${currentPost.hashtags.join(' ')}`
    : '';

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const toggleSavePost = (post: GeneratedPost) => {
    const exists = savedPosts.some(p => p.id === post.id);
    let updated;
    if (exists) {
      updated = savedPosts.filter(p => p.id !== post.id);
      if (currentPost && currentPost.id === post.id) {
        setCurrentPost({ ...currentPost, isSaved: false });
      }
    } else {
      const toSave = { ...post, isSaved: true };
      updated = [toSave, ...savedPosts];
      if (currentPost && currentPost.id === post.id) {
        setCurrentPost(toSave);
      }
    }
    savePostsToStorage(updated);
  };

  const deleteSavedPost = (id: string) => {
    const updated = savedPosts.filter(p => p.id !== id);
    savePostsToStorage(updated);
  };

  const quickTopics = [
    "🔥 新品上市熱銷預告",
    "💡 3個實用工作效率提升技巧",
    "☕ 週末咖啡廳營業時間異動與優惠",
    "🎯 創業路上最常踩的3個坑",
    "📚 知識型乾貨：如何快速學會新技能",
  ];

  const platformIcons = {
    instagram: <Instagram className="w-4 h-4 text-pink-500" />,
    facebook: <Facebook className="w-4 h-4 text-blue-600" />,
    threads: <span className="font-bold text-xs bg-slate-900 text-white px-1.5 py-0.5 rounded">Threads</span>,
    linkedin: <Linkedin className="w-4 h-4 text-blue-700" />,
    twitter: <Twitter className="w-4 h-4 text-sky-500" />,
  };

  const platformNames = {
    instagram: 'Instagram',
    facebook: 'Facebook',
    threads: 'Threads',
    linkedin: 'LinkedIn',
    twitter: 'X (Twitter)',
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/40 text-slate-900 flex flex-col font-sans">
      {/* Top Navbar */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-30 px-4 lg:px-8 py-3.5 flex items-center justify-between shadow-xs">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h1 className="font-bold text-lg bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              社群貼文 AI 小幫手
            </h1>
            <p className="text-xs text-slate-500">結合 Gemini AI，打造高互動率的吸睛文案</p>
          </div>
        </div>

        <nav className="flex items-center space-x-1 sm:space-x-2 bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('generate')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
              activeTab === 'generate'
                ? 'bg-white text-indigo-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Wand2 className="w-4 h-4" />
            <span className="hidden sm:inline">貼文產生器</span>
          </button>
          <button
            onClick={() => setActiveTab('hooks')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
              activeTab === 'hooks'
                ? 'bg-white text-indigo-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Lightbulb className="w-4 h-4" />
            <span className="hidden sm:inline">吸睛 Hook 庫</span>
          </button>
          <button
            onClick={() => setActiveTab('rewrite')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
              activeTab === 'rewrite'
                ? 'bg-white text-indigo-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <RefreshCw className="w-4 h-4" />
            <span className="hidden sm:inline">文案改寫潤飾</span>
          </button>
          <button
            onClick={() => setActiveTab('library')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
              activeTab === 'library'
                ? 'bg-white text-indigo-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Bookmark className="w-4 h-4" />
            <span className="hidden sm:inline">收藏庫 ({savedPosts.length})</span>
          </button>
        </nav>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-6">
        
        {/* TAB 1: GENERATOR */}
        {activeTab === 'generate' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Form */}
            <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-100">
                <div className="flex items-center space-x-2">
                  <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
                    <Wand2 className="w-5 h-5" />
                  </div>
                  <h2 className="font-bold text-slate-800 text-base">AI 貼文創作設定</h2>
                </div>
                <span className="text-xs bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full font-medium">
                  支援多平台最佳化
                </span>
              </div>

              <form onSubmit={handleGenerate} className="space-y-4">
                {/* Platform Selection */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                    1. 目標社群平台
                  </label>
                  <div className="grid grid-cols-5 gap-2">
                    {(['instagram', 'facebook', 'threads', 'linkedin', 'twitter'] as SocialPlatform[]).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPlatform(p)}
                        className={`flex flex-col items-center justify-center p-2.5 rounded-xl border transition-all ${
                          platform === p
                            ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700 shadow-xs ring-2 ring-indigo-600/20'
                            : 'border-slate-200 hover:border-slate-300 text-slate-600 bg-white'
                        }`}
                      >
                        {platformIcons[p]}
                        <span className="text-[11px] font-medium mt-1 truncate w-full text-center">
                          {platformNames[p].split(' ')[0]}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Topic Input */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5 flex justify-between">
                    <span>2. 貼文主題或核心內容</span>
                    <span className="text-slate-400 font-normal">越詳細產出越精準</span>
                  </label>
                  <textarea
                    rows={3}
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="例如：推出全新夏季美白精華液，主打7天有感、敏感肌適用，限時早鳥優惠 8 折..."
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 transition-all"
                    required
                  />
                  {/* Quick Topics */}
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {quickTopics.map((qt, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setTopic(qt.replace(/^[^\s]+\s/, ''))}
                        className="text-[11px] bg-slate-100 hover:bg-slate-200 text-slate-600 px-2 py-1 rounded-md transition-colors"
                      >
                        {qt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tone & Goal Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      3. 語氣風格 (Tone)
                    </label>
                    <select
                      value={tone}
                      onChange={(e) => setTone(e.target.value as ToneType)}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600"
                    >
                      <option value="friendly">親切溫暖 (Friendly)</option>
                      <option value="professional">專業權威 (Professional)</option>
                      <option value="humorous">幽默風趣 (Humorous)</option>
                      <option value="energetic">充滿活力 (Energetic)</option>
                      <option value="emotional">感性共鳴 (Emotional)</option>
                      <option value="sharp">犀利直率 (Sharp & Direct)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      4. 貼文目標 (Goal)
                    </label>
                    <select
                      value={goal}
                      onChange={(e) => setGoal(e.target.value as GoalType)}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600"
                    >
                      <option value="engagement">提升留言互動 (Engagement)</option>
                      <option value="traffic">導流點擊連結 (Traffic)</option>
                      <option value="awareness">品牌曝光擴散 (Awareness)</option>
                      <option value="sales">促購轉化銷售 (Sales)</option>
                    </select>
                  </div>
                </div>

                {/* Advanced Options Toggle / Extra inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      5. 貼文長度
                    </label>
                    <select
                      value={length}
                      onChange={(e) => setLength(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600"
                    >
                      <option value="短篇精簡 (約 100-150 字)">短篇精簡 (適合 Threads / Twitter)</option>
                      <option value="適中 (約 200-300 字)">適中 (適合 IG / FB)</option>
                      <option value="深度長文 (約 400-600 字)">深度長文 (適合 LinkedIn / 知識乾貨)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      6. 目標受眾 (Target Audience)
                    </label>
                    <input
                      type="text"
                      value={targetAudience}
                      onChange={(e) => setTargetAudience(e.target.value)}
                      placeholder="例如：斜槓青年、新手爸媽、美妝愛好者"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    7. 額外要求或特定金句 (選填)
                  </label>
                  <input
                    type="text"
                    value={extraPrompt}
                    onChange={(e) => setExtraPrompt(e.target.value)}
                    placeholder="例如：語尾要加上貓咪符號 🐾、強調限時三日"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isGenerating || !topic.trim()}
                  className="w-full mt-2 py-3.5 px-6 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold text-sm shadow-md shadow-indigo-600/25 hover:from-indigo-700 hover:to-purple-700 active:scale-[0.99] transition-all disabled:opacity-50 flex items-center justify-center space-x-2"
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw className="w-5 h-5 animate-spin" />
                      <span>AI 正在全速創作中...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      <span>立即生成專業社群文案</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Right Output Workspace */}
            <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm flex flex-col min-h-[600px]">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                <div className="flex items-center space-x-2">
                  <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
                    <MessageSquareText className="w-5 h-5" />
                  </div>
                  <h2 className="font-bold text-slate-800 text-base">產出結果與預覽</h2>
                </div>

                {currentPost && (
                  <div className="flex items-center space-x-1.5 bg-slate-100 p-1 rounded-lg text-xs font-medium">
                    <button
                      onClick={() => setPreviewTab('preview')}
                      className={`px-3 py-1 rounded-md transition-all ${
                        previewTab === 'preview' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      手機預覽
                    </button>
                    <button
                      onClick={() => setPreviewTab('editor')}
                      className={`px-3 py-1 rounded-md transition-all ${
                        previewTab === 'editor' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      編輯器
                    </button>
                    <button
                      onClick={() => setPreviewTab('image')}
                      className={`px-3 py-1 rounded-md transition-all ${
                        previewTab === 'image' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      圖片提示詞
                    </button>
                  </div>
                )}
              </div>

              {!currentPost && !isGenerating && (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-slate-400">
                  <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4 text-slate-400">
                    <LayoutTemplate className="w-8 h-8 stroke-1" />
                  </div>
                  <h3 className="font-semibold text-slate-700 text-sm mb-1">尚無產出的貼文</h3>
                  <p className="text-xs text-slate-500 max-w-xs">
                    請在左側輸入您的貼文主題與設定，點擊「立即生成專業社群文案」，AI 將立即為您打造吸睛貼文！
                  </p>
                </div>
              )}

              {isGenerating && (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                  <div className="w-12 h-12 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin mb-4" />
                  <h3 className="font-semibold text-slate-800 text-sm mb-1">AI 正在深度構思中...</h3>
                  <p className="text-xs text-slate-500">正在結合黃金 Hook 與平台演算法撰寫最適合的貼文與 Hashtag</p>
                </div>
              )}

              {currentPost && !isGenerating && (
                <div className="flex-1 flex flex-col justify-between space-y-4">
                  
                  {/* TAB 1: PHONE MOCKUP PREVIEW */}
                  {previewTab === 'preview' && (
                    <div className="flex-1 bg-slate-900 rounded-2xl p-4 flex flex-col items-center justify-center shadow-inner">
                      <div className="w-full max-w-sm bg-white rounded-xl overflow-hidden shadow-2xl text-slate-900 text-xs">
                        {/* Mock header */}
                        <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-500 to-pink-500 flex items-center justify-center text-white font-bold text-[10px]">
                              AI
                            </div>
                            <div>
                              <p className="font-semibold text-slate-900 text-xs">Your_Brand_Official</p>
                              <p className="text-[10px] text-slate-400">{platformNames[currentPost.platform]}</p>
                            </div>
                          </div>
                          {platformIcons[currentPost.platform]}
                        </div>

                        {/* Mock Visual placeholder */}
                        <div className="bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100 h-48 flex flex-col items-center justify-center p-4 text-center border-b border-slate-100">
                          <Sparkles className="w-8 h-8 text-indigo-500 mb-2 animate-bounce" />
                          <p className="text-xs font-semibold text-indigo-900 line-clamp-2 px-2">
                            {currentPost.hook}
                          </p>
                          <span className="mt-2 text-[10px] bg-white/80 backdrop-blur-xs px-2 py-0.5 rounded text-indigo-700 font-medium">
                            AI 視覺建議圖
                          </span>
                        </div>

                        {/* Mock Content Body */}
                        <div className="p-4 space-y-3 max-h-56 overflow-y-auto">
                          <p className="font-bold text-slate-900 text-xs leading-relaxed">
                            {currentPost.hook}
                          </p>
                          <p className="text-slate-700 whitespace-pre-wrap leading-relaxed text-[11px]">
                            {currentPost.body}
                          </p>
                          <p className="font-semibold text-indigo-600 text-[11px]">
                            {currentPost.cta}
                          </p>
                          <div className="flex flex-wrap gap-1 pt-1">
                            {currentPost.hashtags.map((tag, i) => (
                              <span key={i} className="text-[10px] text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 2: EDITOR */}
                  {previewTab === 'editor' && (
                    <div className="flex-1 space-y-3">
                      <div>
                        <label className="text-[11px] font-bold text-slate-600 uppercase">吸睛 Hook 鉤子</label>
                        <input
                          type="text"
                          value={currentPost.hook}
                          onChange={(e) => setCurrentPost({ ...currentPost, hook: e.target.value })}
                          className="w-full text-xs font-bold text-indigo-900 bg-indigo-50/50 border border-indigo-100 rounded-lg p-2.5 mt-1"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-slate-600 uppercase">內文主體</label>
                        <textarea
                          rows={6}
                          value={currentPost.body}
                          onChange={(e) => setCurrentPost({ ...currentPost, body: e.target.value })}
                          className="w-full text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-lg p-2.5 mt-1 leading-relaxed"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-slate-600 uppercase">行動呼籲 (CTA)</label>
                        <input
                          type="text"
                          value={currentPost.cta}
                          onChange={(e) => setCurrentPost({ ...currentPost, cta: e.target.value })}
                          className="w-full text-xs font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-lg p-2 mt-1"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-slate-600 uppercase">Hashtags 標籤</label>
                        <input
                          type="text"
                          value={currentPost.hashtags.join(' ')}
                          onChange={(e) => setCurrentPost({ ...currentPost, hashtags: e.target.value.split(' ') })}
                          className="w-full text-xs text-indigo-600 bg-slate-50 border border-slate-200 rounded-lg p-2 mt-1"
                        />
                      </div>
                    </div>
                  )}

                  {/* TAB 3: IMAGE PROMPT */}
                  {previewTab === 'image' && (
                    <div className="flex-1 flex flex-col justify-center space-y-4 bg-slate-50 rounded-xl p-6 border border-slate-200">
                      <div className="flex items-center space-x-2 text-indigo-600">
                        <Sparkles className="w-5 h-5" />
                        <h3 className="font-bold text-sm">AI 視覺圖像設計提示詞 (Midjourney / DALL-E)</h3>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed bg-white p-4 rounded-xl border border-slate-200 font-mono">
                        {currentPost.imagePrompt || "No image prompt generated."}
                      </p>
                      <button
                        onClick={() => handleCopy(currentPost.imagePrompt)}
                        className="self-start py-2 px-4 rounded-lg bg-indigo-600 text-white text-xs font-medium hover:bg-indigo-700 transition-all flex items-center space-x-1.5"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>複製提示詞</span>
                      </button>
                    </div>
                  )}

                  {/* Bottom Actions Bar */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      onClick={() => toggleSavePost(currentPost)}
                      className={`flex-1 py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center space-x-1.5 transition-all ${
                        savedPosts.some(p => p.id === currentPost.id)
                          ? 'bg-amber-50 border-amber-300 text-amber-700'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {savedPosts.some(p => p.id === currentPost.id) ? (
                        <>
                          <BookmarkCheck className="w-4 h-4 text-amber-600" />
                          <span>已收藏至庫</span>
                        </>
                      ) : (
                        <>
                          <Bookmark className="w-4 h-4 text-slate-500" />
                          <span>收藏貼文</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => handleCopy(fullPostText)}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center justify-center space-x-1.5 shadow-sm transition-all"
                    >
                      {copied ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>已複製全文！</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>一鍵複製完整貼文</span>
                        </>
                      )}
                    </button>
                  </div>

                </div>
              )}
            </div>

          </div>
        )}

        {/* TAB 2: HOOK GENERATOR */}
        {activeTab === 'hooks' && (
          <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-sm">
            <div className="flex items-center space-x-3 mb-6 pb-4 border-b border-slate-100">
              <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
                <Lightbulb className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-bold text-slate-900 text-lg">黃金 Hook 鉤子產生器</h2>
                <p className="text-xs text-slate-500">前 3 秒決定受眾是否停留！為您的主題產生 5 種不同風格的高點閱開場白。</p>
              </div>
            </div>

            <form onSubmit={handleGenerateHooks} className="space-y-4 mb-8">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                  輸入您的貼文主題或產品
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={hookTopic}
                    onChange={(e) => setHookTopic(e.target.value)}
                    placeholder="例如：線上英文口說課程、台北平價早午餐、時間管理心法..."
                    className="flex-1 rounded-xl border border-slate-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                    required
                  />
                  <button
                    type="submit"
                    disabled={isGeneratingHooks || !hookTopic.trim()}
                    className="py-3 px-6 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-semibold text-sm shadow-md shadow-amber-500/25 transition-all disabled:opacity-50 flex items-center space-x-2"
                  >
                    {isGeneratingHooks ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <Sparkles className="w-4 h-4" />
                    )}
                    <span>生成 Hook</span>
                  </button>
                </div>
              </div>
            </form>

            {isGeneratingHooks && (
              <div className="py-12 flex flex-col items-center justify-center text-center">
                <div className="w-10 h-10 rounded-full border-3 border-amber-500 border-t-transparent animate-spin mb-3" />
                <p className="text-xs text-slate-500">正在生成 5 種高張力吸睛開場白...</p>
              </div>
            )}

            {hookResults.length > 0 && !isGeneratingHooks && (
              <div className="space-y-3">
                <h3 className="font-bold text-slate-800 text-sm mb-3">🔥 5 大黃金 Hook 建議：</h3>
                {hookResults.map((h, i) => (
                  <div key={i} className="bg-slate-50 hover:bg-amber-50/40 border border-slate-200 hover:border-amber-200 rounded-xl p-4 transition-all flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <span className="inline-block text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 px-2 py-0.5 rounded">
                        {h.type}
                      </span>
                      <p className="text-sm font-semibold text-slate-900 leading-relaxed mt-1">
                        {h.hook}
                      </p>
                    </div>
                    <button
                      onClick={() => handleCopy(h.hook)}
                      className="p-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-600 transition-colors shrink-0"
                      title="複製開場白"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: REWRITE & TONE SHIFT */}
        {activeTab === 'rewrite' && (
          <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            
            {/* Input Draft */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
              <div className="flex items-center space-x-2 pb-3 border-b border-slate-100">
                <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
                  <Edit3 className="w-5 h-5" />
                </div>
                <h2 className="font-bold text-slate-900 text-base">輸入原始草稿</h2>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  貼上您隨手寫的文案或筆記
                </label>
                <textarea
                  rows={6}
                  value={rawDraft}
                  onChange={(e) => setRawDraft(e.target.value)}
                  placeholder="今天去開會討論了Q3的行銷專案，大家覺得要推出更多互動式短影音，我覺得蠻有道理的..."
                  className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    轉化為目標語氣
                  </label>
                  <select
                    value={rewriteTone}
                    onChange={(e) => setRewriteTone(e.target.value as ToneType)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    <option value="professional">專業權威</option>
                    <option value="friendly">親切溫暖</option>
                    <option value="humorous">幽默風趣</option>
                    <option value="energetic">活力熱情</option>
                    <option value="sharp">犀利直率</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    針對平台優化
                  </label>
                  <select
                    value={rewritePlatform}
                    onChange={(e) => setRewritePlatform(e.target.value as SocialPlatform)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    <option value="linkedin">LinkedIn (專業職場)</option>
                    <option value="instagram">Instagram (視覺生活)</option>
                    <option value="threads">Threads (輕鬆短句)</option>
                    <option value="facebook">Facebook (社群互動)</option>
                    <option value="twitter">X / Twitter (精鍊快訊)</option>
                  </select>
                </div>
              </div>

              <button
                onClick={handleRewrite}
                disabled={isRewriting || !rawDraft.trim()}
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md shadow-blue-600/20 transition-all disabled:opacity-50 flex items-center justify-center space-x-2"
              >
                {isRewriting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>AI 正在精準潤飾...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4" />
                    <span>一鍵改寫與升級文案</span>
                  </>
                )}
              </button>
            </div>

            {/* Rewritten Output */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm flex flex-col min-h-[400px]">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                <h2 className="font-bold text-slate-900 text-base">改寫後專業文案</h2>
                {rewrittenResult && (
                  <button
                    onClick={() => handleCopy(rewrittenResult)}
                    className="py-1.5 px-3 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-semibold flex items-center space-x-1"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>複製</span>
                  </button>
                )}
              </div>

              {!rewrittenResult && !isRewriting && (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-slate-400">
                  <RefreshCw className="w-8 h-8 stroke-1 mb-2 text-slate-300" />
                  <p className="text-xs">請在左側輸入草稿並點擊改寫，AI 將為您重新包裝為高質感貼文。</p>
                </div>
              )}

              {isRewriting && (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                  <div className="w-8 h-8 rounded-full border-3 border-blue-600 border-t-transparent animate-spin mb-3" />
                  <p className="text-xs text-slate-500">正在重塑文案語氣與排版結構...</p>
                </div>
              )}

              {rewrittenResult && !isRewriting && (
                <div className="flex-1 bg-slate-50 rounded-xl p-4 border border-slate-200 text-xs text-slate-800 whitespace-pre-wrap leading-relaxed overflow-y-auto">
                  {rewrittenResult}
                </div>
              )}
            </div>

          </div>
        )}

        {/* TAB 4: SAVED LIBRARY */}
        {activeTab === 'library' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center justify-between bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600">
                  <Bookmark className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="font-bold text-slate-900 text-lg">我的貼文收藏庫</h2>
                  <p className="text-xs text-slate-500">所有已儲存的 AI 生成貼文，隨時複製與重複利用。</p>
                </div>
              </div>
              <span className="text-xs font-bold bg-purple-100 text-purple-800 px-3 py-1 rounded-full">
                共 {savedPosts.length} 篇貼文
              </span>
            </div>

            {savedPosts.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400 shadow-sm">
                <Bookmark className="w-12 h-12 stroke-1 mx-auto mb-3 text-slate-300" />
                <h3 className="font-semibold text-slate-700 text-sm mb-1">收藏庫目前空空如也</h3>
                <p className="text-xs text-slate-500">在貼文產生器中點擊「收藏貼文」，即可將優質文案永久保存於此。</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {savedPosts.map((post) => (
                  <div key={post.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between space-y-4 hover:border-indigo-300 transition-all">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-full flex items-center space-x-1">
                          {platformIcons[post.platform]}
                          <span className="ml-1">{platformNames[post.platform]}</span>
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(post.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <h3 className="font-bold text-slate-900 text-sm line-clamp-1">
                        {post.topic}
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                        {post.hook} {post.body}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <button
                        onClick={() => deleteSavedPost(post.id)}
                        className="text-xs text-red-500 hover:text-red-700 flex items-center space-x-1 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>刪除</span>
                      </button>

                      <button
                        onClick={() => handleCopy(`${post.hook}\n\n${post.body}\n\n${post.cta}\n\n${post.hashtags.join(' ')}`)}
                        className="py-1.5 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center space-x-1 shadow-xs transition-all"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>複製全文</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 text-center text-xs text-slate-500">
        <p>社群貼文 AI 小幫手 © 2026 • 結合 Google Gemini AI 技術支援</p>
      </footer>
    </div>
  );
}
