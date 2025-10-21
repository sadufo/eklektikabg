import { sql } from "@/lib/db"
import { CategoryForm } from "@/components/admin/category-form"
import { notFound } from "next/navigation"
import type { Category } from "@/lib/types"

async function getCategory(id: string): Promise<Category | null> {
  try {
    const result = await sql`
      SELECT 
        id, name, name_en as "nameEn", slug,
        created_at as "createdAt", updated_at as "updatedAt"
      FROM categories 
      WHERE id = ${id}
    `
    return (result[0] as Category) || null
  } catch (error) {
    return null
  }
}

export default async function EditCategoryPage({ params }: { params: { id: string } }) {
  const category = await getCategory(params.id)

  if (!category) {
    notFound()
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-bold text-slate-900 mb-6">Edit Category</h1>
      <CategoryForm category={category} />
    </div>
  )
}
