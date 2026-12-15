# Stage 1: Build static React/Vite bundle
FROM node:24-slim AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# Pass build-time Vite variables (override via --build-arg during docker build)
# Pass build-time Vite variables (never hardcode API keys here)
ARG VITE_API_BASE_URL=http://localhost:3000
ARG VITE_RAZORPAY_KEY_ID
ARG VITE_LOCATION_API

ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
ENV VITE_RAZORPAY_KEY_ID=$VITE_RAZORPAY_KEY_ID
ENV VITE_LOCATION_API=$VITE_LOCATION_API

RUN npm run build

# Stage 2: Serve with non-root unprivileged Nginx (runs as UID 101, not root)
FROM nginxinc/nginx-unprivileged:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]