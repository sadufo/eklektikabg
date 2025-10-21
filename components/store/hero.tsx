import { sql } from "@/lib/db"

interface HeroSettings {
  mediaType: "image" | "video"
  mediaUrl: string
}

function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const urlObj = new URL(url)

    // Handle youtube.com/watch?v=VIDEO_ID
    if (urlObj.hostname.includes("youtube.com") && urlObj.searchParams.has("v")) {
      const videoId = urlObj.searchParams.get("v")
      return `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=0&showinfo=0&rel=0`
    }

    // Handle youtu.be/VIDEO_ID
    if (urlObj.hostname === "youtu.be") {
      const videoId = urlObj.pathname.slice(1)
      return `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=0&showinfo=0&rel=0`
    }

    // Handle youtube.com/embed/VIDEO_ID (already embed URL)
    if (urlObj.hostname.includes("youtube.com") && urlObj.pathname.includes("/embed/")) {
      return url
    }

    return null
  } catch {
    return null
  }
}

async function getHeroSettings(): Promise<HeroSettings> {
  try {
    const result = await sql`
      SELECT media_type, media_url 
      FROM hero_settings 
      ORDER BY updated_at DESC 
      LIMIT 1
    `

    if (result.length === 0) {
      return {
        mediaType: "image",
        mediaUrl: "/modern-furniture-showroom.png",
      }
    }

    return {
      mediaType: result[0].media_type as "image" | "video",
      mediaUrl: result[0].media_url,
    }
  } catch (error) {
    console.error("[v0] Failed to fetch hero settings:", error)
    return {
      mediaType: "image",
      mediaUrl: "/modern-furniture-showroom.png",
    }
  }
}

export async function Hero() {
  const settings = await getHeroSettings()
  const youtubeEmbedUrl = settings.mediaType === "video" ? getYouTubeEmbedUrl(settings.mediaUrl) : null

  return (
    <section className="relative h-screen w-full overflow-hidden">
      {settings.mediaType === "video" ? (
        youtubeEmbedUrl ? (
          <iframe
            src={youtubeEmbedUrl}
            allow="autoplay; encrypted-media"
            allowFullScreen
            className="absolute inset-0 w-full h-full pointer-events-none"
            style={{ border: "none", width: "100vw", height: "100vh", objectFit: "cover" }}
          />
        ) : (
          <video
            src={settings.mediaUrl}
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 w-full h-full object-cover"
          />
        )
      ) : (
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('${settings.mediaUrl}')` }}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/30" />
    </section>
  )
}
