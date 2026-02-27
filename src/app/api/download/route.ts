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
    // Using TikWM API - Free TikTok downloader API
    const apiUrl = `https://www.tikwm.com/api/?url=${encodeURIComponent(url)}&hd=1`;
    
    const response = await fetch(apiUrl, {
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch video");
    }

    const data = await response.json();
    
    if (data.code !== 0) {
      // If API returns error, try alternative
      return NextResponse.json(
        { error: data.msg || "Could not fetch video" },
        { status: 400 }
      );
    }

    const videoData = data.data;
    
    return NextResponse.json({
      title: videoData.title || "TikTok Video",
      author: videoData.author?.nickname || "Unknown",
      authorAvatar: videoData.author?.avatar || "https://picsum.photos/200",
      videoUrl: videoData.play,
      videoUrlNoWatermark: videoData.hdplay || videoData.play,
      coverImage: videoData.cover || videoData.origin_cover,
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
