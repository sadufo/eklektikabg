import { sql } from "@/lib/db"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Package, TrendingUp, Eye, AlertCircle } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

async function getDashboardStats() {
  try {
    const [totalProducts, inStockProducts, featuredProducts, recentLogsResult] = await Promise.all([
      sql`SELECT COUNT(*)::int as count FROM products`,
      sql`SELECT COUNT(*)::int as count FROM products WHERE in_stock = true`,
      sql`SELECT COUNT(*)::int as count FROM products WHERE featured = true`,
      sql`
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
        LIMIT 10
      `,
    ])

    const recentLogs = recentLogsResult.map((log: any) => ({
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

    return {
      totalProducts: totalProducts[0].count,
      inStockProducts: inStockProducts[0].count,
      outOfStockProducts: totalProducts[0].count - inStockProducts[0].count,
      featuredProducts: featuredProducts[0].count,
      recentLogs,
    }
  } catch (error) {
    console.log("[v0] Database not initialized - returning empty stats")
    return {
      totalProducts: 0,
      inStockProducts: 0,
      outOfStockProducts: 0,
      featuredProducts: 0,
      recentLogs: [],
    }
  }
}

export default async function AdminDashboard() {
  const stats = await getDashboardStats()

  const statCards = [
    {
      title: "Total Products",
      value: stats.totalProducts,
      icon: Package,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      title: "In Stock",
      value: stats.inStockProducts,
      icon: TrendingUp,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      title: "Out of Stock",
      value: stats.outOfStockProducts,
      icon: AlertCircle,
      color: "text-red-600",
      bgColor: "bg-red-50",
    },
    {
      title: "Featured",
      value: stats.featuredProducts,
      icon: Eye,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
        <Link href="/admin/products/new">
          <Button>Add New Product</Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">{stat.title}</CardTitle>
                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                  <Icon className={`w-4 h-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-900">{stat.value}</div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {stats.recentLogs.length === 0 ? (
            <p className="text-sm text-slate-500">No recent activity</p>
          ) : (
            <div className="space-y-3">
              {stats.recentLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start gap-3 text-sm border-b border-slate-100 pb-3 last:border-0"
                >
                  <div
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      log.action === "CREATE"
                        ? "bg-green-100 text-green-700"
                        : log.action === "UPDATE"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-red-100 text-red-700"
                    }`}
                  >
                    {log.action}
                  </div>
                  <div className="flex-1">
                    <p className="text-slate-900">
                      <span className="font-medium">{log.admin.name}</span> {log.action.toLowerCase()}d product{" "}
                      <span className="font-medium">{log.product?.name || "Unknown"}</span>
                    </p>
                    <p className="text-slate-500 text-xs mt-1">{new Date(log.createdAt).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
