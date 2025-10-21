"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import type { InteractiveRoom, RoomHotspot, Product } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Trash2, Plus, Edit, Eye, EyeOff } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface InteractiveRoomsManagerProps {
  rooms: Array<{ room: InteractiveRoom; hotspots: RoomHotspot[] }>
  products: Product[]
}

export function InteractiveRoomsManager({ rooms: initialRooms, products }: InteractiveRoomsManagerProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [editingRoomId, setEditingRoomId] = useState<string | null>(null)
  const [creatingRoom, setCreatingRoom] = useState(false)

  const [newRoomData, setNewRoomData] = useState({
    imageUrl: "",
  })

  const handleCreateRoom = async () => {
    if (!newRoomData.imageUrl) {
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
          imageUrl: newRoomData.imageUrl,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "Failed to create room")
        return
      }

      setSuccess("Room created successfully!")
      setCreatingRoom(false)
      setNewRoomData({ imageUrl: "" })
      setTimeout(() => {
        router.refresh()
      }, 1000)
    } catch (err) {
      setError("An error occurred. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteRoom = async (roomId: string) => {
    if (!confirm("Are you sure you want to delete this room? All hotspots will be deleted as well.")) {
      return
    }

    setError("")
    setSuccess("")

    try {
      const response = await fetch(`/api/interactive-room/${roomId}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        const data = await response.json()
        setError(data.error || "Failed to delete room")
        return
      }

      setSuccess("Room deleted successfully!")
      router.refresh()
    } catch (err) {
      setError("An error occurred. Please try again.")
    }
  }

  const handleToggleActive = async (roomId: string, currentStatus: boolean) => {
    setError("")
    setSuccess("")

    try {
      const response = await fetch("/api/interactive-room", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: roomId,
          isActive: !currentStatus,
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        setError(data.error || "Failed to update room status")
        return
      }

      setSuccess(`Room ${!currentStatus ? "activated" : "deactivated"} successfully!`)
      router.refresh()
    } catch (err) {
      setError("An error occurred. Please try again.")
    }
  }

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

      {/* Create New Room Button */}
      <div className="flex justify-end">
        <Button onClick={() => setCreatingRoom(!creatingRoom)} variant={creatingRoom ? "outline" : "default"}>
          {creatingRoom ? (
            "Cancel"
          ) : (
            <>
              <Plus className="w-4 h-4 mr-2" />
              Add New Room
            </>
          )}
        </Button>
      </div>

      {/* Create Room Form */}
      {creatingRoom && (
        <Card className="border-2 border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle>Create New Interactive Room</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="new-imageUrl">Image URL *</Label>
              <Input
                id="new-imageUrl"
                type="url"
                value={newRoomData.imageUrl}
                onChange={(e) => setNewRoomData({ imageUrl: e.target.value })}
                disabled={loading}
                placeholder="https://example.com/room.jpg"
              />
              <p className="text-sm text-slate-600">Upload an image and paste the URL here</p>
            </div>

            {newRoomData.imageUrl && (
              <div className="relative w-full aspect-[3/2] rounded-lg overflow-hidden bg-slate-100">
                <img
                  src={newRoomData.imageUrl || "/placeholder.svg"}
                  alt="Room preview"
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <Button onClick={handleCreateRoom} disabled={loading || !newRoomData.imageUrl} className="w-full">
              {loading ? "Creating..." : "Create Room"}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Rooms List */}
      {initialRooms.length === 0 ? (
        <div className="text-center py-12 bg-slate-50 rounded-lg">
          <p className="text-slate-600">No interactive rooms yet. Create your first one!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {initialRooms.map(({ room, hotspots }) => (
            <RoomCard
              key={room.id}
              room={room}
              hotspots={hotspots}
              products={products}
              isEditing={editingRoomId === room.id}
              onEdit={() => setEditingRoomId(editingRoomId === room.id ? null : room.id)}
              onDelete={() => handleDeleteRoom(room.id)}
              onToggleActive={() => handleToggleActive(room.id, room.isActive)}
            />
          ))}
        </div>
      )}
    </div>
  )
}

interface RoomCardProps {
  room: InteractiveRoom
  hotspots: RoomHotspot[]
  products: Product[]
  isEditing: boolean
  onEdit: () => void
  onDelete: () => void
  onToggleActive: () => void
}

function RoomCard({ room, hotspots, products, isEditing, onEdit, onDelete, onToggleActive }: RoomCardProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [imageUrl, setImageUrl] = useState(room.imageUrl)
  const [addingHotspot, setAddingHotspot] = useState(false)
  const [newHotspot, setNewHotspot] = useState({
    productId: "",
    xPosition: 50,
    yPosition: 50,
  })

  const handleUpdateImage = async () => {
    setError("")
    setLoading(true)

    try {
      const response = await fetch("/api/interactive-room", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: room.id,
          imageUrl,
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        setError(data.error || "Failed to update image")
        return
      }

      router.refresh()
    } catch (err) {
      setError("An error occurred. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleAddHotspot = async () => {
    console.log("[v0] handleAddHotspot called", { newHotspot, roomId: room.id })

    if (!newHotspot.productId) {
      setError("Please select a product")
      return
    }

    setError("")
    setLoading(true)

    try {
      const requestBody = {
        roomId: room.id,
        ...newHotspot,
      }

      console.log("[v0] Sending hotspot request:", requestBody)

      const response = await fetch("/api/interactive-room/hotspots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      })

      console.log("[v0] Hotspot response status:", response.status)

      const data = await response.json()
      console.log("[v0] Hotspot response data:", data)

      if (!response.ok) {
        setError(data.error || "Failed to add hotspot")
        return
      }

      setAddingHotspot(false)
      setNewHotspot({ productId: "", xPosition: 50, yPosition: 50 })
      router.refresh()
    } catch (err) {
      console.error("[v0] Hotspot error:", err)
      setError("An error occurred. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteHotspot = async (id: string) => {
    if (!confirm("Are you sure you want to delete this hotspot?")) {
      return
    }

    try {
      const response = await fetch(`/api/interactive-room/hotspots/${id}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        const data = await response.json()
        setError(data.error || "Failed to delete hotspot")
        return
      }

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

  return (
    <Card className={room.isActive ? "border-2 border-green-500" : ""}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CardTitle>Room #{room.id.slice(-8)}</CardTitle>
            {room.isActive && (
              <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded">Active</span>
            )}
            <span className="text-sm text-slate-500">{hotspots.length} hotspots</span>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={onToggleActive}>
              {room.isActive ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </Button>
            <Button variant="outline" size="sm" onClick={onEdit}>
              <Edit className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={onDelete}>
              <Trash2 className="w-4 h-4 text-red-600" />
            </Button>
          </div>
        </div>
      </CardHeader>

      {isEditing && (
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Image Update */}
          <div className="space-y-2">
            <Label>Image URL</Label>
            <div className="flex gap-2">
              <Input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                disabled={loading}
                placeholder="https://example.com/room.jpg"
              />
              <Button onClick={handleUpdateImage} disabled={loading || imageUrl === room.imageUrl}>
                Update
              </Button>
            </div>
          </div>

          {/* Hotspots Management */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold">Hotspots</h4>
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
                <p className="text-sm text-blue-900">Click on the image to place a hotspot</p>

                <div className="space-y-2">
                  <Label>Select Product</Label>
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
                      onChange={(e) =>
                        setNewHotspot((prev) => ({ ...prev, xPosition: Number.parseFloat(e.target.value) }))
                      }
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
                      onChange={(e) =>
                        setNewHotspot((prev) => ({ ...prev, yPosition: Number.parseFloat(e.target.value) }))
                      }
                    />
                  </div>
                </div>

                <Button onClick={handleAddHotspot} disabled={loading || !newHotspot.productId} className="w-full">
                  Add Hotspot
                </Button>
              </div>
            )}

            {/* Interactive Preview */}
            <div
              className={`relative w-full aspect-[3/2] rounded-lg overflow-hidden bg-slate-100 ${addingHotspot ? "cursor-crosshair" : ""}`}
              onClick={handleImageClick}
            >
              <img src={imageUrl || "/placeholder.svg"} alt="Room" className="w-full h-full object-cover" />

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
                    <div className="w-8 h-8 rounded-full bg-black/50 border-4 border-white shadow-lg" />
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

            {/* Hotspots List */}
            {hotspots.length > 0 && (
              <div className="space-y-2">
                <h5 className="font-medium text-sm">Current Hotspots:</h5>
                <div className="space-y-2">
                  {hotspots.map((hotspot) => (
                    <div key={hotspot.id} className="flex items-center justify-between bg-slate-50 p-2 rounded text-sm">
                      <div>
                        <p className="font-medium">{hotspot.product?.name}</p>
                        <p className="text-xs text-slate-600">
                          X: {hotspot.xPosition.toFixed(2)}%, Y: {hotspot.yPosition.toFixed(2)}%
                        </p>
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => handleDeleteHotspot(hotspot.id)}>
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      )}

      {!isEditing && (
        <CardContent>
          <div className="relative w-full aspect-[3/2] rounded-lg overflow-hidden bg-slate-100">
            <img src={room.imageUrl || "/placeholder.svg"} alt="Room" className="w-full h-full object-cover" />
            {hotspots.map((hotspot) => (
              <div
                key={hotspot.id}
                className="absolute w-6 h-6 -ml-3 -mt-3 rounded-full bg-black/50 border-2 border-white"
                style={{
                  left: `${hotspot.xPosition}%`,
                  top: `${hotspot.yPosition}%`,
                }}
              />
            ))}
          </div>
        </CardContent>
      )}
    </Card>
  )
}
