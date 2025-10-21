import { type NextRequest, NextResponse } from "next/server"

// To use Resend, add RESEND_API_KEY to environment variables
// Get your API key from https://resend.com/api-keys

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, email, phone, message, productName } = body

    console.log("[v0] Contact form submission:", { name, email, phone, productName, messageLength: message?.length })

    // Validate required fields
    if (!name || !email || !message) {
      console.log("[v0] Missing required fields")
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Validate phone format (only digits, spaces, +, -, (, ))
    if (phone && !/^[\d\s+\-()]+$/.test(phone)) {
      console.log("[v0] Invalid phone format")
      return NextResponse.json({ error: "Invalid phone format" }, { status: 400 })
    }

    // Format email message
    const emailSubject = productName ? `Ново запитване за ${productName}` : "Ново съобщение от сайта"

    const emailBody = `
Име: ${name}
Email: ${email}
${phone ? `Телефон: ${phone}` : ""}
${productName ? `Продукт: ${productName}` : ""}

Съобщение:
${message}
    `.trim()

    const resendApiKey = process.env.RESEND_API_KEY

    if (resendApiKey) {
      console.log("[v0] Sending email via Resend...")
      try {
        const resendResponse = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${resendApiKey}`,
          },
          body: JSON.stringify({
            from: "Eklektika <onboarding@resend.dev>", // Change to your verified domain
            to: ["eklektika.bg@gmail.com"],
            subject: emailSubject,
            text: emailBody,
          }),
        })

        const resendResult = await resendResponse.json()
        console.log("[v0] Resend response:", resendResult)

        if (!resendResponse.ok) {
          console.error("[v0] Resend error:", resendResult)
        } else {
          console.log("[v0] Email sent successfully to eklektika.bg@gmail.com")
        }
      } catch (emailError) {
        console.error("[v0] Error sending email:", emailError)
      }
    } else {
      console.log("[v0] RESEND_API_KEY not configured - email not sent")
      console.log("[v0] To enable email sending:")
      console.log("[v0] 1. Sign up at https://resend.com")
      console.log("[v0] 2. Get your API key from https://resend.com/api-keys")
      console.log("[v0] 3. Add RESEND_API_KEY to environment variables")
    }

    // Format message for Telegram
    const telegramMessage = `
🔔 Ново съобщение от сайта

👤 Име: ${name}
📧 Email: ${email}
${phone ? `📱 Телефон: ${phone}` : ""}
${productName ? `🛋️ Продукт: ${productName}` : ""}

💬 Съобщение:
${message}
    `.trim()

    // Send to Telegram (if bot token and chat ID are configured)
    const telegramBotToken = process.env.TELEGRAM_BOT_TOKEN
    const telegramChatId = process.env.TELEGRAM_CHAT_ID

    console.log("[v0] Telegram config:", {
      hasToken: !!telegramBotToken,
      hasChatId: !!telegramChatId,
    })

    if (telegramBotToken && telegramChatId) {
      console.log("[v0] Sending to Telegram...")
      const telegramResponse = await fetch(`https://api.telegram.org/bot${telegramBotToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: telegramChatId,
          text: telegramMessage,
        }),
      })

      const telegramResult = await telegramResponse.json()
      console.log("[v0] Telegram response:", telegramResult)

      if (!telegramResponse.ok) {
        console.error("[v0] Telegram error:", telegramResult)
      }
    } else {
      console.log("[v0] Telegram not configured - skipping")
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Error processing contact form:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
