import type { Category } from "@/lib/types"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export function Categories({ categories }: { categories: Category[] }) {
  if (categories.length === 0) {
    return null
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {categories.map((category) => (
        <Link key={category.id} href={`/products?category=${category.slug}`}>
          <Button
            variant="outline"
            className="w-full h-24 text-lg font-semibold hover:bg-slate-900 hover:text-white hover:border-slate-900 transition-all duration-300 bg-white border-slate-300"
          >
            {category.name}
          </Button>
        </Link>
      ))}
    </div>
  )
}
