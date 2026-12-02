use laravel::queue::{Queueable, job};
use tokio::io::{AsyncBufReadExt, AsyncWriteExt, BufReader};
use tokio::net::TcpStream;

use crate::models::{Project, Task, User};

#[derive(Queueable)]
pub struct SendTaskNotification {
    pub task_id: i64,
    pub event: String,
}

#[job]
impl SendTaskNotification {
    pub async fn handle(self) -> laravel::Result<()> {
        let Some(task) = Task::find(self.task_id).await? else {
            return Ok(());
        };
        let Some(user) = User::find(task.user_id).await? else {
            return Ok(());
        };
        let project_name = Project::find(task.project_id)
            .await?
            .map(|p| p.name)
            .unwrap_or_else(|| "Unknown".to_string());

        let subject = format!("[TaskFlow] Task {}: {}", self.event, task.title);
        let body = format!(
            "Task '{}' in project '{}' was {}.\nStatus: {}\nPriority: {}",
            task.title, project_name, self.event, task.status, task.priority
        );

        let is_testing = std::env::var("APP_ENV").unwrap_or_default() == "testing";
        if !is_testing
            && let Some(host) = std::env::var("MAIL_HOST").ok().filter(|h| !h.is_empty())
        {
            let port = std::env::var("MAIL_PORT").unwrap_or_else(|_| "1025".to_string());
            let from = std::env::var("MAIL_FROM_ADDRESS")
                .unwrap_or_else(|_| "noreply@taskflow.local".to_string());

            if let Err(err) = send_smtp(&host, &port, &from, &user.email, &subject, &body).await {
                tracing::error!(task_id = task.id, error = %err, "smtp delivery failed");
            }
        }

        tracing::info!(
            task_id = task.id,
            event = %self.event,
            recipient = %user.email,
            "async task notification sent"
        );

        Ok(())
    }
}

async fn send_smtp(
    host: &str,
    port: &str,
    from: &str,
    to: &str,
    subject: &str,
    body: &str,
) -> std::io::Result<()> {
    let stream = TcpStream::connect(format!("{host}:{port}")).await?;
    let (reader, mut writer) = stream.into_split();
    let mut lines = BufReader::new(reader).lines();

    let _ = lines.next_line().await?;
    for cmd in [
        "HELO taskflow.local\r\n".to_string(),
        format!("MAIL FROM:<{from}>\r\n"),
        format!("RCPT TO:<{to}>\r\n"),
        "DATA\r\n".to_string(),
    ] {
        writer.write_all(cmd.as_bytes()).await?;
        let _ = lines.next_line().await?;
    }

    let payload = format!(
        "From: {from}\r\nTo: {to}\r\nSubject: {subject}\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\n\r\n{body}\r\n.\r\n"
    );
    writer.write_all(payload.as_bytes()).await?;
    let _ = lines.next_line().await?;
    writer.write_all(b"QUIT\r\n").await?;

    Ok(())
}
