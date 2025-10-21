import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getSession } from "@/lib/auth"
import { logAction } from "@/lib/logger"

// GET single product (public)
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params

    const products = await sql`
      SELECT 
        p.id, p.name, p.name_en as "nameEn", p.description, p.description_en as "descriptionEn",
        p.price, p.image_url as "imageUrl", p.category_id, p.in_stock as "inStock", 
        p.featured, p.created_at as "createdAt", p.updated_at as "updatedAt",
        c.name as category
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE p.id = ${id} 
      LIMIT 1
    `

    if (products.length === 0) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    return NextResponse.json({ product: products[0] })
  } catch (error) {
    console.error("[v0] Get product error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// PUT update product (admin only)
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = params
    const body = await request.json()

    const existingProducts = await sql`
      SELECT 
        p.id, p.name, p.name_en as "nameEn", p.description, p.description_en as "descriptionEn",
        p.price, p.image_url as "imageUrl", p.category_id, p.in_stock as "inStock", 
        p.featured, p.created_at as "createdAt", p.updated_at as "updatedAt",
        c.name as category
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE p.id = ${id} 
      LIMIT 1
    `

    if (existingProducts.length === 0) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    let categoryId = existingProducts[0].category_id
    if (body.category && body.category !== existingProducts[0].category) {
      const categoryResult = await sql`SELECT id FROM categories WHERE name = ${body.category} LIMIT 1`
      if (categoryResult.length > 0) {
        categoryId = categoryResult[0].id
      }
    }

    await sql`
      UPDATE products
      SET 
        name = ${body.name},
        name_en = ${body.nameEn || null},
        description = ${body.description},
        description_en = ${body.descriptionEn || null},
        price = ${body.price ? Number.parseFloat(body.price) : existingProducts[0].price},
        category_id = ${categoryId},
        image_url = ${body.imageUrl},
        in_stock = ${body.inStock !== undefined ? body.inStock : existingProducts[0].inStock},
        featured = ${body.featured !== undefined ? body.featured : existingProducts[0].featured},
        updated_at = NOW()
      WHERE id = ${id}
    `

    const products = await sql`
      SELECT 
        p.id, p.name, p.name_en as "nameEn", p.description, p.description_en as "descriptionEn",
        p.price, p.image_url as "imageUrl", p.category_id, p.in_stock as "inStock", 
        p.featured, p.created_at as "createdAt", p.updated_at as "updatedAt",
        c.name as category
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE p.id = ${id}
    `
    const product = products[0]

    // Log the action
    await logAction({
      adminId: session.adminId,
      action: "UPDATE",
      entityType: "PRODUCT",
      entityId: product.id,
      details: `Updated product: ${product.name}`,
    })

    return NextResponse.json({ product })
  } catch (error) {
    console.error("[v0] Update product error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// DELETE product (admin only)
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = params

    const products = await sql`
      SELECT 
        p.id, p.name, p.name_en as "nameEn", p.description, p.description_en as "descriptionEn",
        p.price, p.image_url as "imageUrl", p.category_id, p.in_stock as "inStock", 
        p.featured, p.created_at as "createdAt", p.updated_at as "updatedAt",
        c.name as category
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE p.id = ${id} 
      LIMIT 1
    `

    if (products.length === 0) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    const product = products[0]

    // Log before deletion
    await logAction({
      adminId: session.adminId,
      action: "DELETE",
      entityType: "PRODUCT",
      entityId: product.id,
      details: `Deleted product: ${product.name}`,
    })

    await sql`DELETE FROM products WHERE id = ${id}`

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Delete product error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
