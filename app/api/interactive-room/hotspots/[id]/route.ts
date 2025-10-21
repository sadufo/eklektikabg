import { NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { logAction } from "@/lib/logger"
import { getServerSession } from "@/lib/auth"

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { productId, xPosition, yPosition } = body

    if (!productId || xPosition === undefined || yPosition === undefined) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 })
    }

    // Validate position values
    if (xPosition < 0 || xPosition > 100 || yPosition < 0 || yPosition > 100) {
      return NextResponse.json({ error: "Position values must be between 0 and 100" }, { status: 400 })
    }

    const result = await sql`
      UPDATE room_hotspots
      SET 
        product_id = ${productId},
        x_position = ${xPosition},
        y_position = ${yPosition}
      WHERE id = ${params.id}
      RETURNING id, room_id as "roomId", product_id as "productId", x_position as "xPosition", y_position as "yPosition", created_at as "createdAt"
    `

    if (result.length === 0) {
      return NextResponse.json({ error: "Hotspot not found" }, { status: 404 })
    }

    const hotspot = result[0]

    await logAction({
      adminId: session.adminId,
      action: "UPDATE",
      entityType: "HOTSPOT",
      entityId: hotspot.id,
      details: `Updated hotspot in interactive room`,
    })

    return NextResponse.json({ hotspot })
  } catch (error) {
    console.error("[v0] Update hotspot error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const result = await sql`
      DELETE FROM room_hotspots
      WHERE id = ${params.id}
      RETURNING id
    `

    if (result.length === 0) {
      return NextResponse.json({ error: "Hotspot not found" }, { status: 404 })
    }

    await logAction({
      adminId: session.adminId,
      action: "DELETE",
      entityType: "HOTSPOT",
      entityId: params.id,
      details: `Deleted hotspot from interactive room`,
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Delete hotspot error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
