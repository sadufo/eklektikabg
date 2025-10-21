import { NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { sql } from "@/lib/db"

export async function GET() {
  try {
    const result = await sql`
      SELECT media_type, media_url 
      FROM hero_settings 
      ORDER BY updated_at DESC 
      LIMIT 1
    `

    if (result.length === 0) {
      return NextResponse.json({
        mediaType: "image",
        mediaUrl: "/modern-furniture-showroom.png",
      })
    }

    return NextResponse.json({
      mediaType: result[0].media_type,
      mediaUrl: result[0].media_url,
    })
  } catch (error) {
    console.error("[v0] Error fetching hero settings:", error)
    return NextResponse.json(
      {
        mediaType: "image",
        mediaUrl: "/modern-furniture-showroom.png",
      },
      { status: 200 },
    )
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { mediaType, mediaUrl } = await request.json()

    if (!mediaType || !mediaUrl) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Delete old settings and insert new one
    await sql`DELETE FROM hero_settings`
    await sql`
      INSERT INTO hero_settings (media_type, media_url, updated_at)
      VALUES (${mediaType}, ${mediaUrl}, NOW())
    `

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Error saving hero settings:", error)
    return NextResponse.json({ error: "Failed to save settings" }, { status: 500 })
  }
}
