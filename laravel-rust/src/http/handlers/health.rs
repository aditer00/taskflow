use laravel::prelude::*;
use serde_json::{Value, json};

pub async fn show() -> (StatusCode, Json<Value>) {
    let db_ok = laravel::db::query!("SELECT 1").select_one().await.is_ok();
    let redis_ok = laravel::redis::exists("health:ping").await.is_ok();

    let status_code = if db_ok && redis_ok {
        StatusCode::OK
    } else {
        StatusCode::SERVICE_UNAVAILABLE
    };

    let payload = json!({
        "status": if db_ok && redis_ok { "ok" } else { "degraded" },
        "checks": {
            "database": if db_ok { "ok" } else { "error" },
            "redis": if redis_ok { "ok" } else { "error" },
        },
        "timestamp": laravel::now().to_string(),
    });

    (status_code, Json(payload))
}
