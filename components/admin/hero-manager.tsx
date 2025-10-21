"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"

interface HeroSettings {
  mediaType: "image" | "video"
  mediaUrl: string
}

export function HeroManager() {
  const [settings, setSettings] = useState<HeroSettings>({
    mediaType: "image",
    mediaUrl: "",
  })
  const [sourceType, setSourceType] = useState<"url" | "file">("url")
  const [uploading, setUploading] = useState(false)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    // Fetch current settings
    fetch("/api/hero")
      .then((res) => res.json())
      .then((data) => {
        setSettings({
          mediaType: data.mediaType === "video" ? "video" : "image",
          mediaUrl: data.mediaUrl ? String(data.mediaUrl) : "",
        })
      })
      .catch((err) => console.error("[v0] Failed to fetch hero settings:", err))
  }, [])

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log("[v0] handleFileUpload triggered")
    const file = e.target.files?.[0]
    console.log("[v0] Selected file:", file?.name, file?.type, file?.size)

    if (!file) {
      console.log("[v0] No file selected")
      return
    }

    const isImage = file.type.startsWith("image/")
    const isVideo = file.type.startsWith("video/")
    console.log("[v0] File type check - isImage:", isImage, "isVideo:", isVideo)

    if (!isImage && !isVideo) {
      console.log("[v0] Invalid file type:", file.type)
      toast({
        title: "Грешка",
        description: "Моля, изберете изображение или видео файл",
        variant: "destructive",
      })
      return
    }

    setUploading(true)
    console.log("[v0] Starting file upload...")

    try {
      const formData = new FormData()
      formData.append("file", file)
      console.log("[v0] FormData created, sending to /api/upload")

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      console.log("[v0] Upload response status:", response.status)

      if (!response.ok) {
        const errorText = await response.text()
        console.error("[v0] Upload failed:", errorText)
        throw new Error("Failed to upload file")
      }

      const data = await response.json()
      console.log("[v0] Upload successful, URL:", data.url)

      setSettings({
        mediaType: isVideo ? "video" : "image",
        mediaUrl: data.url ? String(data.url) : "",
      })

      toast({
        title: "Успешно качване",
        description: "Файлът е качен успешно",
      })
    } catch (error) {
      console.error("[v0] Upload error:", error)
      toast({
        title: "Грешка",
        description: "Неуспешно качване на файла",
        variant: "destructive",
      })
    } finally {
      setUploading(false)
      console.log("[v0] Upload process finished")
    }
  }

  const handleSave = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/hero", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      })

      if (!response.ok) throw new Error("Failed to save settings")

      toast({
        title: "Успешно запазено",
        description: "Hero настройките са актуализирани",
      })
    } catch (error) {
      toast({
        title: "Грешка",
        description: "Неуспешно запазване на настройките",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Hero Медия</CardTitle>
        <CardDescription>Изберете изображение или видео за hero секцията</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label>Тип медия</Label>
          <div className="flex gap-4">
            <Button
              type="button"
              variant={settings.mediaType === "image" ? "default" : "outline"}
              onClick={() => setSettings({ ...settings, mediaType: "image" })}
            >
              Изображение
            </Button>
            <Button
              type="button"
              variant={settings.mediaType === "video" ? "default" : "outline"}
              onClick={() => setSettings({ ...settings, mediaType: "video" })}
            >
              Видео
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Източник</Label>
          <div className="flex gap-4">
            <Button
              type="button"
              variant={sourceType === "url" ? "default" : "outline"}
              onClick={() => setSourceType("url")}
            >
              URL адрес
            </Button>
            <Button
              type="button"
              variant={sourceType === "file" ? "default" : "outline"}
              onClick={() => setSourceType("file")}
            >
              Качи файл
            </Button>
          </div>
        </div>

        {sourceType === "url" ? (
          <div className="space-y-2">
            <Label htmlFor="mediaUrl">URL на {settings.mediaType === "image" ? "изображението" : "видеото"}</Label>
            <Input
              id="mediaUrl"
              type="url"
              placeholder={
                settings.mediaType === "image" ? "https://example.com/image.jpg" : "https://www.youtube.com/watch?v=..."
              }
              value={settings.mediaUrl}
              onChange={(e) => setSettings({ ...settings, mediaUrl: e.target.value })}
            />
            <p className="text-sm text-muted-foreground">
              Въведете пълен URL адрес на {settings.mediaType === "image" ? "изображението" : "видеото"}. За YouTube
              видео използвайте обикновен линк (напр. https://www.youtube.com/watch?v=...)
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <Label htmlFor="fileUpload">Качи {settings.mediaType === "image" ? "изображение" : "видео"}</Label>
            <input
              id="fileUpload"
              type="file"
              accept={settings.mediaType === "image" ? "image/*" : "video/*"}
              onChange={handleFileUpload}
              disabled={uploading}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            />
            <p className="text-sm text-muted-foreground">
              {uploading
                ? "Качване..."
                : `Изберете ${settings.mediaType === "image" ? "изображение" : "видео"} файл от компютъра`}
            </p>
          </div>
        )}

        {settings.mediaUrl && (
          <div className="space-y-2">
            <Label>Преглед</Label>
            <div className="relative aspect-video w-full max-w-2xl overflow-hidden rounded-lg border">
              {settings.mediaType === "video" ? (
                <video src={settings.mediaUrl} controls className="w-full h-full object-cover" />
              ) : (
                <img
                  src={settings.mediaUrl || "/placeholder.svg"}
                  alt="Hero preview"
                  className="w-full h-full object-cover"
                />
              )}
            </div>
          </div>
        )}

        <Button onClick={handleSave} disabled={loading || uploading}>
          {loading ? "Запазване..." : "Запази промените"}
        </Button>
      </CardContent>
    </Card>
  )
}
