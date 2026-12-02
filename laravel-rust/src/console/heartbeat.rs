use laravel::console::{Console, command};

use crate::models::Task;

#[command("tasks:heartbeat")]
pub async fn tasks_heartbeat(console: &mut Console) -> laravel::Result<()> {
    let tasks = Task::query().get().await?;
    let total = tasks.len();
    let open = tasks.iter().filter(|t| t.status != "done").count();

    tracing::info!(
        total_tasks = total,
        open_tasks = open,
        "scheduler heartbeat"
    );

    console.info(format!("Heartbeat emitted: total={total}, open={open}"));

    Ok(())
}
