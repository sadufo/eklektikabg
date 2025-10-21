import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"
import { StoreNav } from "@/components/store/store-nav"
import { StoreFooter } from "@/components/store/store-footer"
import { Preloader } from "@/components/store/preloader"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "Furniture Store Bulgaria - Качествени мебели за вашия дом",
  description: "Открийте нашата колекция от висококачествени мебели, вдъхновени от европейския дизайн",
    generator: 'v0.app'
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="bg">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased font-sans`}>
        <Preloader />
        <StoreNav />
        {children}
        <StoreFooter />
      </body>
    </html>
  )
}
