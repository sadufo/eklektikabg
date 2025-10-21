import { sql } from "./db"

export async function logAction({
  adminId,
  action,
  entityType,
  entityId,
  details,
}: {
  adminId: string
  action: "CREATE" | "UPDATE" | "DELETE"
  entityType: "PRODUCT" | "CATEGORY" | "ROOM" | "HOTSPOT"
  entityId: string
  details?: string
}) {
  try {
    await sql`
      INSERT INTO action_logs (id, admin_id, action, entity_type, entity_id, details, created_at)
      VALUES (
        ${`log-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`},
        ${adminId},
        ${action},
        ${entityType},
        ${entityId},
        ${details || null},
        NOW()
      )
    `
  } catch (error) {
    console.error("[v0] Failed to log action:", error)
  }
}
