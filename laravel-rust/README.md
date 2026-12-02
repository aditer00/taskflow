# TaskFlow (Laravel for Rust) — Studi Kasus 12-Factor App

Implementasi **TaskFlow** menggunakan **Laravel for Rust** (`laravel-rust` + Inertia v3 + React + TypeScript + Tailwind CSS v4) sebagai *single compiled binary* dengan arsitektur **12-Factor App** penuh.

## Arsitektur

| Service | Image / Runtime | Peran |
| :--- | :--- | :--- |
| `web` | `laravel-rust` (`debian:bookworm-slim`) | Stateless HTTP server pada port `8080` (`SIGTERM` graceful shutdown) |
| `worker` | `laravel-rust queue:work` | Consumer antrian Redis (`SendTaskNotification` ke Mailpit) |
| `scheduler` | `laravel-rust schedule:work` | Menjalankan `tasks:heartbeat` setiap 1 menit |
| `postgres` | `postgres:16.16-alpine` | Primary relational database |
| `redis` | `redis:7.4.12-alpine` | Session store, cache, dan queue broker |
| `minio` | `rustfs/rustfs:1.0.6` | S3-compatible object storage untuk lampiran task |
| `minio-init` | `laravel-rust storage:init-bucket` | One-off initializer untuk membuat bucket `taskflow` |
| `mailpit` | `axllent/mailpit:v1.34.0` | SMTP sink (`:1025`) dan Web UI (`:8025`) |

## Quickstart

```bash
cd laravel-rust
cp .env.example .env
```

Generate `APP_KEY` dan masukkan ke `.env`:

```bash
docker compose build web
APP_KEY=$(docker compose run --rm web key:generate --show)
sed -i "s|^APP_KEY=.*|APP_KEY=${APP_KEY}|" .env
```

Jalankan seluruh stack, migrasi, dan seeder:

```bash
docker compose up -d
docker compose run --rm web migrate --force
docker compose run --rm web db:seed
```

Akses aplikasi:
- Web UI: `http://localhost:8080` (demo login: `test@example.com` / `password`)
- Health endpoint: `http://localhost:8080/health`
- Mailpit UI: `http://localhost:8025`
- RustFS Console: `http://localhost:9001` (`minioadmin` / `minioadmin`)

## Lab Verifikasi 12-Factor

- **Factor III (Config):** Ubah `APP_NAME` di `.env`, lalu `docker compose up -d web` tanpa rebuild image.
- **Factor VI (Stateless):** `docker compose restart web` saat sedang login — sesi tetap aktif di Redis.
- **Factor VIII (Concurrency):** Scale worker dengan `docker compose up -d --scale worker=2`.
- **Factor XI (Logs):** Pantau stream log JSON/stdout: `docker compose logs -f web worker scheduler`.
- **Factor XII (Admin Processes):** Jalankan one-off command: `docker compose run --rm web tasks:heartbeat`.

## Menjalankan Tes

Tes berjalan dengan database SQLite in-memory di dalam container Rust (tanpa perlu install Rust di host):

```bash
docker run --rm \
  -v "$(pwd):/app" \
  -v taskflow_cargo_registry:/usr/local/cargo/registry \
  -v taskflow_cargo_target:/app/target \
  -e CARGO_TARGET_DIR=/app/target \
  -w /app \
  rust:1.100.1-slim-bookworm \
  cargo test
```
