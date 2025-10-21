import { NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { sql } from "@/lib/db"
import type { Admin } from "@/lib/db"

export async function GET() {
  try {
    const session = await getSession()

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const admins = await sql<Admin[]>`
      SELECT id, email, name, created_at as "createdAt"
      FROM admins
      WHERE id = ${session.adminId}
      LIMIT 1
    `

    if (admins.length === 0) {
      return NextResponse.json({ error: "Admin not found" }, { status: 404 })
    }

    return NextResponse.json({ admin: admins[0] })
  } catch (error) {
    console.error("[v0] Get session error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
