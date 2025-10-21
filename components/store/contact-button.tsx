"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { X, Mail, Phone } from "lucide-react"

interface ContactButtonProps {
  productName: string
  disabled?: boolean
}

export function ContactButton({ productName, disabled }: ContactButtonProps) {
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<"idle" | "success" | "error">("idle")

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)
    setSubmitStatus("idle")

    const formData = new FormData(e.currentTarget)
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
        setSubmitStatus("success")
        setTimeout(() => {
          setIsModalVisible(false)
          setSubmitStatus("idle")
          ;(e.target as HTMLFormElement).reset()
        }, 2000)
      } else {
        setSubmitStatus("error")
      }
    } catch (error) {
      console.error("Error submitting form:", error)
      setSubmitStatus("error")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <Button size="lg" className="flex-1" disabled={disabled} onClick={() => setIsModalVisible(true)}>
        {disabled ? "Изчерпано" : "Свържете се с нас"}
      </Button>

      {/* Modal */}
      <div
        style={{
          display: isModalVisible ? "flex" : "none",
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0, 0, 0, 0.5)",
          zIndex: 9999,
          alignItems: "center",
          justifyContent: "center",
          padding: "1rem",
        }}
        onClick={() => setIsModalVisible(false)}
      >
        <div
          style={{
            backgroundColor: "white",
            borderRadius: "1rem",
            maxWidth: "600px",
            width: "100%",
            maxHeight: "90vh",
            overflow: "auto",
            position: "relative",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close button */}
          <button
            onClick={() => setIsModalVisible(false)}
            style={{
              position: "absolute",
              top: "1rem",
              right: "1rem",
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: "0.5rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "0.5rem",
              transition: "background-color 0.2s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#f1f5f9")}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
          >
            <X className="w-5 h-5 text-slate-600" />
          </button>

          <div style={{ padding: "2rem" }}>
            <h2 style={{ fontSize: "1.5rem", fontWeight: "bold", marginBottom: "0.5rem", color: "#0f172a" }}>
              Свържете се с нас
            </h2>
            <p style={{ color: "#64748b", marginBottom: "1.5rem" }}>
              Интересувате се от: <strong>{productName}</strong>
            </p>

            {/* Contact Info */}
            <div
              style={{ backgroundColor: "#f8fafc", padding: "1rem", borderRadius: "0.5rem", marginBottom: "1.5rem" }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
                <Mail className="w-4 h-4 text-slate-600" />
                <a href="mailto:eklektika.bg@gmail.com" style={{ color: "#0f172a", textDecoration: "none" }}>
                  eklektika.bg@gmail.com
                </a>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <Phone className="w-4 h-4 text-slate-600" />
                <a href="tel:+359123456789" style={{ color: "#0f172a", textDecoration: "none" }}>
                  +359 123 456 789
                </a>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: "1rem" }}>
                <label
                  htmlFor="name"
                  style={{
                    display: "block",
                    marginBottom: "0.5rem",
                    fontSize: "0.875rem",
                    fontWeight: "500",
                    color: "#0f172a",
                  }}
                >
                  Име *
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  required
                  style={{
                    width: "100%",
                    padding: "0.5rem 0.75rem",
                    border: "1px solid #e2e8f0",
                    borderRadius: "0.5rem",
                    fontSize: "0.875rem",
                  }}
                />
              </div>

              <div style={{ marginBottom: "1rem" }}>
                <label
                  htmlFor="email"
                  style={{
                    display: "block",
                    marginBottom: "0.5rem",
                    fontSize: "0.875rem",
                    fontWeight: "500",
                    color: "#0f172a",
                  }}
                >
                  Email *
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  required
                  style={{
                    width: "100%",
                    padding: "0.5rem 0.75rem",
                    border: "1px solid #e2e8f0",
                    borderRadius: "0.5rem",
                    fontSize: "0.875rem",
                  }}
                />
              </div>

              <div style={{ marginBottom: "1rem" }}>
                <label
                  htmlFor="phone"
                  style={{
                    display: "block",
                    marginBottom: "0.5rem",
                    fontSize: "0.875rem",
                    fontWeight: "500",
                    color: "#0f172a",
                  }}
                >
                  Телефон *
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  required
                  style={{
                    width: "100%",
                    padding: "0.5rem 0.75rem",
                    border: "1px solid #e2e8f0",
                    borderRadius: "0.5rem",
                    fontSize: "0.875rem",
                  }}
                />
              </div>

              <div style={{ marginBottom: "1.5rem" }}>
                <label
                  htmlFor="message"
                  style={{
                    display: "block",
                    marginBottom: "0.5rem",
                    fontSize: "0.875rem",
                    fontWeight: "500",
                    color: "#0f172a",
                  }}
                >
                  Съобщение
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={4}
                  style={{
                    width: "100%",
                    padding: "0.5rem 0.75rem",
                    border: "1px solid #e2e8f0",
                    borderRadius: "0.5rem",
                    fontSize: "0.875rem",
                    resize: "vertical",
                  }}
                />
              </div>

              {submitStatus === "success" && (
                <div
                  style={{
                    padding: "0.75rem",
                    backgroundColor: "#dcfce7",
                    color: "#166534",
                    borderRadius: "0.5rem",
                    marginBottom: "1rem",
                    fontSize: "0.875rem",
                  }}
                >
                  Съобщението е изпратено успешно!
                </div>
              )}

              {submitStatus === "error" && (
                <div
                  style={{
                    padding: "0.75rem",
                    backgroundColor: "#fee2e2",
                    color: "#991b1b",
                    borderRadius: "0.5rem",
                    marginBottom: "1rem",
                    fontSize: "0.875rem",
                  }}
                >
                  Грешка при изпращане. Моля, опитайте отново.
                </div>
              )}

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Изпращане..." : "Изпрати"}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </>
  )
}
