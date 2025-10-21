import { NextResponse } from "next/server"
import { sql } from "@/lib/db"
import type { InteractiveRoom } from "@/lib/types"
import { logAction } from "@/lib/logger"
import { getServerSession } from "@/lib/auth"

export async function GET() {
  try {
    const rooms = await sql<InteractiveRoom[]>`
      SELECT 
        id,
        name,
        name_en as "nameEn",
        image_url as "imageUrl",
        is_active as "isActive",
        created_at as "createdAt",
        updated_at as "updatedAt"
      FROM interactive_rooms 
      WHERE is_active = true
      ORDER BY created_at DESC
    `

    if (rooms.length === 0) {
      return NextResponse.json({ rooms: [], hotspots: {} })
    }

    // Get hotspots for all rooms
    const roomIds = rooms.map((r) => r.id)
    const allHotspots = await sql`
      SELECT 
        h.id,
        h.room_id as "roomId",
        h.product_id as "productId",
        h.x_position as "xPosition",
        h.y_position as "yPosition",
        h.created_at as "createdAt",
        p.name as product_name,
        p.name_en as product_name_en,
        p.price as product_price,
        p.image_url as product_image_url
      FROM room_hotspots h
      LEFT JOIN products p ON h.product_id = p.id
      WHERE h.room_id = ANY(${roomIds})
      ORDER BY h.created_at ASC
    `

    // Group hotspots by room_id
    const hotspotsByRoom: Record<string, any[]> = {}
    for (const h of allHotspots) {
      if (!hotspotsByRoom[h.roomId]) {
        hotspotsByRoom[h.roomId] = []
      }
      hotspotsByRoom[h.roomId].push({
        id: h.id,
        roomId: h.roomId,
        productId: h.productId,
        xPosition: Number.parseFloat(h.xPosition),
        yPosition: Number.parseFloat(h.yPosition),
        createdAt: h.createdAt,
        product: {
          id: h.productId,
          name: h.product_name,
          nameEn: h.product_name_en,
          price: Number.parseFloat(h.product_price),
          imageUrl: h.product_image_url,
        },
      })
    }

    return NextResponse.json({ rooms, hotspots: hotspotsByRoom })
  } catch (error) {
    console.error("[v0] Get interactive rooms error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { imageUrl } = body

    if (!imageUrl) {
      return NextResponse.json({ error: "Image URL is required" }, { status: 400 })
    }

    const roomId = `room-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`

    const result = await sql`
      INSERT INTO interactive_rooms (id, name, name_en, image_url, is_active, created_at, updated_at)
      VALUES (${roomId}, 'Interactive Room', 'Interactive Room', ${imageUrl}, true, NOW(), NOW())
      RETURNING id, name, name_en as "nameEn", image_url as "imageUrl", is_active as "isActive", created_at as "createdAt", updated_at as "updatedAt"
    `

    const room = result[0]

    await logAction({
      adminId: session.adminId,
      action: "CREATE",
      entityType: "ROOM",
      entityId: room.id,
      details: `Created interactive room`,
    })

    return NextResponse.json({ room }, { status: 201 })
  } catch (error) {
    console.error("[v0] Create interactive room error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getServerSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { id, imageUrl, isActive } = body

    if (!imageUrl) {
      return NextResponse.json({ error: "Image URL is required" }, { status: 400 })
    }

    const result = await sql`
      UPDATE interactive_rooms
      SET 
        image_url = ${imageUrl},
        is_active = ${isActive !== undefined ? isActive : true},
        updated_at = NOW()
      WHERE id = ${id}
      RETURNING id, name, name_en as "nameEn", image_url as "imageUrl", is_active as "isActive", created_at as "createdAt", updated_at as "updatedAt"
    `

    if (result.length === 0) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 })
    }

    const room = result[0]

    await logAction({
      adminId: session.adminId,
      action: "UPDATE",
      entityType: "ROOM",
      entityId: room.id,
      details: `Updated interactive room`,
    })

    return NextResponse.json({ room })
  } catch (error) {
    console.error("[v0] Update interactive room error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getServerSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json({ error: "Room ID is required" }, { status: 400 })
    }

    // Delete all hotspots for this room first
    await sql`DELETE FROM room_hotspots WHERE room_id = ${id}`

    // Delete the room
    const result = await sql`DELETE FROM interactive_rooms WHERE id = ${id} RETURNING id`

    if (result.length === 0) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 })
    }

    await logAction({
      adminId: session.adminId,
      action: "DELETE",
      entityType: "ROOM",
      entityId: id,
      details: `Deleted interactive room`,
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Delete interactive room error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
