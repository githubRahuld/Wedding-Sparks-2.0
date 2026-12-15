FROM node:24-slim

WORKDIR /app

# Copy lockfile and install production dependencies only (excludes nodemon/prettier)
COPY package*.json ./
RUN npm ci --omit=dev

# Copy app source and give ownership to the built-in non-root 'node' user
# (Allows writing temp upload files to public/temp safely)
COPY --chown=node:node . .

USER node

# Match the PORT your Express app uses (default 8000)
EXPOSE 3000

# Run node directly instead of 'npm start' so Kubernetes SIGTERM signals stop the app cleanly
CMD ["node", "src/index.js"]