"use client"

import { useState } from "react"
import Link from "next/link"
import type { InteractiveRoom, RoomHotspot } from "@/lib/types"
import { X } from "lucide-react"

interface InteractiveRoomProps {
  room: InteractiveRoom
  hotspots: RoomHotspot[]
}

export function InteractiveRoomComponent({ room, hotspots }: InteractiveRoomProps) {
  const [selectedHotspot, setSelectedHotspot] = useState<RoomHotspot | null>(null)

  if (!room) {
    return null
  }

  return (
    <section className="py-16 bg-slate-50">
      <div className="w-full px-4 md:px-8 lg:px-12">
        <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden shadow-2xl bg-white">
          <img
            src={room.imageUrl || "/placeholder.svg"}
            alt="Interactive room"
            className="w-full h-full object-cover"
          />

          {/* Hotspots */}
          {hotspots.map((hotspot) => (
            <button
              key={hotspot.id}
              type="button"
              className="absolute w-10 h-10 -ml-5 -mt-5 rounded-full bg-black/50 border-4 border-white shadow-lg hover:scale-125 hover:bg-black/70 transition-all cursor-pointer z-10"
              style={{
                left: `${hotspot.xPosition}%`,
                top: `${hotspot.yPosition}%`,
              }}
              onClick={() => setSelectedHotspot(hotspot)}
              aria-label={`View ${hotspot.product?.name}`}
            />
          ))}

          {/* Product popup */}
          {selectedHotspot && selectedHotspot.product && (
            <div
              className="absolute bg-white rounded-lg shadow-2xl p-4 w-72 z-20 border border-slate-200"
              style={{
                left: `${Math.min(selectedHotspot.xPosition, 70)}%`,
                top: `${Math.min(selectedHotspot.yPosition, 70)}%`,
              }}
            >
              <button
                type="button"
                onClick={() => setSelectedHotspot(null)}
                className="absolute top-2 right-2 p-1 hover:bg-slate-100 rounded-full transition-colors"
                aria-label="Close"
              >
                <X className="w-4 h-4 text-slate-600" />
              </button>

              <div className="space-y-3">
                <div className="relative w-full h-40 rounded-lg overflow-hidden bg-slate-100">
                  <img
                    src={selectedHotspot.product.imageUrl || "/placeholder.svg"}
                    alt={selectedHotspot.product.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div>
                  <h3 className="font-semibold text-slate-900 text-lg leading-tight mb-1">
                    {selectedHotspot.product.name}
                  </h3>
                  {selectedHotspot.product.nameEn && (
                    <p className="text-sm text-slate-600 mb-2">{selectedHotspot.product.nameEn}</p>
                  )}
                  <p className="text-xl font-bold text-blue-600">
                    {Number(selectedHotspot.product.price).toFixed(2)} лв
                  </p>
                </div>

                <Link
                  href={`/products/${selectedHotspot.productId}`}
                  className="block w-full text-center bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                  onClick={() => setSelectedHotspot(null)}
                >
                  View Details
                </Link>
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 text-center">
          <p className="text-sm text-slate-600">Кликнете на черните точки, за да разгледате продуктите</p>
        </div>
      </div>
    </section>
  )
}
