import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { HeroManager } from "@/components/admin/hero-manager"

export default async function HeroPage() {
  const session = await getSession()
  if (!session) {
    redirect("/admin/login")
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Управление Hero Секция</h1>
        <p className="text-muted-foreground mt-2">Управлявайте изображението или видеото в hero секцията</p>
      </div>

      <HeroManager />
    </div>
  )
}
