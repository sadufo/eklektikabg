import { sql } from "@/lib/db"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { InteractiveRoomsManager } from "@/components/admin/interactive-rooms-manager"
import type { InteractiveRoom, RoomHotspot, Product } from "@/lib/types"

async function getAllRooms(): Promise<Array<{ room: InteractiveRoom; hotspots: RoomHotspot[] }>> {
  try {
    const rooms = await sql`
      SELECT 
        id,
        name,
        name_en as "nameEn",
        image_url as "imageUrl",
        is_active as "isActive",
        created_at as "createdAt",
        updated_at as "updatedAt"
      FROM interactive_rooms 
      ORDER BY created_at DESC
    `

    const roomsWithHotspots = await Promise.all(
      rooms.map(async (room: any) => {
        const hotspots = await sql`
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
          WHERE h.room_id = ${room.id}
          ORDER BY h.created_at ASC
        `

        const hotspotsWithProducts = hotspots.map((h: any) => ({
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
        }))

        return {
          room: room as InteractiveRoom,
          hotspots: hotspotsWithProducts,
        }
      }),
    )

    return roomsWithHotspots
  } catch (error) {
    console.log("[v0] Database not initialized - returning empty rooms")
    return []
  }
}

async function getAllProducts(): Promise<Product[]> {
  try {
    const result = await sql`
      SELECT 
        id, name, name_en as "nameEn", price, image_url as "imageUrl"
      FROM products 
      WHERE in_stock = true
      ORDER BY name ASC
    `
    return result as Product[]
  } catch (error) {
    return []
  }
}

export default async function InteractiveRoomPage() {
  const [rooms, products] = await Promise.all([getAllRooms(), getAllProducts()])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-900">Interactive Rooms</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Manage Interactive Showrooms</CardTitle>
        </CardHeader>
        <CardContent>
          <InteractiveRoomsManager rooms={rooms} products={products} />
        </CardContent>
      </Card>
    </div>
  )
}
