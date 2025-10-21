import { NextResponse } from "next/server"
import { sql } from "@/lib/db"
import type { Category } from "@/lib/db"
import { logAction } from "@/lib/logger"
import { getServerSession } from "@/lib/auth"

export async function GET() {
  try {
    const categories = await sql<Category[]>`
      SELECT 
        id,
        name,
        name_en as "nameEn",
        slug,
        created_at as "createdAt",
        updated_at as "updatedAt"
      FROM categories 
      ORDER BY name ASC
    `

    return NextResponse.json({ categories })
  } catch (error) {
    console.error("[v0] Get categories error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: Request) {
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
      INSERT INTO categories (name, name_en, slug)
      VALUES (${name}, ${nameEn || null}, ${slug})
      RETURNING id, name, name_en as "nameEn", slug, created_at as "createdAt", updated_at as "updatedAt"
    `

    const category = result[0]

    await logAction({
      adminId: session.adminId, // Fixed session.id to session.adminId
      action: "CREATE",
      entityType: "CATEGORY",
      entityId: category.id,
      details: `Created category: ${name}`,
    })

    return NextResponse.json({ category }, { status: 201 })
  } catch (error) {
    console.error("[v0] Create category error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
