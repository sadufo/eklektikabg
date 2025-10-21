export function StoreFooter() {
  return (
    <footer className="bg-white border-t border-slate-200 py-12 px-4">
      <div className="container mx-auto max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4 text-slate-900">Furniture Store</h3>
            <p className="text-slate-600 leading-relaxed">
              Висококачествени мебели за вашия дом, вдъхновени от европейския дизайн.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-4 text-slate-900">Връзки</h4>
            <ul className="space-y-2 text-slate-600">
              <li>
                <a href="/" className="hover:text-slate-900 transition-colors">
                  Начало
                </a>
              </li>
              <li>
                <a href="/products" className="hover:text-slate-900 transition-colors">
                  Продукти
                </a>
              </li>
              <li>
                <a href="/admin" className="hover:text-slate-900 transition-colors">
                  Админ панел
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4 text-slate-900">Контакти</h4>
            <p className="text-slate-600 leading-relaxed">
              Email: eklektika.bg@gmail.com
              <br />
              Телефон: +359 XXX XXX XXX
            </p>
          </div>
        </div>
        <div className="border-t border-slate-200 mt-8 pt-8 text-center text-slate-500 text-sm">
          <p>&copy; {new Date().getFullYear()} Furniture Store Bulgaria. Всички права запазени.</p>
        </div>
      </div>
    </footer>
  )
}
