"use client";

import Image from 'next/image';
import { useState, useEffect } from "react";
import { Download, Play, Heart, MessageCircle, Share2, Zap, Ban, Gem, Link, Copy, FileVideo, Sun, Moon, X, Smartphone } from "lucide-react";

type Theme = 'dark' | 'light';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface VideoInfo {
  title: string;
  author: string;
  authorAvatar: string;
  videoUrl: string;
  videoUrlNoWatermark: string;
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
  const [theme, setTheme] = useState<Theme>('dark');
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showInstallBanner, setShowInstallBanner] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  // Initialize theme from localStorage or system preference
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as Theme | null;
    if (savedTheme) {
      setTheme(savedTheme);
    } else if (window.matchMedia('(prefers-color-scheme: light)').matches) {
      setTheme('light');
    }
  }, []);

  // Apply theme class to document
  useEffect(() => {
    document.documentElement.classList.remove('dark', 'light');
    document.documentElement.classList.add(theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Handle PWA install prompt
  useEffect(() => {
    // Check if already installed
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
    if (isStandalone) {
      setIsInstalled(true);
      return;
    }

    // Listen for beforeinstallprompt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      // Check if user previously dismissed the banner
      const dismissed = localStorage.getItem('pwa-install-dismissed');
      if (!dismissed) {
        setShowInstallBanner(true);
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const handleInstallPWA = async () => {
    if (!deferredPrompt) return;
    
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      setIsInstalled(true);
    }
    
    setDeferredPrompt(null);
    setShowInstallBanner(false);
  };

  const dismissInstallBanner = () => {
    setShowInstallBanner(false);
    localStorage.setItem('pwa-install-dismissed', 'true');
  };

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

  const downloadVideo = async (noWatermark: boolean = false) => {
    if (!videoInfo) return;
    
    const videoUrl = noWatermark 
      ? videoInfo.videoUrlNoWatermark 
      : videoInfo.videoUrl;
    
    if (!videoUrl) {
      setError("Video URL not available");
      return;
    }
    
    try {
      setLoading(true);
      
      // Fetch the video as a blob for direct download
      const response = await fetch(videoUrl);
      if (!response.ok) {
        throw new Error("Failed to fetch video");
      }
      
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      
      // Create temporary anchor element to trigger download
      const anchor = document.createElement('a');
      anchor.href = blobUrl;
      anchor.download = `tiktok_video_${Date.now()}.mp4`;
      anchor.style.display = 'none';
      document.body.appendChild(anchor);
      anchor.click();
      
      // Clean up
      setTimeout(() => {
        document.body.removeChild(anchor);
        window.URL.revokeObjectURL(blobUrl);
      }, 100);
      
    } catch (err) {
      // Fallback: open in new tab if download fails
      window.open(videoUrl, '_blank');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={`min-h-screen transition-colors duration-300 ${
      theme === 'dark' 
        ? 'bg-black text-white' 
        : 'bg-gray-50 text-gray-900'
    }`}>
      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-40 backdrop-blur-sm border-b transition-colors duration-300 ${
        theme === 'dark' 
          ? 'bg-black/80 border-zinc-800' 
          : 'bg-white/80 border-gray-200'
      }`}>
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className={`text-lg font-semibold flex items-center gap-2 ${
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          }`}>
            <Download className={`w-5 h-5 ${theme === 'dark' ? 'text-zinc-400' : 'text-gray-500'}`} />
            <span>TokDownload</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#features" className={`text-sm transition-colors hover:opacity-100 ${
              theme === 'dark' ? 'text-zinc-500 hover:text-white' : 'text-gray-500 hover:text-gray-900'
            }`}>Features</a>
            <a href="#how-to" className={`text-sm transition-colors hover:opacity-100 ${
              theme === 'dark' ? 'text-zinc-500 hover:text-white' : 'text-gray-500 hover:text-gray-900'
            }`}>How</a>
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-lg transition-colors ${
                theme === 'dark' 
                  ? 'hover:bg-zinc-800 text-zinc-400 hover:text-white' 
                  : 'hover:bg-gray-200 text-gray-500 hover:text-gray-900'
              }`}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </nav>

      {/* PWA Install Banner */}
      {showInstallBanner && !isInstalled && (
        <div className={`fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:max-w-sm z-50 p-4 rounded-xl border shadow-lg transition-colors ${
          theme === 'dark'
            ? 'bg-zinc-900 border-zinc-800'
            : 'bg-white border-gray-200'
        }`}>
          <div className="flex items-start gap-3">
            <div className={`p-2 rounded-lg ${
              theme === 'dark' ? 'bg-zinc-800' : 'bg-gray-100'
            }`}>
              <Smartphone className={`w-5 h-5 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`} />
            </div>
            <div className="flex-1">
              <h3 className={`font-medium text-sm mb-1 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                Install TokDownload App
              </h3>
              <p className={`text-xs mb-3 ${
                theme === 'dark' ? 'text-zinc-400' : 'text-gray-500'
              }`}>
                Add to home screen for quick access and offline support
              </p>
              <div className="flex gap-2">
                <button
                  onClick={handleInstallPWA}
                  className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                    theme === 'dark'
                      ? 'bg-white text-black hover:bg-zinc-200'
                      : 'bg-gray-900 text-white hover:bg-gray-800'
                  }`}
                >
                  Install
                </button>
                <button
                  onClick={dismissInstallBanner}
                  className={`p-2 rounded-lg transition-colors ${
                    theme === 'dark'
                      ? 'hover:bg-zinc-800 text-zinc-400'
                      : 'hover:bg-gray-100 text-gray-500'
                  }`}
                  aria-label="Dismiss"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="min-h-[60vh] flex items-center justify-center pt-24 pb-16 px-6">
        <div className="max-w-xl mx-auto text-center">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">
            Download TikTok Videos
            <br />
            <span className={theme === 'dark' ? 'text-zinc-400' : 'text-gray-500'}>
              Without Watermark
            </span>
          </h1>
          
          <p className={`mb-8 ${
            theme === 'dark' ? 'text-zinc-500' : 'text-gray-500'
          }`}>
            Paste your TikTok link below to download videos instantly
          </p>
          
          {/* URL Input Form */}
          <form onSubmit={handleSubmit} className="w-full">
            <div className="flex flex-col gap-3">
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Paste TikTok URL here..."
                className={`w-full px-4 py-3 rounded-xl transition-colors focus:outline-none ${
                  theme === 'dark'
                    ? 'bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-600 focus:border-zinc-700'
                    : 'bg-white border border-gray-300 text-gray-900 placeholder-gray-400 focus:border-gray-400'
                }`}
                required
              />
              <button
                type="submit"
                disabled={loading}
                className={`w-full py-3 rounded-xl font-medium transition-colors flex items-center justify-center gap-2 ${
                  theme === 'dark'
                    ? 'bg-white text-black hover:bg-zinc-200 disabled:bg-zinc-800 disabled:text-zinc-500'
                    : 'bg-gray-900 text-white hover:bg-gray-800 disabled:bg-gray-300 disabled:text-gray-500'
                }`}
              >
                {loading ? (
                  <>
                    <div className={`w-4 h-4 border-2 rounded-full animate-spin ${
                      theme === 'dark' ? 'border-zinc-500 border-t-transparent' : 'border-gray-500 border-t-transparent'
                    }`} />
                    Processing...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    Download
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Error Message */}
          {error && (
            <div className={`mt-4 p-3 rounded-lg text-sm ${
              theme === 'dark'
                ? 'bg-red-900/20 border-red-900/30 text-red-400'
                : 'bg-red-50 border-red-200 text-red-600'
            }`}>
              {error}
            </div>
          )}
        </div>
      </section>

      {/* Video Preview Section */}
      {videoInfo && (
        <section className="py-12 px-6">
          <div className="max-w-lg mx-auto">
            <div className={`rounded-2xl overflow-hidden transition-colors ${
              theme === 'dark'
                ? 'bg-zinc-900 border border-zinc-800'
                : 'bg-white border border-gray-200 shadow-lg'
            }`}>
              {/* Video Preview */}
              <div className="aspect-[9/16] bg-black relative">
                <Image 
                  src={videoInfo.coverImage} 
                  alt={videoInfo.title}
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-14 h-14 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center">
                    <Play className="w-6 h-6 text-white ml-1" fill="currentColor" />
                  </div>
                </div>
              </div>
              
              {/* Video Info */}
              <div className="p-5">
                {/* Author */}
                <div className="flex items-center gap-3 mb-3">
                  <div className="relative w-10 h-10 rounded-full overflow-hidden">
                    <Image 
                      src={videoInfo.authorAvatar} 
                      alt={videoInfo.author}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className={`font-medium ${
                    theme === 'dark' ? 'text-white' : 'text-gray-900'
                  }`}>{videoInfo.author}</div>
                </div>
                
                {/* Title */}
                <p className={`text-sm mb-4 line-clamp-2 ${
                  theme === 'dark' ? 'text-zinc-400' : 'text-gray-500'
                }`}>
                  {videoInfo.title}
                </p>
                
                {/* Stats */}
                <div className={`flex gap-4 mb-5 text-sm ${
                  theme === 'dark' ? 'text-zinc-500' : 'text-gray-500'
                }`}>
                  <div className="flex items-center gap-1">
                    <Heart className="w-4 h-4" />
                    <span>{videoInfo.likes}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MessageCircle className="w-4 h-4" />
                    <span>{videoInfo.comments}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Share2 className="w-4 h-4" />
                    <span>{videoInfo.shares}</span>
                  </div>
                </div>
                
                {/* Download Buttons */}
                <div className="space-y-2">
                  <button 
                    onClick={() => downloadVideo(true)}
                    className={`w-full py-3 rounded-xl font-medium transition-colors flex items-center justify-center gap-2 ${
                      theme === 'dark'
                        ? 'bg-white text-black hover:bg-zinc-200'
                        : 'bg-gray-900 text-white hover:bg-gray-800'
                    }`}
                  >
                    <Download className="w-4 h-4" />
                    Download Without Watermark
                  </button>
                  <button 
                    onClick={() => downloadVideo(false)}
                    className={`w-full py-2.5 rounded-xl font-medium transition-colors flex items-center justify-center gap-2 ${
                      theme === 'dark'
                        ? 'bg-zinc-800 hover:bg-zinc-700 text-white'
                        : 'bg-gray-200 hover:bg-gray-300 text-gray-900'
                    }`}
                  >
                    <Download className="w-4 h-4" />
                    Download With Watermark
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Features Section */}
      <section id="features" className="py-20 px-6">
        <div className="max-w-3xl mx-auto">
          <div className="grid md:grid-cols-3 gap-4">
            {/* Feature 1 */}
            <div className={`p-6 rounded-xl border transition-colors ${
              theme === 'dark'
                ? 'bg-zinc-900/50 border-zinc-800'
                : 'bg-gray-100 border-gray-200'
            }`}>
              <Ban className={`w-6 h-6 mb-3 ${
                theme === 'dark' ? 'text-zinc-400' : 'text-gray-500'
              }`} />
              <h3 className={`font-medium mb-1 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>No Watermark</h3>
              <p className={`text-sm ${
                theme === 'dark' ? 'text-zinc-500' : 'text-gray-500'
              }`}>
                Download clean videos without watermark
              </p>
            </div>

            {/* Feature 2 */}
            <div className={`p-6 rounded-xl border transition-colors ${
              theme === 'dark'
                ? 'bg-zinc-900/50 border-zinc-800'
                : 'bg-gray-100 border-gray-200'
            }`}>
              <Zap className={`w-6 h-6 mb-3 ${
                theme === 'dark' ? 'text-zinc-400' : 'text-gray-500'
              }`} />
              <h3 className={`font-medium mb-1 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>Fast Download</h3>
              <p className={`text-sm ${
                theme === 'dark' ? 'text-zinc-500' : 'text-gray-500'
              }`}>
                Get your videos in seconds
              </p>
            </div>

            {/* Feature 3 */}
            <div className={`p-6 rounded-xl border transition-colors ${
              theme === 'dark'
                ? 'bg-zinc-900/50 border-zinc-800'
                : 'bg-gray-100 border-gray-200'
            }`}>
              <Gem className={`w-6 h-6 mb-3 ${
                theme === 'dark' ? 'text-zinc-400' : 'text-gray-500'
              }`} />
              <h3 className={`font-medium mb-1 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>100% Free</h3>
              <p className={`text-sm ${
                theme === 'dark' ? 'text-zinc-500' : 'text-gray-500'
              }`}>
                No fees, no subscriptions
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How to Use */}
      <section id="how-to" className={`py-20 px-6 transition-colors duration-300 ${
        theme === 'dark' ? 'bg-zinc-900/30' : 'bg-gray-100'
      }`}>
        <div className="max-w-lg mx-auto">
          <h2 className={`text-xl font-semibold mb-8 text-center ${
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          }`}>How to Download</h2>

          <div className="space-y-3">
            <div className={`flex items-center gap-4 p-4 rounded-xl border transition-colors ${
              theme === 'dark'
                ? 'bg-zinc-900/50 border-zinc-800'
                : 'bg-white border-gray-200'
            }`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium shrink-0 ${
                theme === 'dark' ? 'bg-zinc-800 text-white' : 'bg-gray-200 text-gray-900'
              }`}>1</div>
              <div className={`flex items-center gap-3 ${
                theme === 'dark' ? 'text-zinc-400' : 'text-gray-500'
              }`}>
                <Copy className="w-4 h-4" />
                <span className="text-sm">Copy TikTok link</span>
              </div>
            </div>

            <div className={`flex items-center gap-4 p-4 rounded-xl border transition-colors ${
              theme === 'dark'
                ? 'bg-zinc-900/50 border-zinc-800'
                : 'bg-white border-gray-200'
            }`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium shrink-0 ${
                theme === 'dark' ? 'bg-zinc-800 text-white' : 'bg-gray-200 text-gray-900'
              }`}>2</div>
              <div className={`flex items-center gap-3 ${
                theme === 'dark' ? 'text-zinc-400' : 'text-gray-500'
              }`}>
                <Link className="w-4 h-4" />
                <span className="text-sm">Paste link in input</span>
              </div>
            </div>

            <div className={`flex items-center gap-4 p-4 rounded-xl border transition-colors ${
              theme === 'dark'
                ? 'bg-zinc-900/50 border-zinc-800'
                : 'bg-white border-gray-200'
            }`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium shrink-0 ${
                theme === 'dark' ? 'bg-zinc-800 text-white' : 'bg-gray-200 text-gray-900'
              }`}>3</div>
              <div className={`flex items-center gap-3 ${
                theme === 'dark' ? 'text-zinc-400' : 'text-gray-500'
              }`}>
                <FileVideo className="w-4 h-4" />
                <span className="text-sm">Download video</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={`py-8 px-6 border-t transition-colors duration-300 ${
        theme === 'dark' 
          ? 'border-zinc-800' 
          : 'border-gray-200'
      }`}>
        <div className={`max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-sm ${
          theme === 'dark' ? 'text-zinc-600' : 'text-gray-500'
        }`}>
          <div className="flex items-center gap-2">
            <Download className="w-4 h-4" />
            <span>TokDownload</span>
          </div>
          <div>Not affiliated with TikTok</div>
          <div>© 2026 TokDownload</div>
        </div>
      </footer>
    </main>
  );
}
