"use client";

import { useState } from "react";

interface VideoInfo {
  title: string;
  author: string;
  authorAvatar: string;
  videoUrl: string;
  coverImage: string;
  likes: string;
  comments: string;
  shares: string;
}

export default function Home() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [videoInfo, setVideoInfo] = useState<VideoInfo | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setError("");
    setVideoInfo(null);

    try {
      const response = await fetch(`/api/download?url=${encodeURIComponent(url)}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch video");
      }

      setVideoInfo(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const downloadVideo = (noWatermark: boolean = false) => {
    if (!videoInfo) return;
    
    const videoUrl = noWatermark 
      ? videoInfo.videoUrl 
      : videoInfo.videoUrl;
    
    window.open(videoUrl, "_blank");
  };

  return (
    <main className="min-h-screen bg-neutral-950 text-white selection:bg-rose-500 selection:text-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-neutral-950/50 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="text-xl font-bold tracking-tight flex items-center gap-2">
            <span className="text-rose-400">⬇</span>
            <span>TokDownload</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-neutral-400">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#how-to" className="hover:text-white transition-colors">How to Use</a>
            <span className="px-3 py-1 bg-rose-500/20 text-rose-400 rounded-full text-xs">
              Free • No Watermark
            </span>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-[70vh] flex items-center justify-center overflow-hidden pt-20">
        {/* Animated background */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-rose-900/40 via-neutral-950 to-neutral-950" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%23ffffff%22%20fill-opacity%3D%220.02%22%3E%3Cpath%20d%3D%22M36%2034v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6%2034v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6%204V0H4v4H0v2h4v4h2V6h4V4H6z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E')] opacity-50" />
        
        {/* Floating orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-rose-600/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-cyan-600/15 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />

        <div className="relative z-10 max-w-3xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-300 text-sm mb-8">
            <span>🎵</span>
            No Watermark
            <span>•</span>
            <span>Fast Download</span>
          </div>
          
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            Download TikTok Videos
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 via-pink-400 to-cyan-400">
              Without Watermark
            </span>
          </h1>
          
          <p className="text-lg text-neutral-400 mb-10">
            Paste your TikTok link below and download videos instantly. 
            Free, fast, and no watermark!
          </p>
          
          {/* URL Input Form */}
          <form onSubmit={handleSubmit} className="w-full max-w-xl mx-auto">
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Paste TikTok URL here..."
                className="flex-1 px-6 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-neutral-500 focus:outline-none focus:border-rose-500/50 focus:ring-2 focus:ring-rose-500/20 transition-all"
                required
              />
              <button
                type="submit"
                disabled={loading}
                className="px-8 py-4 bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 disabled:from-neutral-600 disabled:to-neutral-600 rounded-2xl font-bold transition-all transform hover:scale-105 shadow-lg shadow-rose-600/25 disabled:cursor-not-allowed disabled:transform-none"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Processing...
                  </span>
                ) : (
                  "Download"
                )}
              </button>
            </div>
          </form>

          {/* Error Message */}
          {error && (
            <div className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
              {error}
            </div>
          )}
        </div>
      </section>

      {/* Video Preview Section */}
      {videoInfo && (
        <section className="py-16 px-6 relative">
          <div className="max-w-4xl mx-auto">
            <div className="bg-white/5 border border-white/10 rounded-3xl overflow-hidden">
              <div className="grid md:grid-cols-2 gap-0">
                {/* Video Preview */}
                <div className="aspect-[9/16] md:aspect-auto bg-black relative">
                  <img 
                    src={videoInfo.coverImage} 
                    alt={videoInfo.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                      <svg className="w-8 h-8 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M8 5v14l11-7z"/>
                      </svg>
                    </div>
                  </div>
                </div>
                
                {/* Video Info */}
                <div className="p-6 md:p-8 flex flex-col">
                  {/* Author */}
                  <div className="flex items-center gap-3 mb-4">
                    <img 
                      src={videoInfo.authorAvatar} 
                      alt={videoInfo.author}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                    <div>
                      <div className="font-semibold">{videoInfo.author}</div>
                      <div className="text-sm text-neutral-400">@tiktok_user</div>
                    </div>
                  </div>
                  
                  {/* Title */}
                  <p className="text-neutral-300 mb-6 line-clamp-4">
                    {videoInfo.title}
                  </p>
                  
                  {/* Stats */}
                  <div className="flex gap-6 mb-8 text-sm text-neutral-400">
                    <div className="flex items-center gap-1">
                      <span>❤️</span>
                      <span>{videoInfo.likes}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span>💬</span>
                      <span>{videoInfo.comments}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span>🔗</span>
                      <span>{videoInfo.shares}</span>
                    </div>
                  </div>
                  
                  {/* Download Buttons */}
                  <div className="mt-auto space-y-3">
                    <button 
                      onClick={() => downloadVideo(true)}
                      className="w-full py-4 bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 rounded-xl font-bold transition-all transform hover:scale-[1.02] shadow-lg shadow-rose-600/25"
                    >
                      ⬇ Download Without Watermark
                    </button>
                    <button 
                      onClick={() => downloadVideo(false)}
                      className="w-full py-3 bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl font-semibold transition-all"
                    >
                      ⬇ Download With Watermark
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Features Section */}
      <section id="features" className="py-24 px-6 relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Why choose <span className="text-rose-400">TokDownload?</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <div className="group p-8 rounded-2xl bg-white/5 border border-white/10 hover:border-rose-500/50 transition-all hover:bg-white/10">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-rose-600 to-pink-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <span className="text-2xl">🚫</span>
              </div>
              <h3 className="text-xl font-semibold mb-3">No Watermark</h3>
              <p className="text-neutral-400">
                Download clean videos without the TikTok watermark. Perfect for reposting elsewhere.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="group p-8 rounded-2xl bg-white/5 border border-white/10 hover:border-rose-500/50 transition-all hover:bg-white/10">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-600 to-blue-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <span className="text-2xl">⚡</span>
              </div>
              <h3 className="text-xl font-semibold mb-3">Lightning Fast</h3>
              <p className="text-neutral-400">
                Get your videos in seconds. Our optimized servers ensure quick downloads every time.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="group p-8 rounded-2xl bg-white/5 border border-white/10 hover:border-rose-500/50 transition-all hover:bg-white/10">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <span className="text-2xl">🎯</span>
              </div>
              <h3 className="text-xl font-semibold mb-3">100% Free</h3>
              <p className="text-neutral-400">
                No subscriptions, no hidden fees. Completely free to use for everyone.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How to Use */}
      <section id="how-to" className="py-24 px-6 relative bg-white/[0.02]">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              How to <span className="text-rose-400">download?</span>
            </h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-start gap-4 p-6 rounded-2xl bg-white/5 border border-white/10">
              <div className="w-10 h-10 rounded-full bg-rose-600 flex items-center justify-center font-bold shrink-0">1</div>
              <div>
                <h3 className="font-semibold mb-1">Copy TikTok Link</h3>
                <p className="text-neutral-400 text-sm">Open TikTok, tap Share, then Copy Link</p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-6 rounded-2xl bg-white/5 border border-white/10">
              <div className="w-10 h-10 rounded-full bg-rose-600 flex items-center justify-center font-bold shrink-0">2</div>
              <div>
                <h3 className="font-semibold mb-1">Paste the Link</h3>
                <p className="text-neutral-400 text-sm">Paste the link in the input box above</p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-6 rounded-2xl bg-white/5 border border-white/10">
              <div className="w-10 h-10 rounded-full bg-rose-600 flex items-center justify-center font-bold shrink-0">3</div>
              <div>
                <h3 className="font-semibold mb-1">Download Video</h3>
                <p className="text-neutral-400 text-sm">Click download and save your video</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-white/10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-xl font-bold tracking-tight flex items-center gap-2">
            <span className="text-rose-400">⬇</span>
            <span>TokDownload</span>
          </div>
          <div className="flex items-center gap-6 text-neutral-500 text-sm">
            <span>Not affiliated with TikTok</span>
          </div>
          <div className="text-neutral-500 text-sm">
            © 2026 TokDownload. All rights reserved.
          </div>
        </div>
      </footer>
    </main>
  );
}
