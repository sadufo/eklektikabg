import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET() {
  try {
    console.log("[v0] Starting database setup...")

    // Create tables
    console.log("[v0] Creating tables...")

    // Create admins table
    await sql`
      CREATE TABLE IF NOT EXISTS admins (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        name TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `

    // Create categories table
    await sql`
      CREATE TABLE IF NOT EXISTS categories (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        name_en TEXT NOT NULL,
        slug TEXT UNIQUE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `

    // Create products table
    await sql`
      CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        name_en TEXT NOT NULL,
        description TEXT NOT NULL,
        description_en TEXT NOT NULL,
        price DECIMAL(10, 2) NOT NULL,
        image_url TEXT NOT NULL,
        category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
        in_stock BOOLEAN DEFAULT true,
        featured BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `

    // Create action_logs table
    await sql`
      CREATE TABLE IF NOT EXISTS action_logs (
        id TEXT PRIMARY KEY,
        admin_id TEXT NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
        action TEXT NOT NULL,
        entity_type TEXT NOT NULL,
        entity_id TEXT,
        details TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `

    await sql`
      CREATE TABLE IF NOT EXISTS interactive_rooms (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        name_en TEXT NOT NULL,
        image_url TEXT NOT NULL,
        is_active BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `

    await sql`
      CREATE TABLE IF NOT EXISTS room_hotspots (
        id TEXT PRIMARY KEY,
        room_id TEXT NOT NULL REFERENCES interactive_rooms(id) ON DELETE CASCADE,
        product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
        x_position DECIMAL(5, 2) NOT NULL CHECK (x_position >= 0 AND x_position <= 100),
        y_position DECIMAL(5, 2) NOT NULL CHECK (y_position >= 0 AND y_position <= 100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `

    console.log("[v0] Tables created successfully")

    // Create indexes
    console.log("[v0] Creating indexes...")
    await sql`CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id)`
    await sql`CREATE INDEX IF NOT EXISTS idx_products_featured ON products(featured)`
    await sql`CREATE INDEX IF NOT EXISTS idx_products_in_stock ON products(in_stock)`
    await sql`CREATE INDEX IF NOT EXISTS idx_action_logs_admin ON action_logs(admin_id)`
    await sql`CREATE INDEX IF NOT EXISTS idx_action_logs_created ON action_logs(created_at DESC)`
    await sql`CREATE INDEX IF NOT EXISTS idx_room_hotspots_room ON room_hotspots(room_id)`
    await sql`CREATE INDEX IF NOT EXISTS idx_room_hotspots_product ON room_hotspots(product_id)`
    await sql`CREATE INDEX IF NOT EXISTS idx_interactive_rooms_active ON interactive_rooms(is_active)`

    console.log("[v0] Indexes created successfully")

    // Seed data
    console.log("[v0] Seeding data...")

    // Insert default admin (password: Admin123!)
    await sql`
      INSERT INTO admins (id, email, password, name, created_at, updated_at)
      VALUES (
        'admin-default-001',
        'admin@furniture.bg',
        '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYIeWHNgm8i',
        'Administrator',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
      )
      ON CONFLICT (email) DO NOTHING
    `

    // Insert categories
    const categories = [
      { id: "cat-001", name: "Дивани", name_en: "Sofas", slug: "sofas" },
      { id: "cat-002", name: "Столове", name_en: "Chairs", slug: "chairs" },
      { id: "cat-003", name: "Маси", name_en: "Tables", slug: "tables" },
      { id: "cat-004", name: "Легла", name_en: "Beds", slug: "beds" },
      { id: "cat-005", name: "Гардероби", name_en: "Wardrobes", slug: "wardrobes" },
      { id: "cat-006", name: "Рафтове", name_en: "Shelves", slug: "shelves" },
    ]

    for (const cat of categories) {
      await sql`
        INSERT INTO categories (id, name, name_en, slug, created_at, updated_at)
        VALUES (
          ${cat.id},
          ${cat.name},
          ${cat.name_en},
          ${cat.slug},
          CURRENT_TIMESTAMP,
          CURRENT_TIMESTAMP
        )
        ON CONFLICT (slug) DO NOTHING
      `
    }

    // Insert sample products
    const products = [
      {
        id: "prod-001",
        name: 'Модерен диван "Комфорт"',
        name_en: 'Modern Sofa "Comfort"',
        description: "Елегантен триместен диван с меки възглавници и дървени крака. Перфектен за всяка всекидневна.",
        description_en: "Elegant three-seater sofa with soft cushions and wooden legs. Perfect for any living room.",
        price: 1299.99,
        image_url: "/modern-beige-sofa.png",
        category_id: "cat-001",
        featured: true,
      },
      {
        id: "prod-002",
        name: 'Трапезен стол "Скандинавия"',
        name_en: 'Dining Chair "Scandinavia"',
        description: "Минималистичен дизайн с дървена рамка и тапицирана седалка. Комбинация от стил и комфорт.",
        description_en: "Minimalist design with wooden frame and upholstered seat. Combination of style and comfort.",
        price: 189.99,
        image_url: "/scandinavian-wooden-chair.jpg",
        category_id: "cat-002",
        featured: true,
      },
      {
        id: "prod-003",
        name: 'Холна маса "Елеганс"',
        name_en: 'Coffee Table "Elegance"',
        description: "Стилна холна маса от масивен дъб с модерен дизайн. Идеална за вашата всекидневна.",
        description_en: "Stylish coffee table made of solid oak with modern design. Ideal for your living room.",
        price: 449.99,
        image_url: "/oak-coffee-table.jpg",
        category_id: "cat-003",
        featured: true,
      },
      {
        id: "prod-004",
        name: 'Двойно легло "Луксор"',
        name_en: 'Double Bed "Luxor"',
        description: "Комфортно тапицирано легло с висока табла и място за съхранение. Размер 160x200 см.",
        description_en: "Comfortable upholstered bed with high headboard and storage space. Size 160x200 cm.",
        price: 899.99,
        image_url: "/upholstered-bed.jpg",
        category_id: "cat-004",
        featured: false,
      },
      {
        id: "prod-005",
        name: 'Гардероб "Класик"',
        name_en: 'Wardrobe "Classic"',
        description: "Просторен гардероб с три врати, огледало и множество рафтове. Размери: 200x150x60 см.",
        description_en: "Spacious wardrobe with three doors, mirror and multiple shelves. Dimensions: 200x150x60 cm.",
        price: 1599.99,
        image_url: "/classic-wardrobe.jpg",
        category_id: "cat-005",
        featured: false,
      },
      {
        id: "prod-006",
        name: 'Библиотека "Модерна"',
        name_en: 'Bookshelf "Modern"',
        description: "Отворена библиотека с пет рафта. Перфектна за книги, декорации и растения.",
        description_en: "Open bookshelf with five shelves. Perfect for books, decorations and plants.",
        price: 329.99,
        image_url: "/modern-bookshelf.png",
        category_id: "cat-006",
        featured: false,
      },
    ]

    for (const product of products) {
      await sql`
        INSERT INTO products (id, name, name_en, description, description_en, price, image_url, category_id, in_stock, featured, created_at, updated_at)
        VALUES (
          ${product.id},
          ${product.name},
          ${product.name_en},
          ${product.description},
          ${product.description_en},
          ${product.price},
          ${product.image_url},
          ${product.category_id},
          true,
          ${product.featured},
          CURRENT_TIMESTAMP,
          CURRENT_TIMESTAMP
        )
        ON CONFLICT (id) DO NOTHING
      `
    }

    console.log("[v0] Data seeded successfully")

    return NextResponse.json({
      success: true,
      message: "Database initialized successfully!",
      details: {
        tables: ["admins", "categories", "products", "action_logs", "interactive_rooms", "room_hotspots"],
        admin: {
          email: "admin@furniture.bg",
          password: "Admin123!",
          note: "Please change this password after first login",
        },
        categories: categories.length,
        products: products.length,
      },
    })
  } catch (error: any) {
    console.error("[v0] Database setup error:", error)
    return NextResponse.json(
      {
        success: false,
        error: error.message,
        details: error,
      },
      { status: 500 },
    )
  }
}
