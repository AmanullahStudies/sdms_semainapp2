# Build stage for Capacitor mobile app
FROM node:18-alpine AS builder

WORKDIR /app

# Install pnpm
RUN npm install -g pnpm

# Copy root files
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml turbo.json ./

# Copy app source
COPY apps/phone ./apps/phone
COPY packages ./packages

# Install dependencies
RUN pnpm install --frozen-lockfile

# Build the app
RUN pnpm --filter @semainapp/phone build

# Runtime stage
FROM node:18-alpine

WORKDIR /app

# Install pnpm
RUN npm install -g pnpm

# Copy package files
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml turbo.json ./

# Copy built app and packages
COPY --from=builder /app/apps/phone ./apps/phone
COPY packages ./packages

# Install dependencies (production only)
RUN pnpm install --prod --frozen-lockfile

EXPOSE 8000

CMD ["pnpm", "--filter", "@semainapp/phone", "start"]
