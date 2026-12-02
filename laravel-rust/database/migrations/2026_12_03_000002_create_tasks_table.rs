use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("tasks", |table| {
            table.id();
            table.foreign_id("project_id").constrained().cascade_on_delete();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.string("title");
            table.text("description").nullable();
            table.string("status").default("todo");
            table.string("priority").default("medium");
            table.string("due_date").nullable();
            table.string("attachment_path").nullable();
            table.timestamps();

            table.index(["project_id"]);
            table.index(["user_id"]);
        })
        .await
}
