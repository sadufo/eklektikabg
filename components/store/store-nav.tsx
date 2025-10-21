import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Home, Package, Mail } from "lucide-react"

export function StoreNav() {
  return (
    <nav className="bg-white border-b border-slate-100 sticky top-0 z-50 shadow-sm backdrop-blur-sm bg-white/95">
      <div className="container mx-auto max-w-7xl px-4">
        <div className="flex items-center justify-between h-20">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative">
              {/* Logo icon - minimalist E */}
              <div className="w-10 h-10 bg-slate-900 rounded-lg flex items-center justify-center group-hover:bg-slate-800 transition-colors">
                <span className="text-white font-bold text-xl">E</span>
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-slate-900 tracking-wider leading-none">EKLEKTIKA</span>
              <span className="text-xs text-slate-500 tracking-widest uppercase">Furniture & Design</span>
            </div>
          </Link>

          <div className="flex items-center gap-1">
            <Link href="/">
              <Button variant="ghost" size="sm" className="text-slate-700 hover:text-slate-900 hover:bg-slate-50">
                <Home className="w-4 h-4 mr-2" />
                Начало
              </Button>
            </Link>
            <Link href="/products">
              <Button variant="ghost" size="sm" className="text-slate-700 hover:text-slate-900 hover:bg-slate-50">
                <Package className="w-4 h-4 mr-2" />
                Продукти
              </Button>
            </Link>
            <Link href="/contacts">
              <Button variant="ghost" size="sm" className="text-slate-700 hover:text-slate-900 hover:bg-slate-50">
                <Mail className="w-4 h-4 mr-2" />
                Контакти
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  )
}
