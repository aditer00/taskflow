use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{Project, ProjectPolicy, Task, User};

#[derive(Serialize)]
struct ProjectSummary {
    id: i64,
    name: String,
    description: Option<String>,
    tasks_count: usize,
    done_count: usize,
    created_at: String,
}

#[laravel::auth::page(home)]
pub async fn index(user: Authenticated<User>) -> laravel::Result<Page> {
    let projects = Project::query()
        .filter(Project::user_id.eq(user.id))
        .order_by(Project::created_at.desc())
        .get()
        .await?;

    let tasks = Task::query()
        .filter(Task::user_id.eq(user.id))
        .get()
        .await?;

    let summaries: Vec<ProjectSummary> = projects
        .into_iter()
        .map(|project| {
            let mut tasks_count = 0usize;
            let mut done_count = 0usize;
            for task in &tasks {
                if task.project_id == project.id {
                    tasks_count += 1;
                    if task.status == "done" {
                        done_count += 1;
                    }
                }
            }

            ProjectSummary {
                id: project.id,
                name: project.name,
                description: project.description,
                tasks_count,
                done_count,
                created_at: project.created_at.to_string(),
            }
        })
        .collect();

    Ok(inertia::render(
        "Projects/Index",
        props! {
            projects => summaries,
        },
    ))
}

#[laravel::input]
#[validate(authenticated)]
pub struct CreateProjectInput {
    #[validate(required, max_length(120))]
    pub name: String,
    #[validate(max_length(1000))]
    pub description: Option<String>,
}

pub async fn store(
    user: Authenticated<User>,
    form: Valid<CreateProjectInput>,
) -> laravel::Result<Redirect> {
    let description = form
        .description
        .as_deref()
        .filter(|s| !s.is_empty())
        .map(str::to_owned);

    create!(Project {
        user_id: user.id,
        name: &form.name,
        description,
    })
    .await?;

    Ok(Redirect::to("/projects").with("status", "Project created."))
}

pub async fn show(user: Authenticated<User>, project: Project) -> laravel::Result<Page> {
    user.authorize(ProjectPolicy::view, &project).await?;

    let tasks = Task::query()
        .filter(Task::project_id.eq(project.id))
        .order_by(Task::created_at.desc())
        .get()
        .await?;

    Ok(inertia::render(
        "Projects/Show",
        props! {
            project => project,
            tasks => tasks,
        },
    ))
}

pub async fn destroy(user: Authenticated<User>, project: Project) -> laravel::Result<Redirect> {
    user.authorize(ProjectPolicy::delete, &project).await?;

    let tasks = Task::query()
        .filter(Task::project_id.eq(project.id))
        .get()
        .await?;

    for task in tasks {
        if let Some(path) = task.attachment_path {
            let _ = laravel::storage::disk("s3")?.delete(&path).await;
        }
    }

    project.delete().await?;

    Ok(Redirect::to("/projects").with("status", "Project deleted."))
}
