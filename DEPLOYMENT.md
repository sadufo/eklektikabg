# Deployment Guide

This guide covers deploying your furniture store to production with separate backend and frontend hosting.

## Architecture Options

### Option 1: Full-Stack Deployment (Recommended for simplicity)
Deploy everything together on Vercel, Railway, or Render.

### Option 2: Separated Deployment (For Hostinger frontend)
- Backend: Render.com or Railway.app
- Frontend: Hostinger Web Hosting (static files)

---

## Option 1: Full-Stack Deployment on Vercel

### Step 1: Prepare Database
1. Create a PostgreSQL database on [Neon](https://neon.tech) (recommended) or [Supabase](https://supabase.com)
2. Copy the connection string

### Step 2: Deploy to Vercel
1. Push your code to GitHub
2. Go to [Vercel](https://vercel.com) and import your repository
3. Add environment variables:
   \`\`\`
   DATABASE_URL=your_postgresql_connection_string
   NEXTAUTH_SECRET=your_secure_random_string
   NEXT_PUBLIC_API_URL=https://your-domain.vercel.app
   \`\`\`
4. Deploy!

### Step 3: Initialize Database
After deployment, run in your local terminal:
\`\`\`bash
# Set DATABASE_URL to your production database
export DATABASE_URL="your_production_database_url"

# Push schema
npx prisma db push

# Seed database
node scripts/seed.js
\`\`\`

---

## Option 2: Separated Deployment

### Backend Deployment on Render.com

#### Step 1: Create PostgreSQL Database
1. Go to [Render Dashboard](https://dashboard.render.com)
2. Click "New +" → "PostgreSQL"
3. Choose a name and region
4. Copy the "Internal Database URL"

#### Step 2: Create Web Service
1. Click "New +" → "Web Service"
2. Connect your GitHub repository
3. Configure:
   - **Name:** furniture-store-api
   - **Environment:** Node
   - **Build Command:** `npm install && npx prisma generate && npm run build`
   - **Start Command:** `npm start`

#### Step 3: Add Environment Variables
In Render dashboard, add:
\`\`\`
DATABASE_URL=your_render_postgresql_url
NEXTAUTH_SECRET=generate_with_openssl_rand_base64_32
NODE_ENV=production
\`\`\`

#### Step 4: Deploy
Click "Create Web Service" and wait for deployment.

#### Step 5: Initialize Database
After first deployment, use Render Shell:
\`\`\`bash
npx prisma db push
node scripts/seed.js
\`\`\`

Your backend API will be at: `https://furniture-store-api.onrender.com`

---

### Frontend Deployment on Hostinger

#### Step 1: Prepare for Static Export

Update `next.config.mjs`:
\`\`\`javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
}

export default nextConfig
\`\`\`

#### Step 2: Update Environment Variables

Create `.env.production`:
\`\`\`
NEXT_PUBLIC_API_URL=https://furniture-store-api.onrender.com
\`\`\`

#### Step 3: Build Static Files
\`\`\`bash
npm run build
\`\`\`

This creates an `out` folder with static files.

#### Step 4: Upload to Hostinger
1. Log in to Hostinger control panel
2. Go to "File Manager"
3. Navigate to `public_html` (or your domain folder)
4. Upload all files from the `out` folder
5. Ensure `.htaccess` is configured for SPA routing:

```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
