import { sql } from "@/lib/db"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { Plus } from "lucide-react"
import { ProductsTable } from "@/components/admin/products-table"
import type { Product } from "@/lib/types"

async function getProducts(): Promise<Product[]> {
  try {
    const result = await sql`
      SELECT 
        id, name, name_en as "nameEn", description, description_en as "descriptionEn",
        price, image_url as "imageUrl", category_id, in_stock as "inStock",
        featured, created_at as "createdAt", updated_at as "updatedAt"
      FROM products 
      ORDER BY created_at DESC
    `
    return result as Product[]
  } catch (error) {
    console.log("[v0] Database not initialized - returning empty products")
    return []
  }
}

export default async function ProductsPage() {
  const products = await getProducts()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-900">Products</h1>
        <Link href="/admin/products/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Add Product
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Products ({products.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <ProductsTable products={products} />
        </CardContent>
      </Card>
    </div>
  )
}
