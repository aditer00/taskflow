# TaskFlow (Laravel for Rust) — 12-Factor Architecture Spec

## Overview

Implementasi ketiga dari studi kasus **TaskFlow** menggunakan **Laravel for Rust** (`laravel-rust 0.1.4`), menggabungkan konvensi Laravel (migrations, Eloquent-style `#[model]`, policies, queues, scheduler, Inertia v3 + React) dengan performa *compiled Rust binary*.

## 12-Factor Mapping

1. **Codebase:** Satu codebase di `laravel-rust/` dengan Dockerfile multi-stage (`node:22.23.5-alpine` -> `rust:1.100.1-slim-bookworm` -> `debian:bookworm-slim`).
2. **Dependencies:** Terkunci eksplisit di `Cargo.lock` dan `package-lock.json`.
3. **Config:** Seluruh konfigurasi via environment variables (`.env` tidak ditrack, `.env.example` sebagai template).
4. **Backing Services:** PostgreSQL (`16.16`), Redis (`7.4.12`), RustFS/S3 (`1.0.6`), Mailpit (`v1.34.0`) terhubung via URL/env.
5. **Build, Release, Run:** Build aset Vite/React dan kompilasi release binary dipisah dari runtime stage non-root (`appuser`).
6. **Processes:** Web process stateless; session (`SESSION_DRIVER=redis`) dan cache (`CACHE_STORE=redis`) disimpan di Redis.
7. **Port Binding:** HTTP server bind `0.0.0.0:8080` langsung tanpa reverse proxy tambahan.
8. **Concurrency:** Proses dipisah menjadi `web`, `worker` (`queue:work`), dan `scheduler` (`schedule:work`) dari binary yang sama.
9. **Disposability:** Startup cepat dan graceful shutdown via `SIGTERM` bawaan `laravel-rust`.
10. **Dev/Prod Parity:** Container image yang sama dipakai di seluruh proses dengan pinned tags.
11. **Logs:** `LOG_CHANNEL=stderr` menulis log terstruktur ke `stdout`/`stderr`.
12. **Admin Processes:** `migrate --force`, `db:seed`, `storage:init-bucket`, dan `tasks:heartbeat` berjalan sebagai one-off command dari binary yang sama.

## Domain & Routes

- `GET /` — Notion-inspired landing page
- `GET /health` — JSON health check untuk PostgreSQL & Redis (`200` / `503`)
- `GET|POST /login`, `GET|POST /register`, `POST /logout` — Session auth di Redis
- `GET|POST /projects`, `GET|DELETE /projects/{project}` — CRUD Project dengan `ProjectPolicy`
- `POST /projects/{project}/tasks`, `PATCH|DELETE /tasks/{task}`, `GET /tasks/{task}/attachment` — CRUD Task dengan `TaskPolicy`, upload S3 (max 5 MB, `pdf,png,jpg,jpeg,txt,md`), dan dispatch `SendTaskNotification`
