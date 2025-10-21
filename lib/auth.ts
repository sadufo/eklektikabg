import { compare, hash } from "bcryptjs"
import { SignJWT, jwtVerify } from "jose"
import { cookies } from "next/headers"
import { sql } from "@/lib/db"

const secret = new TextEncoder().encode(process.env.NEXTAUTH_SECRET || "your-secret-key-change-in-production")

export async function hashPassword(password: string) {
  return await hash(password, 12)
}

export async function verifyPassword(password: string, hashedPassword: string) {
  return await compare(password, hashedPassword)
}

export async function createToken(payload: { adminId: string; email: string }) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret)
}

export async function verifyToken(token: string) {
  try {
    const verified = await jwtVerify(token, secret)
    return verified.payload as { adminId: string; email: string }
  } catch (err) {
    return null
  }
}

export async function getSession() {
  const cookieStore = await cookies()
  const token = cookieStore.get("admin-token")

  if (!token) return null

  return await verifyToken(token.value)
}

export async function getServerSession() {
  const session = await getSession()

  if (!session) return null

  try {
    const result = await sql`
      SELECT id, email, name, created_at as "createdAt", updated_at as "updatedAt"
      FROM admins
      WHERE id = ${session.adminId}
      LIMIT 1
    `

    if (result.length === 0) return null

    return {
      id: result[0].id,
      email: result[0].email,
      name: result[0].name,
      createdAt: result[0].createdAt,
      updatedAt: result[0].updatedAt,
    }
  } catch (error) {
    console.error("[v0] Get server session error:", error)
    return null
  }
}

export async function setSession(token: string) {
  const cookieStore = await cookies()
  cookieStore.set("admin-token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: "/",
  })
}

export async function clearSession() {
  const cookieStore = await cookies()
  cookieStore.delete("admin-token")
}
