"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Loader2 } from "lucide-react"

export function ContactForm({ productName }: { productName?: string }) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [message, setMessage] = useState("")

  const validatePhone = (phone: string) => {
    // Allow only digits, spaces, +, -, (, )
    const phoneRegex = /^[\d\s+\-()]+$/
    return phoneRegex.test(phone)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)
    setMessage("")

    const formData = new FormData(e.currentTarget)
    const phone = formData.get("phone") as string

    if (phone && !validatePhone(phone)) {
      setMessage("Моля, въведете валиден телефонен номер (само цифри и +)")
      setIsSubmitting(false)
      return
    }

    const data = {
      name: formData.get("name"),
      email: formData.get("email"),
      phone: formData.get("phone"),
      message: formData.get("message"),
      productName,
    }

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      if (response.ok) {
        setMessage("Съобщението е изпратено успешно! Ще се свържем с вас скоро.")
        ;(e.target as HTMLFormElement).reset()
      } else {
        setMessage("Грешка при изпращане на съобщението. Моля, опитайте отново.")
      }
    } catch (error) {
      setMessage("Грешка при изпращане на съобщението. Моля, опитайте отново.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {productName && (
        <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
          <p className="text-sm text-slate-600">
            Интересувате се от: <span className="font-semibold text-slate-900">{productName}</span>
          </p>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="name">Име *</Label>
        <Input id="name" name="name" required placeholder="Вашето име" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email *</Label>
        <Input id="email" name="email" type="email" required placeholder="your@email.com" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="phone">Телефон</Label>
        <Input
          id="phone"
          name="phone"
          type="tel"
          placeholder="+359 888 123 456"
          pattern="[\d\s+\-()]+"
          title="Моля, въведете валиден телефонен номер (само цифри и +)"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="message">Съобщение *</Label>
        <Textarea
          id="message"
          name="message"
          required
          placeholder="Вашето съобщение..."
          rows={5}
          className="resize-none"
        />
      </div>

      {message && (
        <div
          className={`p-4 rounded-lg ${
            message.includes("успешно")
              ? "bg-green-50 text-green-800 border border-green-200"
              : "bg-red-50 text-red-800 border border-red-200"
          }`}
        >
          {message}
        </div>
      )}

      <Button type="submit" disabled={isSubmitting} className="w-full bg-slate-700 hover:bg-slate-600">
        {isSubmitting ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Изпращане...
          </>
        ) : (
          "Изпрати съобщение"
        )}
      </Button>
    </form>
  )
}
