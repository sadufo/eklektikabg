import { NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { hashPassword } from "@/lib/auth"

export async function GET() {
  try {
    // Создаем новый хеш для пароля Admin123!
    const newPassword = "Admin123!"
    const hashedPassword = await hashPassword(newPassword)

    console.log("[v0] Generated new hash for password:", newPassword)
    console.log("[v0] New hash:", hashedPassword)

    // Обновляем пароль администратора в базе данных
    await sql`
      UPDATE admins 
      SET password = ${hashedPassword}, 
          updated_at = NOW()
      WHERE email = 'admin@furniture.bg'
    `

    console.log("[v0] Admin password updated successfully")

    return NextResponse.json({
      success: true,
      message: "Admin password has been reset to: Admin123!",
      email: "admin@furniture.bg",
      newHash: hashedPassword,
    })
  } catch (error) {
    console.error("[v0] Error resetting admin password:", error)
    return NextResponse.json({ error: "Failed to reset admin password" }, { status: 500 })
  }
}
