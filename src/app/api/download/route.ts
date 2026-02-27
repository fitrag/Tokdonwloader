import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const url = searchParams.get("url");

  if (!url) {
    return NextResponse.json(
      { error: "URL is required" },
      { status: 400 }
    );
  }

  try {
    // Using TikWM API - reliable free TikTok downloader
    const apiUrl = `https://www.tikwm.com/api/?url=${encodeURIComponent(url)}&hd=1`;
    
    const response = await fetch(apiUrl, {
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch video");
    }

    const data = await response.json();
    
    if (data.code !== 0) {
      return NextResponse.json(
        { error: data.msg || "Could not fetch video. Make sure the URL is valid." },
        { status: 400 }
      );
    }

    const videoData = data.data;
    
    // TikWM provides play (with watermark) and hdplay (no watermark HD)
    // Sometimes hdplay is not available, we fall back to play
    const noWatermarkUrl = videoData.hdplay || videoData.play;
    const withWatermarkUrl = videoData.play;
    
    return NextResponse.json({
      title: videoData.title || "TikTok Video",
      author: videoData.author?.nickname || "Unknown",
      authorAvatar: videoData.author?.avatar || "https://picsum.photos/200",
      videoUrl: withWatermarkUrl,
      videoUrlNoWatermark: noWatermarkUrl,
      coverImage: videoData.cover || videoData.origin_cover || "",
      likes: formatNumber(videoData.digg_count || 0),
      comments: formatNumber(videoData.comment_count || 0),
      shares: formatNumber(videoData.share_count || 0),
    });
  } catch (error) {
    console.error("Download error:", error);
    
    return NextResponse.json(
      { error: "Failed to download video. Please check the URL and try again." },
      { status: 500 }
    );
  }
}

function formatNumber(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + "M";
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + "K";
  }
  return num.toString();
}
