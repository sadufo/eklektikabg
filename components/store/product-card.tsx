"use client"

import type { Product } from "@/lib/types"
import Link from "next/link"
import Image from "next/image"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useState } from "react"

export function ProductCard({ product }: { product: Product }) {
  const [isContactModalOpen, setIsContactModalOpen] = useState(false)

  const handleOpenModal = () => {
    console.log("[v0] Opening contact modal for product:", product.name)
    setIsContactModalOpen(true)
  }

  const handleCloseModal = () => {
    console.log("[v0] Closing contact modal")
    setIsContactModalOpen(false)
  }

  console.log("[v0] ProductCard render - isContactModalOpen:", isContactModalOpen)

  return (
    <>
      <div className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 border border-slate-100 h-full flex flex-col">
        <Link href={`/products/${product.id}`} className="group">
          <div className="relative aspect-[4/3] overflow-hidden bg-slate-50">
            <Image
              src={product.imageUrl || "/placeholder.svg?height=400&width=600&query=furniture"}
              alt={product.name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
            {!product.inStock && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <Badge variant="destructive" className="text-lg px-4 py-2">
                  Изчерпано
                </Badge>
              </div>
            )}
          </div>
        </Link>
        <div className="p-6 flex flex-col flex-1">
          <div className="mb-3">
            <Badge variant="secondary" className="text-xs bg-slate-100 text-slate-700 hover:bg-slate-200">
              {product.category}
            </Badge>
          </div>
          <Link href={`/products/${product.id}`}>
            <h3 className="text-lg font-semibold text-slate-900 mb-2 hover:text-slate-700 transition-colors line-clamp-1">
              {product.name}
            </h3>
          </Link>
          <p className="text-slate-600 text-sm mb-4 line-clamp-2 flex-1 min-h-[2.5rem]">{product.description}</p>
          <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-100">
            <span className="text-2xl font-bold text-slate-900">{Number(product.price).toFixed(2)} лв</span>
            <Link href={`/products/${product.id}`}>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="hover:bg-slate-900 hover:text-white hover:border-slate-900 transition-colors bg-transparent"
              >
                Детайли
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Removed ContactModal component as it's no longer needed */}
    </>
  )
}
