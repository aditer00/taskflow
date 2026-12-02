use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::http::middleware::LimitUploads;
use laravel::prelude::*;

use crate::http::handlers::{auth, health, projects, tasks, welcome};

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);
    route.get("/health", health::show);

    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/login", auth::show_login);
        route.post("/login", auth::login);
        route.get("/register", auth::show_register);
        route.post("/register", auth::register);
    });

    route.middleware(Authenticate).group(|route| {
        route.post("/logout", auth::logout);

        route.get("/projects", projects::index);
        route.post("/projects", projects::store);
        route.get("/projects/{project}", projects::show);
        route.delete("/projects/{project}", projects::destroy);

        route
            .post("/projects/{project}/tasks", tasks::store)
            .middleware(LimitUploads::megabytes(10));
        route.patch("/tasks/{task}", tasks::update_status);
        route.delete("/tasks/{task}", tasks::destroy);
        route.get("/tasks/{task}/attachment", tasks::download);
    });

    route.fallback(async || laravel::abort(404));
}
