import { sql } from "@/lib/db"
import { ProductForm } from "@/components/admin/product-form"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { Category } from "@/lib/types"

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

export default async function NewProductPage() {
  const categories = await getCategories()

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold text-slate-900">Add New Product</h1>

      <Card>
        <CardHeader>
          <CardTitle>Product Details</CardTitle>
        </CardHeader>
        <CardContent>
          <ProductForm categories={categories} />
        </CardContent>
      </Card>
    </div>
  )
}
