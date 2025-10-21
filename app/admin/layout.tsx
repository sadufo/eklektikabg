import type React from "react"
import type { Metadata } from "next"
import { AuthProvider } from "@/components/admin/auth-provider"
import { AdminNav } from "@/components/admin/admin-nav"

export const metadata: Metadata = {
  title: "Admin Panel - Furniture Store",
  description: "Manage your furniture store",
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-slate-50">
        <AdminNav />
        <main className="container mx-auto py-6 px-4">{children}</main>
      </div>
    </AuthProvider>
  )
}
