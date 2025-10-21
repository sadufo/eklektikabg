// Script to generate a proper bcryptjs password hash
// Run this with: npx tsx scripts/generate-password-hash.ts

import { hash } from "bcryptjs"

async function generateHash() {
  const password = "Admin123!"
  const hashedPassword = await hash(password, 12)

  console.log("Password:", password)
  console.log("Hashed password:", hashedPassword)
  console.log("\nUse this hash in your SQL script:")
  console.log(`'${hashedPassword}'`)
}

generateHash()
