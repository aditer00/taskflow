use app::models::{Project, Task, User};
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn authenticated_user_can_create_and_view_project_and_tasks(app: Application) {
    let user = create!(User {
        name: "Owner",
        email: "owner@example.com",
        password: "password123",
    })
    .await
    .unwrap();

    app.post("/projects")
        .acting_as(&user)
        .json(json!({
            "name": "12-Factor Rust",
            "description": "Case study project",
        }))
        .await
        .assert_redirect_to("/projects");

    let project = Project::query()
        .filter(Project::user_id.eq(user.id))
        .first()
        .await
        .unwrap()
        .expect("project created");

    app.get(&format!("/projects/{}", project.id))
        .acting_as(&user)
        .await
        .assert_ok();

    app.post(&format!("/projects/{}/tasks", project.id))
        .acting_as(&user)
        .json(json!({
            "title": "Verify queue worker",
            "description": "Ensure Mailpit receives email",
            "priority": "high",
            "due_date": "2026-12-31",
        }))
        .await
        .assert_redirect_to(&format!("/projects/{}", project.id));

    let task = Task::query()
        .filter(Task::project_id.eq(project.id))
        .first()
        .await
        .unwrap()
        .expect("task created");

    assert_eq!(task.status, "todo");
    assert_eq!(task.priority, "high");

    app.patch(&format!("/tasks/{}", task.id))
        .acting_as(&user)
        .json(json!({ "status": "done" }))
        .await
        .assert_redirect_to(&format!("/projects/{}", project.id));

    let updated = Task::query()
        .filter(Task::id.eq(task.id))
        .first()
        .await
        .unwrap()
        .expect("task exists");
    assert_eq!(updated.status, "done");

    app.delete(&format!("/tasks/{}", task.id))
        .acting_as(&user)
        .await
        .assert_redirect_to(&format!("/projects/{}", project.id));

    let remaining = Task::query()
        .filter(Task::id.eq(task.id))
        .first()
        .await
        .unwrap();
    assert!(remaining.is_none());
}

#[laravel::test]
async fn users_cannot_access_another_users_project(app: Application) {
    let owner = create!(User {
        name: "Owner",
        email: "owner2@example.com",
        password: "password123",
    })
    .await
    .unwrap();

    let intruder = create!(User {
        name: "Intruder",
        email: "intruder@example.com",
        password: "password123",
    })
    .await
    .unwrap();

    let project = create!(Project {
        user_id: owner.id,
        name: "Private Project",
        description: None::<String>,
    })
    .await
    .unwrap();

    app.get(&format!("/projects/{}", project.id))
        .acting_as(&intruder)
        .await
        .assert_forbidden();

    app.delete(&format!("/projects/{}", project.id))
        .acting_as(&intruder)
        .await
        .assert_forbidden();
}
