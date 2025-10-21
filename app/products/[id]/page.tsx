import { sql } from "@/lib/db"
import { notFound } from "next/navigation"
import Image from "next/image"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowLeft, Package, CheckCircle, XCircle } from "lucide-react"
import type { Product } from "@/lib/types"
import { ContactButton } from "@/components/store/contact-button"

async function getProduct(id: string): Promise<Product | null> {
  const result = await sql`
    SELECT 
      p.id,
      p.name,
      p.name_en as "nameEn",
      p.description,
      p.description_en as "descriptionEn",
      p.price,
      c.name as category,
      p.image_url as "imageUrl",
      p.in_stock as "inStock",
      p.featured,
      p.created_at as "createdAt",
      p.updated_at as "updatedAt"
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.id = ${id}
  `

  if (result.length === 0) {
    return null
  }

  return result[0] as Product
}

export default async function ProductDetailPage({ params }: { params: { id: string } }) {
  const { id } = params
  const product = await getProduct(id)

  if (!product) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-white border-b border-slate-200 py-4 px-4">
        <div className="container mx-auto max-w-7xl">
          <Link href="/products">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Назад към продуктите
            </Button>
          </Link>
        </div>
      </div>

      <div className="container mx-auto max-w-7xl px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Image */}
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-white shadow-lg">
            <Image
              src={product.imageUrl || "/placeholder.svg?height=800&width=800&query=furniture"}
              alt={product.name}
              fill
              className="object-cover"
              priority
            />
            {product.featured && (
              <Badge className="absolute top-6 right-6 bg-amber-500 hover:bg-amber-600 text-lg px-4 py-2">
                Препоръчано
              </Badge>
            )}
          </div>

          {/* Product Details */}
          <div className="flex flex-col">
            <div className="mb-4">
              <Badge variant="secondary" className="mb-4">
                <Package className="w-3 h-3 mr-1" />
                {product.category}
              </Badge>
              <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4 text-balance">{product.name}</h1>
              <div className="flex items-center gap-4 mb-6">
                <span className="text-4xl font-bold text-slate-900">{Number(product.price).toFixed(2)} лв</span>
                {product.inStock ? (
                  <Badge variant="default" className="flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" />В наличност
                  </Badge>
                ) : (
                  <Badge variant="destructive" className="flex items-center gap-1">
                    <XCircle className="w-3 h-3" />
                    Изчерпано
                  </Badge>
                )}
              </div>
            </div>

            <div className="prose prose-slate max-w-none mb-8">
              <h2 className="text-xl font-semibold text-slate-900 mb-3">Описание</h2>
              <p className="text-slate-600 leading-relaxed whitespace-pre-line">{product.description}</p>
            </div>

            <div className="mt-auto pt-8 border-t border-slate-200">
              <p className="text-sm text-slate-500 mb-4">За повече информация и поръчка, моля свържете се с нас.</p>
              <div className="flex gap-4">
                <ContactButton productName={product.name} disabled={!product.inStock} />
                <Link href="/products">
                  <Button size="lg" variant="outline">
                    Виж още
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
