use app::models::User;
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_can_view_login_and_register_pages(app: Application) {
    app.get("/login").await.assert_ok();
    app.get("/register").await.assert_ok();
}

#[laravel::test]
async fn guests_are_redirected_from_projects(app: Application) {
    app.get("/projects").await.assert_redirect_to("/login");
}

#[laravel::test]
async fn users_can_register_and_logout(app: Application) {
    let registered = app
        .post("/register")
        .json(json!({
            "name": "Alice Tester",
            "email": "alice@example.com",
            "password": "password123",
            "password_confirmation": "password123",
        }))
        .await;

    registered.assert_redirect_to("/projects");

    app.get("/projects")
        .with_cookies_from(&registered)
        .await
        .assert_ok();

    let logged_out = app
        .post("/logout")
        .with_cookies_from(&registered)
        .await;

    logged_out.assert_redirect_to("/");

    app.get("/projects")
        .with_cookies_from(&logged_out)
        .await
        .assert_redirect_to("/login");
}

#[laravel::test]
async fn users_can_log_in_with_valid_credentials(app: Application) {
    create!(User {
        name: "Bob Tester",
        email: "bob@example.com",
        password: "password123",
    })
    .await
    .unwrap();

    app.post("/login")
        .json(json!({
            "email": "bob@example.com",
            "password": "password123",
        }))
        .await
        .assert_redirect_to("/projects");
}
