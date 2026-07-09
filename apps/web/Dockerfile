# Multi-stage build for Next.js web application
FROM node:18-alpine AS builder

WORKDIR /app

# Install pnpm
RUN npm install -g pnpm

# Copy root files
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml turbo.json ./

# Copy app source
COPY apps/web ./apps/web
COPY packages ./packages

# Install dependencies
RUN pnpm install --frozen-lockfile

# Build the app
RUN pnpm --filter @semainapp/web build

# Production stage
FROM node:18-alpine

WORKDIR /app

# Install pnpm
RUN npm install -g pnpm

# Copy package files
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml turbo.json ./

# Copy built app and packages
COPY --from=builder /app/apps/web ./apps/web
COPY packages ./packages

# Install dependencies (production only)
RUN pnpm install --prod --frozen-lockfile

EXPOSE 3000

CMD ["pnpm", "--filter", "@semainapp/web", "start"]
