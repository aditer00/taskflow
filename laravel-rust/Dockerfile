FROM node:22.23.5-alpine AS frontend
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY vite.config.ts tsconfig.json ./
COPY resources/ resources/
RUN npm run build

FROM rust:1.100.1-slim-bookworm AS builder
WORKDIR /app

COPY Cargo.toml Cargo.lock ./
COPY src/ src/
COPY database/ database/
COPY resources/ resources/
COPY --from=frontend /app/public/ public/

RUN --mount=type=cache,target=/usr/local/cargo/registry \
    --mount=type=cache,target=/app/target \
    cargo build --release \
    && cp /app/target/release/laravel-rust /usr/local/bin/laravel-rust

FROM debian:bookworm-slim AS runtime
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl \
    && rm -rf /var/lib/apt/lists/* \
    && groupadd --system appuser \
    && useradd --system --gid appuser --home /app appuser

WORKDIR /app

COPY --from=builder /usr/local/bin/laravel-rust /usr/local/bin/laravel-rust
COPY --from=frontend /app/public ./public
COPY resources/views ./resources/views

RUN mkdir -p storage/logs storage/app/private storage/app/public \
    && chown -R appuser:appuser /app

USER appuser
EXPOSE 8080

ENTRYPOINT ["laravel-rust"]
