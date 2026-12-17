# Stage 1: Install production dependencies
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

# Stage 2: Minimal hardened runtime image
FROM node:22-alpine
WORKDIR /app

# Patch all Alpine OS packages and remove unused package managers (eliminates the 22 node-pkg CVEs)
RUN apk update && apk upgrade --no-cache && \
    rm -rf /usr/local/lib/node_modules/npm \
           /usr/local/lib/node_modules/corepack \
           /usr/local/bin/npm \
           /usr/local/bin/npx \
           /usr/local/bin/corepack \
           /opt/yarn* \
           /usr/local/bin/yarn \
           /usr/local/bin/yarnpkg

# Copy only production node_modules and app source with non-root ownership (UID 1000)
COPY --from=builder --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node . .

# Ensure upload temp directory exists for Multer
RUN mkdir -p /app/public/temp && chown -R node:node /app/public/temp

ENV NODE_ENV=production
USER node
EXPOSE 3000

# Run Node directly (no npm needed at runtime)
CMD ["node", "src/index.js"]