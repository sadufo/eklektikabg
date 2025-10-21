import { sql } from "@/lib/db"
import { ProductCard } from "@/components/store/product-card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import type { Product, Category } from "@/lib/types"
import { SortSelect } from "@/components/store/sort-select"

async function getProducts(searchParams: {
  category?: string
  featured?: string
  sortBy?: string
}): Promise<Product[]> {
  try {
    const sortBy = searchParams.sortBy || "created_at"

    let result: Product[] = []

    if (searchParams.category) {
      const categoryResult = await sql`
        SELECT * FROM categories WHERE slug = ${searchParams.category}
      `
      if (categoryResult.length > 0) {
        const category = categoryResult[0] as Category

        if (sortBy === "price-asc") {
          result = (await sql`
            SELECT 
              p.id, p.name, p.name_en as "nameEn", p.description, p.description_en as "descriptionEn",
              p.price, p.image_url as "imageUrl", p.category_id, p.in_stock as "inStock", 
              p.featured, p.created_at as "createdAt", p.updated_at as "updatedAt",
              c.name as category
            FROM products p
            JOIN categories c ON p.category_id = c.id
            WHERE p.in_stock = true AND c.id = ${category.id}
            ORDER BY p.price ASC
          `) as Product[]
        } else if (sortBy === "price-desc") {
          result = (await sql`
            SELECT 
              p.id, p.name, p.name_en as "nameEn", p.description, p.description_en as "descriptionEn",
              p.price, p.image_url as "imageUrl", p.category_id, p.in_stock as "inStock", 
              p.featured, p.created_at as "createdAt", p.updated_at as "updatedAt",
              c.name as category
            FROM products p
            JOIN categories c ON p.category_id = c.id
            WHERE p.in_stock = true AND c.id = ${category.id}
            ORDER BY p.price DESC
          `) as Product[]
        } else {
          result = (await sql`
            SELECT 
              p.id, p.name, p.name_en as "nameEn", p.description, p.description_en as "descriptionEn",
              p.price, p.image_url as "imageUrl", p.category_id, p.in_stock as "inStock", 
              p.featured, p.created_at as "createdAt", p.updated_at as "updatedAt",
              c.name as category
            FROM products p
            JOIN categories c ON p.category_id = c.id
            WHERE p.in_stock = true AND c.id = ${category.id}
            ORDER BY p.created_at DESC
          `) as Product[]
        }
      } else {
        if (sortBy === "price-asc") {
          result = (await sql`
            SELECT 
              p.id, p.name, p.name_en as "nameEn", p.description, p.description_en as "descriptionEn",
              p.price, p.image_url as "imageUrl", p.category_id, p.in_stock as "inStock", 
              p.featured, p.created_at as "createdAt", p.updated_at as "updatedAt",
              c.name as category
            FROM products p
            JOIN categories c ON p.category_id = c.id
            WHERE p.in_stock = true
            ORDER BY p.price ASC
          `) as Product[]
        } else if (sortBy === "price-desc") {
          result = (await sql`
            SELECT 
              p.id, p.name, p.name_en as "nameEn", p.description, p.description_en as "descriptionEn",
              p.price, p.image_url as "imageUrl", p.category_id, p.in_stock as "inStock", 
              p.featured, p.created_at as "createdAt", p.updated_at as "updatedAt",
              c.name as category
            FROM products p
            JOIN categories c ON p.category_id = c.id
            WHERE p.in_stock = true
            ORDER BY p.price DESC
          `) as Product[]
        } else {
          result = (await sql`
            SELECT 
              p.id, p.name, p.name_en as "nameEn", p.description, p.description_en as "descriptionEn",
              p.price, p.image_url as "imageUrl", p.category_id, p.in_stock as "inStock", 
              p.featured, p.created_at as "createdAt", p.updated_at as "updatedAt",
              c.name as category
            FROM products p
            JOIN categories c ON p.category_id = c.id
            WHERE p.in_stock = true
            ORDER BY p.created_at DESC
          `) as Product[]
        }
      }
    } else if (searchParams.featured === "true") {
      if (sortBy === "price-asc") {
        result = (await sql`
          SELECT 
            p.id, p.name, p.name_en as "nameEn", p.description, p.description_en as "descriptionEn",
            p.price, p.image_url as "imageUrl", p.category_id, p.in_stock as "inStock", 
            p.featured, p.created_at as "createdAt", p.updated_at as "updatedAt",
            c.name as category
          FROM products p
          JOIN categories c ON p.category_id = c.id
          WHERE p.in_stock = true AND p.featured = true
          ORDER BY p.price ASC
        `) as Product[]
      } else if (sortBy === "price-desc") {
        result = (await sql`
          SELECT 
            p.id, p.name, p.name_en as "nameEn", p.description, p.description_en as "descriptionEn",
            p.price, p.image_url as "imageUrl", p.category_id, p.in_stock as "inStock", 
            p.featured, p.created_at as "createdAt", p.updated_at as "updatedAt",
            c.name as category
          FROM products p
          JOIN categories c ON p.category_id = c.id
          WHERE p.in_stock = true AND p.featured = true
          ORDER BY p.price DESC
        `) as Product[]
      } else {
        result = (await sql`
          SELECT 
            p.id, p.name, p.name_en as "nameEn", p.description, p.description_en as "descriptionEn",
            p.price, p.image_url as "imageUrl", p.category_id, p.in_stock as "inStock", 
            p.featured, p.created_at as "createdAt", p.updated_at as "updatedAt",
            c.name as category
          FROM products p
          JOIN categories c ON p.category_id = c.id
          WHERE p.in_stock = true AND p.featured = true
          ORDER BY p.created_at DESC
        `) as Product[]
      }
    } else {
      if (sortBy === "price-asc") {
        result = (await sql`
          SELECT 
            p.id, p.name, p.name_en as "nameEn", p.description, p.description_en as "descriptionEn",
            p.price, p.image_url as "imageUrl", p.category_id, p.in_stock as "inStock", 
            p.featured, p.created_at as "createdAt", p.updated_at as "updatedAt",
            c.name as category
          FROM products p
          JOIN categories c ON p.category_id = c.id
          WHERE p.in_stock = true
          ORDER BY p.price ASC
        `) as Product[]
      } else if (sortBy === "price-desc") {
        result = (await sql`
          SELECT 
            p.id, p.name, p.name_en as "nameEn", p.description, p.description_en as "descriptionEn",
            p.price, p.image_url as "imageUrl", p.category_id, p.in_stock as "inStock", 
            p.featured, p.created_at as "createdAt", p.updated_at as "updatedAt",
            c.name as category
          FROM products p
          JOIN categories c ON p.category_id = c.id
          WHERE p.in_stock = true
          ORDER BY p.price DESC
        `) as Product[]
      } else {
        result = (await sql`
          SELECT 
            p.id, p.name, p.name_en as "nameEn", p.description, p.description_en as "descriptionEn",
            p.price, p.image_url as "imageUrl", p.category_id, p.in_stock as "inStock", 
            p.featured, p.created_at as "createdAt", p.updated_at as "updatedAt",
            c.name as category
          FROM products p
          JOIN categories c ON p.category_id = c.id
          WHERE p.in_stock = true
          ORDER BY p.created_at DESC
        `) as Product[]
      }
    }

    return result
  } catch (error) {
    console.error("[v0] Error fetching products:", error)
    return []
  }
}

async function getCategories(): Promise<Category[]> {
  try {
    const result = await sql`
      SELECT * FROM categories 
      ORDER BY name ASC
    `
    return result as Category[]
  } catch (error) {
    console.error("[v0] Database not initialized - returning empty categories")
    return []
  }
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; featured?: string; sortBy?: string }>
}) {
  const params = await searchParams
  const [products, categories] = await Promise.all([getProducts(params), getCategories()])

  const activeCategory = params.category
    ? categories.find((c) => c.slug === params.category)?.name
    : params.featured === "true"
      ? "Препоръчани"
      : "Всички продукти"

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-white border-b border-slate-100 py-12 px-4">
        <div className="container mx-auto max-w-7xl">
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">{activeCategory}</h1>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              <Link href="/products">
                <Button
                  variant={!params.category && params.featured !== "true" ? "default" : "outline"}
                  size="sm"
                  className={!params.category && params.featured !== "true" ? "bg-slate-700 hover:bg-slate-600" : ""}
                >
                  Всички
                </Button>
              </Link>
              <Link href="/products?featured=true">
                <Button
                  variant={params.featured === "true" ? "default" : "outline"}
                  size="sm"
                  className={params.featured === "true" ? "bg-slate-700 hover:bg-slate-600" : ""}
                >
                  Препоръчани
                </Button>
              </Link>
              {categories.map((category) => (
                <Link key={category.id} href={`/products?category=${category.slug}`}>
                  <Button
                    variant={params.category === category.slug ? "default" : "outline"}
                    size="sm"
                    className={params.category === category.slug ? "bg-slate-700 hover:bg-slate-600" : ""}
                  >
                    {category.name}
                  </Button>
                </Link>
              ))}
            </div>
            <SortSelect />
          </div>
        </div>
      </div>

      <div className="container mx-auto max-w-7xl px-4 py-12">
        {products.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-slate-500 text-lg mb-4">Няма налични продукти в тази категория</p>
            <Link href="/products">
              <Button className="bg-slate-700 hover:bg-slate-600">Виж всички продукти</Button>
            </Link>
          </div>
        ) : (
          <>
            <p className="text-slate-600 mb-8">Намерени {products.length} продукта</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
