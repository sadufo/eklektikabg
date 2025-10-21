"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export function SortSelect() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const currentSort = searchParams.get("sortBy") || "newest"
  const category = searchParams.get("category")
  const featured = searchParams.get("featured")

  const handleSortChange = (value: string) => {
    const params = new URLSearchParams()

    if (category) params.set("category", category)
    if (featured) params.set("featured", featured)
    if (value !== "newest") params.set("sortBy", value)

    const queryString = params.toString()
    router.push(`/products${queryString ? `?${queryString}` : ""}`)
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-slate-600">Сортиране:</span>
      <Select value={currentSort} onValueChange={handleSortChange}>
        <SelectTrigger className="w-[180px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="newest">Най-нови</SelectItem>
          <SelectItem value="price-asc">Цена: ниска към висока</SelectItem>
          <SelectItem value="price-desc">Цена: висока към ниска</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}
