import { sql, isDatabaseInitialized } from "@/lib/db"
import { Hero } from "@/components/store/hero"
import { FeaturedProducts } from "@/components/store/featured-products"
import { Categories } from "@/components/store/categories"
import { InteractiveRoomSlider } from "@/components/store/interactive-room-slider"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowRight, AlertCircle } from "lucide-react"
import type { Product, Category, InteractiveRoom, RoomHotspot } from "@/lib/types"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

async function getFeaturedProducts(): Promise<Product[]> {
  try {
    const result = await sql`
      SELECT 
        id, name, name_en as "nameEn", description, description_en as "descriptionEn",
        price, image_url as "imageUrl", category_id, in_stock as "inStock", 
        featured, created_at as "createdAt", updated_at as "updatedAt"
      FROM products 
      WHERE in_stock = true 
      ORDER BY RANDOM()
      LIMIT 6
    `
    return result as Product[]
  } catch (error) {
    return []
  }
}

async function getCategories(): Promise<Category[]> {
  try {
    const result = await sql`
      SELECT 
        id, name, name_en as "nameEn", slug,
        created_at as "createdAt", updated_at as "updatedAt"
      FROM categories 
      ORDER BY name ASC
    `
    return result as Category[]
  } catch (error) {
    return []
  }
}

async function getInteractiveRooms(): Promise<{
  rooms: InteractiveRoom[]
  hotspotsByRoom: Record<string, RoomHotspot[]>
}> {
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
      WHERE is_active = true
      ORDER BY created_at DESC
    `

    if (rooms.length === 0) {
      return { rooms: [], hotspotsByRoom: {} }
    }

    const roomIds = rooms.map((r: any) => r.id)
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

    const hotspotsByRoom: Record<string, RoomHotspot[]> = {}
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

    return { rooms: rooms as InteractiveRoom[], hotspotsByRoom }
  } catch (error) {
    console.log("[v0] Interactive room feature not available - tables may not be initialized yet")
    return { rooms: [], hotspotsByRoom: {} }
  }
}

export default async function HomePage() {
  const dbInitialized = await isDatabaseInitialized()

  if (!dbInitialized) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-2xl w-full">
          <Alert className="bg-white border-2 border-amber-500">
            <AlertCircle className="h-5 w-5 text-amber-500" />
            <AlertTitle className="text-xl font-bold text-slate-900 mb-2">База данни не е инициализирана</AlertTitle>
            <AlertDescription className="space-y-4">
              <p className="text-slate-700">
                Вашата база данни все още не е настроена. Моля, инициализирайте я, за да започнете да използвате
                магазина.
              </p>
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                <p className="font-semibold text-slate-900 mb-2">Стъпки за настройка:</p>
                <ol className="list-decimal list-inside space-y-2 text-slate-700">
                  <li>
                    Посетете <code className="bg-slate-200 px-2 py-1 rounded text-sm">/api/setup</code> за автоматична
                    инициализация
                  </li>
                  <li>
                    Или изпълнете SQL скриптовете от папката{" "}
                    <code className="bg-slate-200 px-2 py-1 rounded text-sm">scripts/</code>
                  </li>
                </ol>
              </div>
              <div className="flex gap-3">
                <Link href="/api/setup" className="flex-1">
                  <Button className="w-full bg-amber-500 hover:bg-amber-600 text-white">
                    Инициализирай база данни
                  </Button>
                </Link>
                <Link href="/admin" className="flex-1">
                  <Button variant="outline" className="w-full bg-transparent">
                    Към админ панел
                  </Button>
                </Link>
              </div>
              <p className="text-sm text-slate-600">
                След инициализация ще имате достъп до администраторски акаунт:
                <br />
                <strong>Email:</strong> admin@furniture.bg
                <br />
                <strong>Парола:</strong> Admin123!
              </p>
            </AlertDescription>
          </Alert>
        </div>
      </div>
    )
  }

  const [featuredProducts, categories, { rooms, hotspotsByRoom }] = await Promise.all([
    getFeaturedProducts(),
    getCategories(),
    getInteractiveRooms(),
  ])

  return (
    <div className="min-h-screen bg-white">
      <Hero />

      {rooms.length > 0 && <InteractiveRoomSlider rooms={rooms} hotspotsByRoom={hotspotsByRoom} />}

      {/* Featured Products Section */}
      <section className="py-20 px-4 bg-slate-50">
        <div className="container mx-auto max-w-7xl">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-3 tracking-tight">
                Препоръчани продукти
              </h2>
              <p className="text-lg text-slate-600">Открийте нашите най-популярни мебели</p>
            </div>
            <Link href="/products">
              <Button
                variant="outline"
                className="hidden md:flex items-center gap-2 bg-white hover:bg-slate-900 hover:text-white transition-all duration-300"
              >
                Виж всички
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
          <FeaturedProducts products={featuredProducts} />
          <div className="mt-8 text-center md:hidden">
            <Link href="/products">
              <Button
                variant="outline"
                className="w-full bg-white hover:bg-slate-900 hover:text-white transition-all duration-300"
              >
                Виж всички продукти
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-20 px-4 bg-white">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-3 tracking-tight">Категории</h2>
            <p className="text-lg text-slate-600">Разгледайте нашата колекция по категории</p>
          </div>
          <Categories categories={categories} />
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="container mx-auto max-w-4xl text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-slate-900 tracking-tight">
            Готови да преобразите дома си?
          </h2>
          <p className="text-slate-600 text-lg mb-8 leading-relaxed">
            Открийте перфектните мебели за вашето пространство от нашата внимателно подбрана колекция
          </p>
          <Link href="/products">
            <Button
              size="lg"
              className="text-lg px-10 py-6 bg-slate-900 hover:bg-slate-800 text-white transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              Разгледайте каталога
            </Button>
          </Link>
        </div>
      </section>
    </div>
  )
}
