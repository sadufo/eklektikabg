# Furniture Store Bulgaria

A full-stack e-commerce furniture store built with Next.js, TypeScript, PostgreSQL, and Prisma. Features a complete admin panel for product management with authentication and activity logging.

## Features

### Public Store
- 🏠 Modern, responsive homepage with hero section
- 🛋️ Product catalog with category filtering
- ⭐ Featured products showcase
- 📱 Fully responsive design for all devices
- 🇧🇬 Bulgarian language support

### Admin Panel
- 🔐 Secure email/password authentication
- ➕ Add, edit, and delete products
- 📊 Dashboard with statistics
- 📝 Activity logging for all admin actions
- 🖼️ Product image management
- 🏷️ Category management

### Technical Features
- ⚡ Built with Next.js 15 and React 19
- 🗄️ PostgreSQL database with Prisma ORM
- 🔒 JWT-based authentication
- 🎨 TailwindCSS for styling
- 📦 TypeScript for type safety
- 🚀 Ready for deployment on Render/Railway (backend) and Hostinger (frontend)

## Getting Started

### Prerequisites
- Node.js 18+ installed
- PostgreSQL database (Neon, Railway, or Render)
- npm or yarn package manager

### Installation

1. **Clone the repository**
\`\`\`bash
git clone <your-repo-url>
cd furniture-store-bulgaria
\`\`\`

2. **Install dependencies**
\`\`\`bash
npm install
\`\`\`

3. **Set up environment variables**

Copy `.env.example` to `.env` and fill in your values:

\`\`\`bash
cp .env.example .env
\`\`\`

Required environment variables:
- `DATABASE_URL` - Your PostgreSQL connection string
- `NEXTAUTH_SECRET` - A secure random string for JWT signing
- `NEXT_PUBLIC_API_URL` - Your API URL (http://localhost:3000 for development)

4. **Initialize the database**

Push the Prisma schema to your database:
\`\`\`bash
npm run db:push
\`\`\`

5. **Seed the database**

Run the initialization script to create default admin and categories:
\`\`\`bash
npm run db:seed
\`\`\`

This will create:
- Default admin account: `admin@furniture.bg` / `Admin123!`
- Default product categories

6. **Start the development server**
\`\`\`bash
npm run dev
\`\`\`

Visit:
- Store: http://localhost:3000
- Admin Panel: http://localhost:3000/admin

## Project Structure

\`\`\`
├── app/
│   ├── admin/              # Admin panel pages
│   │   ├── login/          # Admin login
│   │   ├── products/       # Product management
│   │   └── logs/           # Activity logs
│   ├── api/                # API routes
│   │   ├── auth/           # Authentication endpoints
│   │   ├── products/       # Product CRUD endpoints
│   │   └── categories/     # Category endpoints
│   ├── products/           # Public product pages
│   └── page.tsx            # Homepage
├── components/
│   ├── admin/              # Admin panel components
│   ├── store/              # Store frontend components
│   └── ui/                 # Reusable UI components
├── lib/
│   ├── prisma.ts           # Prisma client
│   ├── auth.ts             # Authentication utilities
│   └── logger.ts           # Action logging
├── prisma/
│   └── schema.prisma       # Database schema
└── scripts/
    └── init-database.sql   # Database initialization
\`\`\`

## Deployment

### Backend Deployment (Render.com or Railway.app)

1. **Create a new Web Service**
2. **Connect your repository**
3. **Set environment variables:**
   - `DATABASE_URL`
   - `NEXTAUTH_SECRET`
4. **Build command:** `npm install && npm run build`
5. **Start command:** `npm start`
6. **Run database migration:** `npm run db:push`

### Frontend Deployment (Hostinger or Static Hosting)

For static export (if separating frontend/backend):

1. **Update `next.config.mjs`** to enable static export
2. **Set `NEXT_PUBLIC_API_URL`** to your backend URL
3. **Build:** `npm run build`
4. **Upload the `out` folder** to your hosting

### Full-Stack Deployment (Vercel)

1. **Connect your repository to Vercel**
2. **Add environment variables** in Vercel dashboard
3. **Deploy** - Vercel will handle everything automatically

## Database Management

### View database in Prisma Studio
\`\`\`bash
npm run db:studio
\`\`\`

### Push schema changes
\`\`\`bash
npm run db:push
\`\`\`

### Reset database (WARNING: Deletes all data)
\`\`\`bash
npx prisma db push --force-reset
npm run db:seed
\`\`\`

## Default Credentials

**Admin Panel:**
- Email: `admin@furniture.bg`
- Password: `Admin123!`

⚠️ **IMPORTANT:** Change these credentials immediately after first login in production!

## API Endpoints

### Public Endpoints
- `GET /api/products` - Get all products (with filters)
- `GET /api/products/[id]` - Get single product
- `GET /api/categories` - Get all categories

### Protected Endpoints (Admin only)
- `POST /api/auth/login` - Admin login
- `POST /api/auth/logout` - Admin logout
- `GET /api/auth/me` - Get current admin
- `POST /api/products` - Create product
- `PUT /api/products/[id]` - Update product
- `DELETE /api/products/[id]` - Delete product

## Technologies Used

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Authentication:** JWT with jose
- **Password Hashing:** bcryptjs
- **Styling:** TailwindCSS v4
- **UI Components:** Radix UI + shadcn/ui
- **Icons:** Lucide React

## License

MIT License - feel free to use this project for your own furniture store!

## Support

For issues or questions, please open an issue on GitHub.
