import { NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getServerSession } from "@/lib/auth"
import { logAction } from "@/lib/logger"

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession()

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = params

    // Delete all hotspots first
    await sql`DELETE FROM room_hotspots WHERE room_id = ${id}`

    // Delete the room
    await sql`DELETE FROM interactive_rooms WHERE id = ${id}`

    await logAction({
      adminId: session.adminId,
      action: "DELETE",
      entityType: "ROOM",
      entityId: id,
      details: "Deleted interactive room and all its hotspots",
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting room:", error)
    return NextResponse.json({ error: "Failed to delete room" }, { status: 500 })
  }
}
