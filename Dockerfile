# Code Explainer web UI: static Vite build served by unprivileged nginx on port 8080.

FROM node:24-alpine AS build
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
RUN corepack enable
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
# VITE_* values are baked in at build time (public values only, never secrets).
ARG VITE_API_BASE_URL
ARG VITE_FEATURE_HISTORY=false
ARG VITE_FEATURE_OPTIMIZE=false
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL \
    VITE_FEATURE_HISTORY=$VITE_FEATURE_HISTORY \
    VITE_FEATURE_OPTIMIZE=$VITE_FEATURE_OPTIMIZE
RUN pnpm build

FROM nginxinc/nginx-unprivileged:1.29-alpine AS runtime
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
