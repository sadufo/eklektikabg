"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import type { InteractiveRoom, RoomHotspot, Product } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Trash2, Plus } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface InteractiveRoomManagerProps {
  room: InteractiveRoom | null
  hotspots: RoomHotspot[]
  products: Product[]
}

export function InteractiveRoomManager({
  room: initialRoom,
  hotspots: initialHotspots,
  products,
}: InteractiveRoomManagerProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const [roomData, setRoomData] = useState({
    imageUrl: initialRoom?.imageUrl || "",
  })

  const [hotspots, setHotspots] = useState(initialHotspots)
  const [addingHotspot, setAddingHotspot] = useState(false)
  const [newHotspot, setNewHotspot] = useState({
    productId: "",
    xPosition: 50,
    yPosition: 50,
  })

  const handleCreateRoom = async () => {
    if (!roomData.imageUrl) {
      setError("Please provide an image URL")
      return
    }

    setError("")
    setSuccess("")
    setLoading(true)

    try {
      const response = await fetch("/api/interactive-room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Interactive Room",
          nameEn: "Interactive Room",
          imageUrl: roomData.imageUrl,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "Failed to create room")
        return
      }

      setSuccess("Room created successfully!")
      setTimeout(() => {
        router.refresh()
      }, 1000)
    } catch (err) {
      setError("An error occurred. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateRoom = async () => {
    if (!initialRoom) return

    setError("")
    setSuccess("")
    setLoading(true)

    try {
      const response = await fetch("/api/interactive-room", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: initialRoom.id,
          name: initialRoom.name,
          nameEn: initialRoom.nameEn,
          imageUrl: roomData.imageUrl,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "Failed to update room")
        return
      }

      setSuccess("Room updated successfully!")
      router.refresh()
    } catch (err) {
      setError("An error occurred. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleAddHotspot = async () => {
    if (!initialRoom || !newHotspot.productId) {
      setError("Please select a product")
      return
    }

    setError("")
    setSuccess("")
    setLoading(true)

    try {
      const response = await fetch("/api/interactive-room/hotspots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId: initialRoom.id,
          ...newHotspot,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "Failed to add hotspot")
        return
      }

      setSuccess("Hotspot added successfully!")
      setAddingHotspot(false)
      setNewHotspot({ productId: "", xPosition: 50, yPosition: 50 })
      router.refresh()
    } catch (err) {
      setError("An error occurred. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteHotspot = async (id: string) => {
    if (!confirm("Are you sure you want to delete this hotspot?")) {
      return
    }

    setError("")
    setSuccess("")

    try {
      const response = await fetch(`/api/interactive-room/hotspots/${id}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        const data = await response.json()
        setError(data.error || "Failed to delete hotspot")
        return
      }

      setSuccess("Hotspot deleted successfully!")
      router.refresh()
    } catch (err) {
      setError("An error occurred. Please try again.")
    }
  }

  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!addingHotspot) return

    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100

    setNewHotspot((prev) => ({
      ...prev,
      xPosition: Math.round(x * 100) / 100,
      yPosition: Math.round(y * 100) / 100,
    }))
  }

  if (!initialRoom) {
    return (
      <div className="space-y-6">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="bg-green-50 text-green-900 border-green-200">
            <AlertDescription>{success}</AlertDescription>
          </Alert>
        )}

        <div className="text-center py-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-2">No Interactive Room Found</h3>
          <p className="text-slate-600 mb-6">Create your first interactive room to get started</p>
        </div>

        <div className="space-y-4 max-w-2xl mx-auto">
          <div className="space-y-2">
            <Label htmlFor="imageUrl">Image URL *</Label>
            <Input
              id="imageUrl"
              type="url"
              value={roomData.imageUrl}
              onChange={(e) => setRoomData({ imageUrl: e.target.value })}
              disabled={loading}
              placeholder="https://example.com/room.jpg"
            />
            <p className="text-sm text-slate-500">Upload an image of your room and paste the URL here</p>
          </div>

          {roomData.imageUrl && (
            <div className="relative w-full aspect-[3/2] rounded-lg overflow-hidden bg-slate-100">
              <img
                src={roomData.imageUrl || "/placeholder.svg"}
                alt="Room preview"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <Button onClick={handleCreateRoom} disabled={loading || !roomData.imageUrl} className="w-full">
            {loading ? "Creating..." : "Create Interactive Room"}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Room Settings */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-slate-900">Room Settings</h3>

        <div className="space-y-2">
          <Label htmlFor="imageUrl">Image URL *</Label>
          <Input
            id="imageUrl"
            type="url"
            value={roomData.imageUrl}
            onChange={(e) => setRoomData({ imageUrl: e.target.value })}
            disabled={loading}
            placeholder="https://example.com/room.jpg"
          />
        </div>

        <Button onClick={handleUpdateRoom} disabled={loading}>
          {loading ? "Saving..." : "Update Room"}
        </Button>
      </div>

      {/* Interactive Preview */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-900">Hotspots ({hotspots.length})</h3>
          <Button
            onClick={() => setAddingHotspot(!addingHotspot)}
            variant={addingHotspot ? "destructive" : "default"}
            size="sm"
          >
            {addingHotspot ? (
              "Cancel"
            ) : (
              <>
                <Plus className="w-4 h-4 mr-2" />
                Add Hotspot
              </>
            )}
          </Button>
        </div>

        {addingHotspot && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-4">
            <p className="text-sm text-blue-900">Click on the image below to place a hotspot</p>

            <div className="space-y-2">
              <Label>Select Product *</Label>
              <Select
                value={newHotspot.productId}
                onValueChange={(value) => setNewHotspot((prev) => ({ ...prev, productId: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose a product" />
                </SelectTrigger>
                <SelectContent>
                  {products.map((product) => (
                    <SelectItem key={product.id} value={product.id}>
                      {product.name} - {Number(product.price).toFixed(2)} лв
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>X Position (%)</Label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={newHotspot.xPosition}
                  onChange={(e) => setNewHotspot((prev) => ({ ...prev, xPosition: Number.parseFloat(e.target.value) }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Y Position (%)</Label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={newHotspot.yPosition}
                  onChange={(e) => setNewHotspot((prev) => ({ ...prev, yPosition: Number.parseFloat(e.target.value) }))}
                />
              </div>
            </div>

            <Button onClick={handleAddHotspot} disabled={loading || !newHotspot.productId} className="w-full">
              Add Hotspot
            </Button>
          </div>
        )}

        <div
          className={`relative w-full aspect-[3/2] rounded-lg overflow-hidden bg-slate-100 ${addingHotspot ? "cursor-crosshair" : ""}`}
          onClick={handleImageClick}
        >
          <img src={roomData.imageUrl || "/placeholder.svg"} alt="Room" className="w-full h-full object-cover" />

          {/* Existing hotspots */}
          {hotspots.map((hotspot) => (
            <div
              key={hotspot.id}
              className="absolute w-8 h-8 -ml-4 -mt-4"
              style={{
                left: `${hotspot.xPosition}%`,
                top: `${hotspot.yPosition}%`,
              }}
            >
              <div className="relative">
                <div className="w-8 h-8 rounded-full bg-blue-600 border-4 border-white shadow-lg" />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleDeleteHotspot(hotspot.id)
                  }}
                  className="absolute -top-2 -right-2 w-5 h-5 bg-red-600 rounded-full flex items-center justify-center hover:bg-red-700 transition-colors"
                  aria-label="Delete hotspot"
                >
                  <Trash2 className="w-3 h-3 text-white" />
                </button>
              </div>
            </div>
          ))}

          {/* New hotspot preview */}
          {addingHotspot && newHotspot.productId && (
            <div
              className="absolute w-8 h-8 -ml-4 -mt-4 rounded-full bg-green-600 border-4 border-white shadow-lg animate-pulse"
              style={{
                left: `${newHotspot.xPosition}%`,
                top: `${newHotspot.yPosition}%`,
              }}
            />
          )}
        </div>

        {/* Hotspots list */}
        {hotspots.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-medium text-slate-900">Current Hotspots:</h4>
            <div className="space-y-2">
              {hotspots.map((hotspot) => (
                <div key={hotspot.id} className="flex items-center justify-between bg-slate-50 p-3 rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium text-slate-900">{hotspot.product?.name}</p>
                    <p className="text-sm text-slate-600">
                      Position: X: {hotspot.xPosition.toFixed(2)}%, Y: {hotspot.yPosition.toFixed(2)}%
                    </p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => handleDeleteHotspot(hotspot.id)}>
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
