import { ContactForm } from "@/components/store/contact-form"
import { Mail, Phone } from "lucide-react"

export default function ContactsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Убрали дублирование StoreNav и StoreFooter, так как они уже есть в layout.tsx */}
      <main className="flex-1">
        <div className="container mx-auto max-w-7xl px-4 py-16">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">Свържете се с нас</h1>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Имате въпроси? Свържете се с нас и ние ще ви отговорим възможно най-скоро.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-12 max-w-6xl mx-auto">
            {/* Contact Information */}
            <div className="space-y-8">
              <div>
                <h2 className="text-2xl font-semibold text-slate-900 mb-6">Информация за контакт</h2>
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Mail className="w-6 h-6 text-slate-700" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900 mb-1">Email</h3>
                      <a href="mailto:eklektika.bg@gmail.com" className="text-slate-600 hover:text-slate-900">
                        eklektika.bg@gmail.com
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Phone className="w-6 h-6 text-slate-700" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900 mb-1">Телефон</h3>
                      <p className="text-slate-600">+359 888 123 456</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg p-6 border border-slate-200">
                <h3 className="font-semibold text-slate-900 mb-3">Работно време</h3>
                <div className="space-y-2 text-slate-600">
                  <p>Понеделник - Петък: 9:00 - 18:00</p>
                  <p>Събота: 10:00 - 16:00</p>
                  <p>Неделя: Почивен ден</p>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="bg-white rounded-lg p-8 shadow-sm border border-slate-200">
              <h2 className="text-2xl font-semibold text-slate-900 mb-6">Изпратете съобщение</h2>
              <ContactForm />
            </div>
          </div>
        </div>
      </main>
      {/* StoreFooter removed as per update */}
    </div>
  )
}
