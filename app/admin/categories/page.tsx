import { sql } from "@/lib/db"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { Plus } from "lucide-react"
import { CategoriesTable } from "@/components/admin/categories-table"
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
    console.log("[v0] Database not initialized - returning empty categories")
    return []
  }
}

export default async function CategoriesPage() {
  const categories = await getCategories()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-900">Categories</h1>
        <Link href="/admin/categories/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Add Category
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Categories ({categories.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <CategoriesTable categories={categories} />
        </CardContent>
      </Card>
    </div>
  )
}
