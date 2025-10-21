"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { ContactForm } from "./contact-form"
import { useEffect } from "react"

interface ContactModalProps {
  isOpen: boolean
  onClose: () => void
  productName?: string
}

export function ContactModal({ isOpen, onClose, productName }: ContactModalProps) {
  useEffect(() => {
    console.log("[v0] ContactModal isOpen changed:", isOpen)
    if (productName) {
      console.log("[v0] ContactModal productName:", productName)
    }
  }, [isOpen, productName])

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-2xl">Свържете се с нас</DialogTitle>
        </DialogHeader>
        <ContactForm productName={productName} />
      </DialogContent>
    </Dialog>
  )
}
