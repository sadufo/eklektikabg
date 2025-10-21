import { neon } from "@neondatabase/serverless"

function getConnectionString(): string | undefined {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.DATABASE_URL_UNPOOLED ||
    process.env.POSTGRES_URL_NON_POOLING ||
    process.env.POSTGRES_PRISMA_URL
  )
}

let _sql: ReturnType<typeof neon> | null = null

function getSQL() {
  if (!_sql) {
    const connectionString = getConnectionString()
    if (!connectionString) {
      throw new Error(
        "Database connection is not available. Please check that Neon integration is properly configured.",
      )
    }
    _sql = neon(connectionString)
  }
  return _sql
}

export const sql = new Proxy((() => {}) as any, {
  apply(target, thisArg, args) {
    return getSQL()(...(args as [TemplateStringsArray, ...any[]]))
  },
  get(target, prop) {
    const sqlInstance = getSQL()
    const value = sqlInstance[prop as keyof typeof sqlInstance]
    if (typeof value === "function") {
      return value.bind(sqlInstance)
    }
    return value
  },
}) as ReturnType<typeof neon>

// Типы
export type Admin = {
  id: string
  email: string
  password: string
  name: string
  createdAt: Date
  updatedAt: Date
}

export type Product = {
  id: string
  name: string
  nameEn: string | null
  description: string
  descriptionEn: string | null
  price: number
  category: string
  imageUrl: string
  images: string[]
  inStock: boolean
  featured: boolean
  createdAt: Date
  updatedAt: Date
}

export type ActionLog = {
  id: string
  action: string
  entityType: string
  entityId: string
  adminId: string
  details: string | null
  createdAt: Date
}

export type Category = {
  id: string
  name: string
  nameEn: string | null
  slug: string
  createdAt: Date
  updatedAt: Date
}

export type InteractiveRoom = {
  id: string
  name: string // renamed from title to match DB schema
  nameEn: string | null // renamed from titleEn to match DB schema
  imageUrl: string
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export type RoomHotspot = {
  id: string
  roomId: string
  productId: string
  xPosition: number // renamed from positionX to match DB schema (x_position)
  yPosition: number // renamed from positionY to match DB schema (y_position)
  createdAt: Date
  updatedAt: Date
}

export async function isDatabaseInitialized(): Promise<boolean> {
  try {
    const connectionString = getConnectionString()
    if (!connectionString) {
      console.log("[v0] No database connection string available")
      return false
    }

    // Эти таблицы будут созданы при следующей инициализации
    await sql`SELECT 1 FROM admins LIMIT 1`
    await sql`SELECT 1 FROM categories LIMIT 1`
    await sql`SELECT 1 FROM products LIMIT 1`
    await sql`SELECT 1 FROM action_logs LIMIT 1`
    await sql`SELECT 1 FROM interactive_rooms LIMIT 1`
    await sql`SELECT 1 FROM room_hotspots LIMIT 1`

    return true
  } catch (error) {
    console.error("[v0] Database initialization check failed:", error)
    return false
  }
}
