# ---- DEPENDENCIES ----
FROM node:24-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --include=optional

# ---- DEVELOPMENT ----
FROM deps AS development
WORKDIR /app
COPY . .
CMD ["npm", "run", "dev", "--", "--host"]

# ---- BUILD ----
FROM deps AS build
WORKDIR /app
# Vite inlines VITE_* variables at build time, so pass them as build args.
ARG VITE_FRONTEND_URL
ARG VITE_BACKEND_URL
ARG VITE_ENABLE_GOOGLE_AUTH=false
ARG VITE_ENABLE_GITHUB_AUTH=false
ENV VITE_FRONTEND_URL=$VITE_FRONTEND_URL \
    VITE_BACKEND_URL=$VITE_BACKEND_URL \
    VITE_ENABLE_GOOGLE_AUTH=$VITE_ENABLE_GOOGLE_AUTH \
    VITE_ENABLE_GITHUB_AUTH=$VITE_ENABLE_GITHUB_AUTH
COPY . .
RUN npm run build

# ---- PRODUCTION ----
FROM nginx:alpine AS production
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
