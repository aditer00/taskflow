use std::time::Duration;

use aws_sdk_s3::Client;
use aws_sdk_s3::config::{BehaviorVersion, Credentials, Region};
use laravel::console::command;

#[command("storage:init-bucket")]
async fn init_bucket() -> laravel::Result<()> {
    let endpoint = std::env::var("AWS_ENDPOINT").unwrap_or_else(|_| "http://minio:9000".into());
    let bucket = std::env::var("AWS_BUCKET").unwrap_or_else(|_| "taskflow".into());
    let region = std::env::var("AWS_DEFAULT_REGION").unwrap_or_else(|_| "us-east-1".into());
    let access_key = std::env::var("AWS_ACCESS_KEY_ID").unwrap_or_else(|_| "minioadmin".into());
    let secret_key = std::env::var("AWS_SECRET_ACCESS_KEY").unwrap_or_else(|_| "minioadmin".into());

    let creds = Credentials::new(access_key, secret_key, None, None, "taskflow");
    let config = aws_sdk_s3::Config::builder()
        .behavior_version(BehaviorVersion::latest())
        .region(Region::new(region))
        .credentials_provider(creds)
        .endpoint_url(endpoint)
        .force_path_style(true)
        .build();

    let client = Client::from_conf(config);

    for attempt in 1..=20 {
        match client.head_bucket().bucket(&bucket).send().await {
            Ok(_) => {
                tracing::info!(bucket = %bucket, "S3 bucket already exists");
                return Ok(());
            }
            Err(_) => match client.create_bucket().bucket(&bucket).send().await {
                Ok(_) => {
                    tracing::info!(bucket = %bucket, "S3 bucket created");
                    return Ok(());
                }
                Err(err) => {
                    let message = err.to_string();
                    if message.contains("BucketAlreadyOwnedByYou")
                        || message.contains("BucketAlreadyExists")
                    {
                        tracing::info!(bucket = %bucket, "S3 bucket already exists");
                        return Ok(());
                    }
                    tracing::warn!(attempt, error = %err, "Waiting for S3 endpoint");
                    tokio::time::sleep(Duration::from_secs(1)).await;
                }
            },
        }
    }

    Err(laravel::Error::msg(format!(
        "Failed to initialize S3 bucket '{bucket}'"
    )))
}
