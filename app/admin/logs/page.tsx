import { sql } from "@/lib/db"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

async function getActivityLogs() {
  const result = await sql`
    SELECT 
      al.id, 
      al.admin_id as "adminId", 
      al.entity_id as "entityId",
      al.entity_type as "entityType",
      al.action, 
      al.details, 
      al.created_at as "createdAt",
      a.name as admin_name, 
      a.email as admin_email,
      p.name as product_name
    FROM action_logs al
    LEFT JOIN admins a ON al.admin_id = a.id
    LEFT JOIN products p ON al.entity_id = p.id AND al.entity_type = 'PRODUCT'
    ORDER BY al.created_at DESC
    LIMIT 100
  `

  return result.map((log: any) => ({
    id: log.id,
    adminId: log.adminId,
    entityId: log.entityId,
    entityType: log.entityType,
    action: log.action,
    details: log.details,
    createdAt: log.createdAt,
    admin: {
      name: log.admin_name,
      email: log.admin_email,
    },
    product: log.product_name ? { name: log.product_name } : null,
  }))
}

export default async function ActivityLogsPage() {
  const logs = await getActivityLogs()

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-slate-900">Activity Logs</h1>

      <Card>
        <CardHeader>
          <CardTitle>Recent Actions ({logs.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {logs.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-8">No activity logs yet</p>
          ) : (
            <div className="space-y-3">
              {logs.map((log) => (
                <div key={log.id} className="flex items-start gap-4 border-b border-slate-100 pb-3 last:border-0">
                  <Badge
                    variant={
                      log.action === "CREATE" ? "default" : log.action === "UPDATE" ? "secondary" : "destructive"
                    }
                    className="mt-1"
                  >
                    {log.action}
                  </Badge>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-900">
                      <span className="font-medium">{log.admin.name}</span> {log.action.toLowerCase()}d product{" "}
                      <span className="font-medium">{log.product?.name || "Unknown"}</span>
                    </p>
                    {log.details && <p className="text-xs text-slate-500 mt-1">{log.details}</p>}
                    <p className="text-xs text-slate-400 mt-1">{new Date(log.createdAt).toLocaleString("bg-BG")}</p>
                  </div>
                  <div className="text-xs text-slate-500 whitespace-nowrap">{log.admin.email}</div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
