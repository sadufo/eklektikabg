import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { verifyPassword, createToken, setSession } from "@/lib/auth"
import type { Admin } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    console.log("[v0] Login attempt for email:", email)

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 })
    }

    const admins = await sql<Admin[]>`
      SELECT * FROM admins WHERE email = ${email} LIMIT 1
    `

    console.log("[v0] Found admins:", admins.length)

    if (admins.length === 0) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    const admin = admins[0]
    console.log("[v0] Admin found:", admin.email)
    console.log("[v0] Input password length:", password.length)
    console.log("[v0] Stored hash:", admin.password)
    console.log("[v0] Hash starts with:", admin.password.substring(0, 7))

    // Verify password
    const isValid = await verifyPassword(password, admin.password)
    console.log("[v0] Password valid:", isValid)

    if (!isValid) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    // Create token
    const token = await createToken({
      adminId: admin.id,
      email: admin.email,
    })

    // Set session cookie
    await setSession(token)

    console.log("[v0] Login successful for:", admin.email)

    return NextResponse.json({
      success: true,
      admin: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
      },
    })
  } catch (error) {
    console.error("[v0] Login error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
