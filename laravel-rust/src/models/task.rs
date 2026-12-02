use laravel::auth::policy;
use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::{Project, User};

#[model]
pub struct Task {
    pub id: i64,
    pub project_id: i64,
    pub user_id: i64,
    pub title: String,
    pub description: Option<String>,
    #[default]
    pub status: String,
    #[default]
    pub priority: String,
    pub due_date: Option<String>,
    pub attachment_path: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub project: BelongsTo<Project>,
    #[belongs_to]
    pub user: BelongsTo<User>,
}

pub struct TaskPolicy;

#[policy]
impl TaskPolicy {
    pub fn view(user: &User, task: &Task) -> bool {
        user.id == task.user_id
    }

    pub fn update(user: &User, task: &Task) -> bool {
        user.id == task.user_id
    }

    pub fn delete(user: &User, task: &Task) -> bool {
        user.id == task.user_id
    }
}

#[factory(Task)]
pub struct TaskFactory;

impl TaskFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Task> {
        create!(Task {
            project_id: 1,
            user_id: 1,
            title: fake.sentence(),
            description: None::<String>,
            status: "todo",
            priority: "medium",
            due_date: None::<String>,
            attachment_path: None::<String>,
        })
    }
}
