import { sql } from "@/lib/db"
import { ProductForm } from "@/components/admin/product-form"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { notFound } from "next/navigation"
import type { Product, Category } from "@/lib/types"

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

export default async function EditProductPage({ params }: { params: { id: string } }) {
  const { id } = params
  const [product, categories] = await Promise.all([getProduct(id), getCategories()])

  if (!product) {
    notFound()
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold text-slate-900">Edit Product</h1>

      <Card>
        <CardHeader>
          <CardTitle>Product Details</CardTitle>
        </CardHeader>
        <CardContent>
          <ProductForm product={product} categories={categories} />
        </CardContent>
      </Card>
    </div>
  )
}
