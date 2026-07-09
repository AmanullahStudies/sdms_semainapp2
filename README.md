
# SE Main App

A comprehensive monorepo application built with Turbo, featuring web, desktop, and mobile platforms with shared packages.

## Project Structure

This is a pnpm workspace monorepo containing:

### Apps
- **web**: Next.js web application with invoice, order, payment, and customer management
- **electron**: Electron desktop application with offline support
- **phone**: Capacitor mobile application (iOS/Android)

### Packages
- **db**: Prisma database layer and migrations
- **types**: Shared TypeScript types
- **validators**: Shared validation schemas

## Tech Stack

- **Monorepo**: pnpm workspace with Turbo
- **Frontend**: Next.js 16, React 19, TypeScript
- **Desktop**: Electron with Vite
- **Mobile**: Capacitor
- **Database**: Prisma ORM with PostgreSQL (NeonDB)
- **Styling**: Tailwind CSS 4

## 📦 Quick Setup for New Users

### Step 1: Prerequisites

**Required:**
- **Node.js**: 20+ LTS ([Download](https://nodejs.org/))
- **pnpm**: 8+ (Run `npm install -g pnpm` after installing Node.js)
- **Git**: Latest version ([Download](https://git-scm.com/))

**Optional (for full functionality):**
- **PostgreSQL** (or use cloud DB like NeonDB)
- **Android Studio** (for mobile dev)
- **Xcode** (for iOS dev, macOS only)

### Step 2: Install Dependencies

After extracting the zip file or cloning the repo:

```bash
# Navigate to project root
cd SEmainApp2

# Install all dependencies (this will install everything for all apps)
pnpm install
```

### Step 3: Database Setup

```bash
# Generate Prisma client (required for database operations)
npx prisma generate --schema=./packages/db/prisma/schema.prisma
```

**IMPORTANT**: You need a PostgreSQL database. Options:
- **Use NeonDB** (free): Sign up at https://neon.tech, create a database, copy connection string
- **Use local PostgreSQL**: Install PostgreSQL locally and create a database

Create `.env.local` file in `apps/web/` directory:

```bash
# Navigate to web app
cd apps/web

# Create .env.local file
cat > .env.local << 'EOF'
DATABASE_URL="postgresql://your_username:your_password@localhost:5432/your_database"
JWT_SECRET="your_jwt_secret_here"
NODE_ENV=development
NEXT_PUBLIC_API_URL="http://localhost:3000"
EOF
```

Replace the `DATABASE_URL` with your actual database connection string.

### Step 4: Run the Web Application

```bash
# From the web app directory (apps/web)
pnpm run dev

# OR from the root directory
cd ../..  # Back to root
pnpm --filter @semainapp/web dev
```

Open http://localhost:3000 in your browser.

### Step 5: Verify Database Connection

1. Visit http://localhost:3000/api/test-db in your browser
2. You should see: `{"success":true,"message":"Database connection successful"...}`

## 🚀 Development Commands

### From Project Root:

```bash
# Start ALL apps (web, electron, phone) - may take time
pnpm dev

# Start ONLY web app
pnpm --filter @semainapp/web dev

# Build web app for production
pnpm --filter @semainapp/web build

# Lint web app
pnpm --filter @semainapp/web lint
```

### Inside Web App Directory (`apps/web/`):

```bash
# Start development server
pnpm run dev

# Build for production
pnpm run build

# Start production server
pnpm run start

# Run linter
pnpm run lint
```

## 🐛 Troubleshooting

### Error: `next: not found` or `command not found`

**Solution:** 
```bash
# Use npx instead
npx next dev

# OR install dependencies again
pnpm install
```

### Error: `@prisma/client did not initialize yet`

**Solution:**
```bash
# Generate Prisma client
npx prisma generate --schema=./packages/db/prisma/schema.prisma
```

### Error: `DATABASE_URL` not set

**Solution:** Create `.env.local` in `apps/web/` with your database URL.

### Error: API returns HTML instead of JSON

**Solution:** Remove conflicting lockfile:
```bash
rm apps/web/package-lock.json
pnpm install
```

### Port 3000 already in use

**Solution:** Kill the process or use different port:
```bash
# Find process using port 3000
lsof -i :3000

# Kill it (replace PID with actual number)
kill -9 PID

# OR run on different port
pnpm run dev -- -p 3001
```

### Warning about multiple lockfiles

**Solution:** Remove `package-lock.json` from `apps/web/`:
```bash
rm apps/web/package-lock.json
```

## 📝 Project Features

- **Invoice Management**: Create, view, and print invoices
- **Order Management**: Order creation and tracking with approval workflow
- **Customer Management**: Customer profiles and order history
- **Payment Processing**: Track and manage payments with verification
- **Reports**: Generate sales and outstanding reports
- **Role-Based Access**: ADMIN, MANAGER, SALESMAN roles
- **Stock Management**: Track inventory with unit conversions

## 📁 Important Files

- `apps/web/src/lib/prisma.ts` - Database client configuration
- `apps/web/.env.local` - Environment variables (create this)
- `packages/db/prisma/schema.prisma` - Database schema
- `apps/web/src/pages/api/` - API routes

## 🔧 For Contributors

Each app has its own configuration. Package manager is **pnpm** only (don't use npm/yarn for installing new packages).

To add a new package to a specific app:
```bash
# Add to web app
pnpm --filter @semainapp/web add package-name

# Add to root (shared)
pnpm add -w package-name
```

## 📄 License

All rights reserved - Class Assignment

## 🆘 Need Help?

1. Check the terminal output for error messages
2. Verify all environment variables are set
3. Ensure database is accessible
4. Check Node.js version (should be 20+)


