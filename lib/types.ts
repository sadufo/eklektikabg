export interface Product {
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

export interface Category {
  id: string
  name: string
  nameEn: string | null
  slug: string
  createdAt: Date
  updatedAt: Date
}

export interface Admin {
  id: string
  email: string
  password: string
  name: string
  createdAt: Date
  updatedAt: Date
}

export interface ActionLog {
  id: string
  action: string
  entityType: string
  entityId: string
  adminId: string
  details: string | null
  createdAt: Date
}

export interface InteractiveRoom {
  id: string
  name: string // renamed from title to match DB schema
  nameEn: string | null // renamed from titleEn to match DB schema
  imageUrl: string
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export type InteractiveRoomType = InteractiveRoom

export interface RoomHotspot {
  id: string
  roomId: string
  productId: string
  xPosition: number // renamed from positionX to match DB schema (x_position)
  yPosition: number // renamed from positionY to match DB schema (y_position)
  createdAt: Date
  product?: {
    id: string
    name: string
    nameEn: string | null
    price: number
    imageUrl: string
  }
}
