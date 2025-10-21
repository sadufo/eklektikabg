"use client"

import { useState } from "react"
import Link from "next/link"
import type { InteractiveRoom, RoomHotspot } from "@/lib/types"
import { X, ChevronLeft, ChevronRight } from "lucide-react"

interface InteractiveRoomSliderProps {
  rooms: InteractiveRoom[]
  hotspotsByRoom: Record<string, RoomHotspot[]>
}

export function InteractiveRoomSlider({ rooms, hotspotsByRoom }: InteractiveRoomSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedHotspot, setSelectedHotspot] = useState<RoomHotspot | null>(null)

  if (!rooms || rooms.length === 0) {
    return null
  }

  const currentRoom = rooms[currentIndex]
  const currentHotspots = hotspotsByRoom[currentRoom.id] || []

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev === 0 ? rooms.length - 1 : prev - 1))
    setSelectedHotspot(null)
  }

  const goToNext = () => {
    setCurrentIndex((prev) => (prev === rooms.length - 1 ? 0 : prev + 1))
    setSelectedHotspot(null)
  }

  return (
    <section className="py-16 bg-slate-50">
      <div className="w-full px-4 md:px-8 lg:px-12">
        <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden shadow-2xl bg-white">
          <img
            src={currentRoom.imageUrl || "/placeholder.svg"}
            alt="Interactive room"
            className="w-full h-full object-cover"
          />

          {/* Hotspots */}
          {currentHotspots.map((hotspot) => (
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

          {selectedHotspot && selectedHotspot.product && (
            <>
              {/* Backdrop */}
              <div className="absolute inset-0 bg-black/20 z-20" onClick={() => setSelectedHotspot(null)} />

              <div
                className="absolute z-30 w-[90vw] max-w-sm md:w-80 lg:w-96"
                style={{
                  left: "50%",
                  top: "50%",
                  transform: "translate(-50%, -50%)",
                }}
              >
                <div className="bg-white rounded-xl shadow-2xl overflow-hidden border-2 border-slate-100">
                  {/* Close button */}
                  <button
                    type="button"
                    onClick={() => setSelectedHotspot(null)}
                    className="absolute top-3 right-3 z-10 p-2 bg-white hover:bg-slate-50 rounded-full shadow-lg transition-all border border-slate-200"
                    aria-label="Close"
                  >
                    <X className="w-5 h-5 text-slate-700" />
                  </button>

                  {/* Product image */}
                  <div className="relative w-full h-48 md:h-56 bg-slate-50">
                    <img
                      src={selectedHotspot.product.imageUrl || "/placeholder.svg"}
                      alt={selectedHotspot.product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Product info */}
                  <div className="p-6 space-y-4 bg-gradient-to-b from-white to-slate-50/30">
                    <div>
                      <h3 className="font-bold text-slate-900 text-xl leading-tight mb-1 text-balance">
                        {selectedHotspot.product.name}
                      </h3>
                      {selectedHotspot.product.nameEn && (
                        <p className="text-sm text-slate-500 mb-3 text-balance">{selectedHotspot.product.nameEn}</p>
                      )}
                      <p className="text-2xl font-bold text-slate-900 mt-2">
                        {Number(selectedHotspot.product.price).toFixed(2)} лв
                      </p>
                    </div>

                    <Link
                      href={`/products/${selectedHotspot.productId}`}
                      className="block w-full text-center bg-slate-900 text-white py-3 px-4 rounded-lg hover:bg-slate-800 transition-colors font-semibold shadow-sm"
                      onClick={() => setSelectedHotspot(null)}
                    >
                      Виж детайли
                    </Link>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Navigation buttons - only show if more than one room */}
          {rooms.length > 1 && (
            <>
              <button
                type="button"
                onClick={goToPrevious}
                className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white p-3 rounded-full shadow-lg transition-all z-10"
                aria-label="Previous room"
              >
                <ChevronLeft className="w-6 h-6 text-slate-900" />
              </button>

              <button
                type="button"
                onClick={goToNext}
                className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white p-3 rounded-full shadow-lg transition-all z-10"
                aria-label="Next room"
              >
                <ChevronRight className="w-6 h-6 text-slate-900" />
              </button>

              {/* Dots indicator */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
                {rooms.map((_, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => {
                      setCurrentIndex(index)
                      setSelectedHotspot(null)
                    }}
                    className={`w-2 h-2 rounded-full transition-all ${
                      index === currentIndex ? "bg-white w-8" : "bg-white/50 hover:bg-white/75"
                    }`}
                    aria-label={`Go to room ${index + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        <div className="mt-6 text-center">
          <p className="text-sm text-slate-600">
            Кликнете на черните точки, за да разгледате продуктите
            {rooms.length > 1 && ` • ${currentIndex + 1} от ${rooms.length}`}
          </p>
        </div>
      </div>
    </section>
  )
}
