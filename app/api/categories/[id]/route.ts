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
    const { name, nameEn } = body

    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 })
    }

    // Generate slug from name
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9а-я]+/g, "-")
      .replace(/^-+|-+$/g, "")

    const result = await sql`
      UPDATE categories
      SET 
        name = ${name},
        name_en = ${nameEn || null},
        slug = ${slug},
        updated_at = NOW()
      WHERE id = ${params.id}
      RETURNING id, name, name_en as "nameEn", slug, created_at as "createdAt", updated_at as "updatedAt"
    `

    if (result.length === 0) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 })
    }

    const category = result[0]

    await logAction({
      adminId: session.adminId,
      action: "UPDATE",
      entityType: "CATEGORY",
      entityId: category.id,
      details: `Updated category: ${name}`,
    })

    return NextResponse.json({ category })
  } catch (error) {
    console.error("[v0] Update category error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Check if category has products
    const productsCount = await sql`
      SELECT COUNT(*)::int as count
      FROM products
      WHERE category_id = ${params.id}
    `

    if (productsCount[0].count > 0) {
      return NextResponse.json({ error: "Cannot delete category with existing products" }, { status: 400 })
    }

    const result = await sql`
      DELETE FROM categories
      WHERE id = ${params.id}
      RETURNING name
    `

    if (result.length === 0) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 })
    }

    await logAction({
      adminId: session.adminId,
      action: "DELETE",
      entityType: "CATEGORY",
      entityId: params.id,
      details: `Deleted category: ${result[0].name}`,
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Delete category error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
