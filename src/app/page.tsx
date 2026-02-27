"use client";

import Image from 'next/image';
import { useState } from "react";
import { Download, Play, Heart, MessageCircle, Share2, Zap, Ban, Gem, Link, Copy, FileVideo } from "lucide-react";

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
    <main className="min-h-screen bg-black text-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-sm border-b border-zinc-800">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="text-lg font-semibold flex items-center gap-2">
            <Download className="w-5 h-5 text-zinc-400" />
            <span>TokDownload</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-zinc-500">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#how-to" className="hover:text-white transition-colors">How</a>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="min-h-[60vh] flex items-center justify-center pt-24 pb-16 px-6">
        <div className="max-w-xl mx-auto text-center">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">
            Download TikTok Videos
            <br />
            <span className="text-zinc-400">Without Watermark</span>
          </h1>
          
          <p className="text-zinc-500 mb-8">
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
                className="w-full px-4 py-3 bg-zinc-900 border border-zinc-800 rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-700 transition-colors"
                required
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-white text-black hover:bg-zinc-200 disabled:bg-zinc-800 disabled:text-zinc-500 rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-zinc-500 border-t-transparent rounded-full animate-spin" />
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
            <div className="mt-4 p-3 bg-red-900/20 border border-red-900/30 rounded-lg text-red-400 text-sm">
              {error}
            </div>
          )}
        </div>
      </section>

      {/* Video Preview Section */}
      {videoInfo && (
        <section className="py-12 px-6">
          <div className="max-w-lg mx-auto">
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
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
                  <div className="font-medium">{videoInfo.author}</div>
                </div>
                
                {/* Title */}
                <p className="text-zinc-400 text-sm mb-4 line-clamp-2">
                  {videoInfo.title}
                </p>
                
                {/* Stats */}
                <div className="flex gap-4 mb-5 text-sm text-zinc-500">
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
                    className="w-full py-3 bg-white text-black hover:bg-zinc-200 rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Download Without Watermark
                  </button>
                  <button 
                    onClick={() => downloadVideo(false)}
                    className="w-full py-2.5 bg-zinc-800 hover:bg-zinc-700 rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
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
            <div className="p-6 rounded-xl bg-zinc-900/50 border border-zinc-800">
              <Ban className="w-6 h-6 text-zinc-400 mb-3" />
              <h3 className="font-medium mb-1">No Watermark</h3>
              <p className="text-sm text-zinc-500">
                Download clean videos without watermark
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-6 rounded-xl bg-zinc-900/50 border border-zinc-800">
              <Zap className="w-6 h-6 text-zinc-400 mb-3" />
              <h3 className="font-medium mb-1">Fast Download</h3>
              <p className="text-sm text-zinc-500">
                Get your videos in seconds
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-6 rounded-xl bg-zinc-900/50 border border-zinc-800">
              <Gem className="w-6 h-6 text-zinc-400 mb-3" />
              <h3 className="font-medium mb-1">100% Free</h3>
              <p className="text-sm text-zinc-500">
                No fees, no subscriptions
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How to Use */}
      <section id="how-to" className="py-20 px-6 bg-zinc-900/30">
        <div className="max-w-lg mx-auto">
          <h2 className="text-xl font-semibold mb-8 text-center">How to Download</h2>

          <div className="space-y-3">
            <div className="flex items-center gap-4 p-4 rounded-xl bg-zinc-900/50 border border-zinc-800">
              <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-sm font-medium shrink-0">1</div>
              <div className="flex items-center gap-3 text-zinc-400">
                <Copy className="w-4 h-4" />
                <span className="text-sm">Copy TikTok link</span>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 rounded-xl bg-zinc-900/50 border border-zinc-800">
              <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-sm font-medium shrink-0">2</div>
              <div className="flex items-center gap-3 text-zinc-400">
                <Link className="w-4 h-4" />
                <span className="text-sm">Paste link in input</span>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 rounded-xl bg-zinc-900/50 border border-zinc-800">
              <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-sm font-medium shrink-0">3</div>
              <div className="flex items-center gap-3 text-zinc-400">
                <FileVideo className="w-4 h-4" />
                <span className="text-sm">Download video</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-zinc-800">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-zinc-600">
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
