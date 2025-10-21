import { NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { logAction } from "@/lib/logger"
import { getServerSession } from "@/lib/auth"

export async function POST(request: Request) {
  try {
    console.log("[v0] POST /api/interactive-room/hotspots called")

    const session = await getServerSession()
    console.log("[v0] Session:", session ? "authenticated" : "not authenticated")

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    console.log("[v0] Request body:", body)

    const { roomId, productId, xPosition, yPosition } = body

    if (!roomId || !productId || xPosition === undefined || yPosition === undefined) {
      console.log("[v0] Missing required fields:", { roomId, productId, xPosition, yPosition })
      return NextResponse.json({ error: "All fields are required" }, { status: 400 })
    }

    // Validate position values
    if (xPosition < 0 || xPosition > 100 || yPosition < 0 || yPosition > 100) {
      console.log("[v0] Invalid position values:", { xPosition, yPosition })
      return NextResponse.json({ error: "Position values must be between 0 and 100" }, { status: 400 })
    }

    // Generate unique ID for hotspot
    const hotspotId = `hotspot-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    console.log("[v0] Generated hotspot ID:", hotspotId)

    const result = await sql`
      INSERT INTO room_hotspots (id, room_id, product_id, x_position, y_position)
      VALUES (${hotspotId}, ${roomId}, ${productId}, ${xPosition}, ${yPosition})
      RETURNING id, room_id as "roomId", product_id as "productId", x_position as "xPosition", y_position as "yPosition", created_at as "createdAt"
    `

    const hotspot = result[0]
    console.log("[v0] Hotspot created:", hotspot)

    await logAction({
      adminId: session.adminId, // Fixed session.id to session.adminId
      action: "CREATE",
      entityType: "HOTSPOT",
      entityId: hotspot.id,
      details: `Added hotspot to interactive room`,
    })

    return NextResponse.json({ hotspot }, { status: 201 })
  } catch (error) {
    console.error("[v0] Create hotspot error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
