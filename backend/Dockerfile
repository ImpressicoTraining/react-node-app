# Multi-stage Dockerfile for Fullstack Backend API
# Base image with specific Node.js version for consistency
FROM node:22-bookworm-slim AS base

# Use Debian/glibc for native Node modules such as TensorFlow.
RUN apt-get update && apt-get upgrade -y && \
    apt-get install -y --no-install-recommends \
        dumb-init \
        curl \
        ca-certificates \
        python3 \
        make \
        g++ && \
    rm -rf /var/lib/apt/lists/*

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S backend -u 1001

# Set working directory
WORKDIR /app

# Copy root and workspace manifests first so npm ci installs each workspace's dependencies.
COPY package.json package-lock.json ./
COPY frontend/package.json ./frontend/package.json
COPY backend/package.json ./backend/package.json

# Development stage for local development
FROM base AS development

# Install all dependencies including dev dependencies
RUN HUSKY=0 npm install --workspace=backend --include-workspace-root=false --include=dev --package-lock=false --no-audit --no-fund && \
    npm cache clean --force
    
# Copy source code
COPY --chown=backend:nodejs . .

# Create logs directory with proper permissions
RUN mkdir -p /app/logs && \
    chown -R backend:nodejs /app/logs

# Switch to non-root user
USER backend

# Expose port
EXPOSE 5000

# Health check for development container
HEALTHCHECK --interval=30s --timeout=10s --start-period=15s --retries=3 \
    CMD curl -f http://localhost:5000/health || exit 1

# Start development server with proper process handling
CMD ["dumb-init", "npm", "run", "dev"]

# Build stage for production assets
FROM base AS builder

# Install all dependencies for building
RUN HUSKY=0 npm install --workspace=backend --include-workspace-root=false --include=dev --package-lock=false --no-audit --no-fund && \
    npm cache clean --force

# Copy source code
COPY --chown=backend:nodejs . .

# Build the application
RUN npm run build

# Production stage
FROM node:22-bookworm-slim AS production

# Runtime libraries required by the native TensorFlow Node binding.
RUN apt-get update && apt-get upgrade -y && \
    apt-get install -y --no-install-recommends \
        dumb-init \
        curl \
        ca-certificates \
        libstdc++6 \
        libgomp1 && \
    rm -rf /var/lib/apt/lists/*

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S backend -u 1001

# Set working directory
WORKDIR /app

# Copy root and workspace manifests so npm can resolve the monorepo workspaces.
COPY package*.json ./
COPY frontend/package.json ./frontend/package.json
COPY backend/package.json ./backend/package.json
# The root prepare/postinstall scripts install Husky for developer Git hooks.
# They are not needed in the runtime image and Husky is a dev dependency.
RUN npm pkg delete scripts.prepare scripts.postinstall && \
    npm install --workspace=backend --include-workspace-root=false --omit=dev --package-lock=false --no-audit --no-fund && \
    npm cache clean --force

# Copy built application from builder stage
COPY --from=builder --chown=backend:nodejs /app/dist ./dist

# Create logs directory with proper permissions
RUN mkdir -p /app/logs && \
    chown -R backend:nodejs /app/logs

# Switch to non-root user
USER backend

# Expose port
EXPOSE 5000

# Health check for production container
HEALTHCHECK --interval=30s --timeout=10s --start-period=15s --retries=3 \
    CMD curl -f http://localhost:5000/health || exit 1

# Start the application with proper process handling
CMD ["dumb-init", "node", "dist/index.js"]
