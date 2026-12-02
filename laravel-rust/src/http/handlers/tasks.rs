use laravel::auth::Authenticated;
use laravel::http::UploadedFile;
use laravel::model::{create, update};
use laravel::prelude::*;

use crate::jobs::SendTaskNotification;
use crate::models::{Project, ProjectPolicy, Task, TaskPolicy, User};

#[laravel::input]
#[validate(authenticated)]
pub struct CreateTaskInput {
    #[validate(required, max_length(160))]
    pub title: String,
    #[validate(max_length(2000))]
    pub description: Option<String>,
    #[validate(required, one_of("low", "medium", "high"))]
    pub priority: String,
    #[validate(max_length(32))]
    pub due_date: Option<String>,
    #[validate(
        extensions("pdf", "png", "jpg", "jpeg", "txt", "md"),
        max_kilobytes(5120)
    )]
    pub attachment: Option<UploadedFile>,
}

pub async fn store(
    user: Authenticated<User>,
    project: Project,
    form: Valid<CreateTaskInput>,
) -> laravel::Result<Redirect> {
    user.authorize(ProjectPolicy::view, &project).await?;

    let attachment_path = match form.attachment.as_ref() {
        Some(file) => Some(file.store("attachments").disk("s3").await?),
        None => None,
    };

    let description = form
        .description
        .as_deref()
        .filter(|s| !s.is_empty())
        .map(str::to_owned);

    let due_date = form
        .due_date
        .as_deref()
        .filter(|s| !s.is_empty())
        .map(str::to_owned);

    let task = create!(Task {
        project_id: project.id,
        user_id: user.id,
        title: &form.title,
        description,
        status: "todo",
        priority: &form.priority,
        due_date,
        attachment_path,
    })
    .await?;

    SendTaskNotification {
        task_id: task.id,
        event: "created".to_string(),
    }
    .dispatch()
    .await?;

    Ok(Redirect::to(format!("/projects/{}", project.id)).with("status", "Task created."))
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateTaskStatusInput {
    #[validate(required, one_of("todo", "in_progress", "done"))]
    pub status: String,
}

pub async fn update_status(
    user: Authenticated<User>,
    mut task: Task,
    form: Valid<UpdateTaskStatusInput>,
) -> laravel::Result<Redirect> {
    user.authorize(TaskPolicy::update, &task).await?;

    let became_done = task.status != "done" && form.status == "done";
    let project_id = task.project_id;
    let task_id = task.id;

    update!(task {
        status: &form.status,
    })
    .await?;

    if became_done {
        SendTaskNotification {
            task_id,
            event: "completed".to_string(),
        }
        .dispatch()
        .await?;
    }

    Ok(Redirect::to(format!("/projects/{project_id}")).with("status", "Task updated."))
}

pub async fn destroy(user: Authenticated<User>, task: Task) -> laravel::Result<Redirect> {
    user.authorize(TaskPolicy::delete, &task).await?;

    let project_id = task.project_id;

    if let Some(ref path) = task.attachment_path {
        let _ = laravel::storage::disk("s3")?.delete(path).await;
    }

    task.delete().await?;

    Ok(Redirect::to(format!("/projects/{project_id}")).with("status", "Task deleted."))
}

pub async fn download(user: Authenticated<User>, task: Task) -> laravel::Result<Response> {
    user.authorize(TaskPolicy::view, &task).await?;

    let Some(path) = task.attachment_path else {
        return Ok(laravel::abort(404).into_response());
    };

    let response = laravel::storage::disk("s3")?.download(&path)?;
    Ok(response.into_response())
}
