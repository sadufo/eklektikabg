import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getSession } from "@/lib/auth"
import { logAction } from "@/lib/logger"
import type { Product } from "@/lib/db"

// GET all products (public)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get("category")
    const featured = searchParams.get("featured")
    const inStock = searchParams.get("inStock")

    let query = sql`
      SELECT 
        p.id, p.name, p.name_en as "nameEn", p.description, p.description_en as "descriptionEn",
        p.price, p.image_url as "imageUrl", p.category_id, p.in_stock as "inStock", 
        p.featured, p.created_at as "createdAt", p.updated_at as "updatedAt",
        c.name as category
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE 1=1
    `

    if (category) {
      query = sql`
        SELECT 
          p.id, p.name, p.name_en as "nameEn", p.description, p.description_en as "descriptionEn",
          p.price, p.image_url as "imageUrl", p.category_id, p.in_stock as "inStock", 
          p.featured, p.created_at as "createdAt", p.updated_at as "updatedAt",
          c.name as category
        FROM products p
        JOIN categories c ON p.category_id = c.id
        WHERE c.slug = ${category}
      `
    }
    if (featured === "true") {
      query = category
        ? sql`
          SELECT 
            p.id, p.name, p.name_en as "nameEn", p.description, p.description_en as "descriptionEn",
            p.price, p.image_url as "imageUrl", p.category_id, p.in_stock as "inStock", 
            p.featured, p.created_at as "createdAt", p.updated_at as "updatedAt",
            c.name as category
          FROM products p
          JOIN categories c ON p.category_id = c.id
          WHERE c.slug = ${category} AND p.featured = true
        `
        : sql`
          SELECT 
            p.id, p.name, p.name_en as "nameEn", p.description, p.description_en as "descriptionEn",
            p.price, p.image_url as "imageUrl", p.category_id, p.in_stock as "inStock", 
            p.featured, p.created_at as "createdAt", p.updated_at as "updatedAt",
            c.name as category
          FROM products p
          JOIN categories c ON p.category_id = c.id
          WHERE p.featured = true
        `
    }
    if (inStock === "true") {
      if (category && featured === "true") {
        query = sql`
          SELECT 
            p.id, p.name, p.name_en as "nameEn", p.description, p.description_en as "descriptionEn",
            p.price, p.image_url as "imageUrl", p.category_id, p.in_stock as "inStock", 
            p.featured, p.created_at as "createdAt", p.updated_at as "updatedAt",
            c.name as category
          FROM products p
          JOIN categories c ON p.category_id = c.id
          WHERE c.slug = ${category} AND p.featured = true AND p.in_stock = true
        `
      } else if (category) {
        query = sql`
          SELECT 
            p.id, p.name, p.name_en as "nameEn", p.description, p.description_en as "descriptionEn",
            p.price, p.image_url as "imageUrl", p.category_id, p.in_stock as "inStock", 
            p.featured, p.created_at as "createdAt", p.updated_at as "updatedAt",
            c.name as category
          FROM products p
          JOIN categories c ON p.category_id = c.id
          WHERE c.slug = ${category} AND p.in_stock = true
        `
      } else if (featured === "true") {
        query = sql`
          SELECT 
            p.id, p.name, p.name_en as "nameEn", p.description, p.description_en as "descriptionEn",
            p.price, p.image_url as "imageUrl", p.category_id, p.in_stock as "inStock", 
            p.featured, p.created_at as "createdAt", p.updated_at as "updatedAt",
            c.name as category
          FROM products p
          JOIN categories c ON p.category_id = c.id
          WHERE p.featured = true AND p.in_stock = true
        `
      } else {
        query = sql`
          SELECT 
            p.id, p.name, p.name_en as "nameEn", p.description, p.description_en as "descriptionEn",
            p.price, p.image_url as "imageUrl", p.category_id, p.in_stock as "inStock", 
            p.featured, p.created_at as "createdAt", p.updated_at as "updatedAt",
            c.name as category
          FROM products p
          JOIN categories c ON p.category_id = c.id
          WHERE p.in_stock = true
        `
      }
    }

    query = sql`${query} ORDER BY p.created_at DESC`

    const products = (await query) as Product[]

    return NextResponse.json({ products })
  } catch (error) {
    console.error("[v0] Get products error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// POST create product (admin only)
export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { name, nameEn, description, descriptionEn, price, category, imageUrl, inStock, featured } = body

    if (!name || !description || !price || !category || !imageUrl) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const productId = `prod-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

    const categoryResult = await sql`SELECT id FROM categories WHERE name = ${category} LIMIT 1`
    if (categoryResult.length === 0) {
      return NextResponse.json({ error: "Category not found" }, { status: 400 })
    }
    const categoryId = categoryResult[0].id

    await sql`
      INSERT INTO products (
        id, name, name_en, description, description_en, price, category_id, 
        image_url, in_stock, featured, created_at, updated_at
      )
      VALUES (
        ${productId},
        ${name},
        ${nameEn || name},
        ${description},
        ${descriptionEn || description},
        ${Number.parseFloat(price)},
        ${categoryId},
        ${imageUrl},
        ${inStock !== false},
        ${featured === true},
        NOW(),
        NOW()
      )
    `

    const products = await sql`
      SELECT 
        p.id, p.name, p.name_en as "nameEn", p.description, p.description_en as "descriptionEn",
        p.price, p.image_url as "imageUrl", p.category_id, p.in_stock as "inStock", 
        p.featured, p.created_at as "createdAt", p.updated_at as "updatedAt",
        c.name as category
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE p.id = ${productId}
    `
    const product = products[0]

    await logAction({
      adminId: session.adminId,
      action: "CREATE",
      entityType: "PRODUCT",
      entityId: product.id,
      details: `Created product: ${product.name}`,
    })

    return NextResponse.json({ product }, { status: 201 })
  } catch (error) {
    console.error("[v0] Create product error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
