import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"

export async function POST(request: NextRequest) {
  console.log("[v0] Upload API called")

  try {
    // Check authentication
    const session = await getSession()
    console.log("[v0] Session check:", session ? "authenticated" : "not authenticated")

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get("file") as File
    console.log("[v0] File from formData:", file?.name, file?.type, file?.size)

    if (!file) {
      console.log("[v0] No file in formData")
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    // Validate file type
    const isImage = file.type.startsWith("image/")
    const isVideo = file.type.startsWith("video/")
    console.log("[v0] File validation - isImage:", isImage, "isVideo:", isVideo)

    if (!isImage && !isVideo) {
      console.log("[v0] Invalid file type:", file.type)
      return NextResponse.json({ error: "Invalid file type. Only images and videos are allowed" }, { status: 400 })
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const base64 = buffer.toString("base64")
    const dataUrl = `data:${file.type};base64,${base64}`
    console.log("[v0] File converted to base64 Data URL, size:", dataUrl.length)

    // Return Data URL
    console.log("[v0] Returning Data URL")

    return NextResponse.json({ url: dataUrl, filename: file.name })
  } catch (error) {
    console.error("[v0] Upload error:", error)
    return NextResponse.json({ error: "Failed to upload file" }, { status: 500 })
  }
}
