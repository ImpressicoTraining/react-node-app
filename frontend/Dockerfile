# Multi-stage Dockerfile for Fullstack Frontend
# Base image with specific Node.js version for consistency
FROM node:22-alpine AS base

# Install security updates and required system dependencies
RUN apk update && apk upgrade && \
    apk add --no-cache \
        dumb-init \
        curl \
        ca-certificates && \
    rm -rf /var/cache/apk/*

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S reactjs -u 1001

# Set working directory
WORKDIR /app

# Copy package files first for better layer caching
# Copy root and workspace manifests first so npm ci installs each workspace's dependencies.
COPY package.json package-lock.json ./
COPY frontend/package.json ./frontend/package.json
COPY backend/package.json ./backend/package.json

# Development stage for local development with hot reload
FROM base AS development

# Install all dependencies including dev dependencies
RUN HUSKY=0 npm install --workspace=frontend --include-workspace-root=false --include=dev --package-lock=false --no-audit --no-fund && npm cache clean --force

# Copy source code
COPY --chown=reactjs:nodejs . .

# Switch to non-root user
USER reactjs

# Expose port for Vite dev server
EXPOSE 5173

# Health check for development container
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:5173 || exit 1

# Start development server with proper host binding
CMD ["dumb-init", "npm", "run", "dev", "--", "--host", "0.0.0.0"]

# Build stage for production assets
FROM base AS builder

# Install all dependencies for building
RUN npm install --workspace=frontend \
    --include-workspace-root=false \
    --include=dev \
    --package-lock=false \
    --no-audit \
    --no-fund \
    --ignore-scripts \
    && npm cache clean --force
    
# Copy source code
COPY --chown=reactjs:nodejs . .

# Build the application
RUN npm run build

# Production stage with optimized nginx
FROM nginx:stable-alpine3.24 AS production

# Install security updates
RUN apk update && apk upgrade && \
    apk add --no-cache curl && \
    rm -rf /var/cache/apk/*

# Reuse the nginx user and group already provided by the official Nginx image.

# Copy built assets from builder stage
COPY --from=builder --chown=nginx:nginx /app/dist /usr/share/nginx/html

# Copy optimized nginx configuration
COPY frontend/nginx.prod.conf /etc/nginx/conf.d/default.conf

# Remove default nginx config
RUN rm -f /etc/nginx/conf.d/default.conf.orig

# Set proper permissions
RUN chown -R nginx:nginx /usr/share/nginx/html && \
    chown -R nginx:nginx /var/cache/nginx && \
    chown -R nginx:nginx /var/log/nginx && \
    chown -R nginx:nginx /etc/nginx/conf.d && \
    touch /var/run/nginx.pid && \
    chown -R nginx:nginx /var/run/nginx.pid

# Switch to non-root user
USER nginx

# Expose port
EXPOSE 8080

# Health check for production container
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:8080/health || exit 1

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
