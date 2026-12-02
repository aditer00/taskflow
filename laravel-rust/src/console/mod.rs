mod heartbeat;
mod init_bucket;
mod inspire;

use laravel::schedule::{self, Schedule};

#[schedule::tasks]
fn schedule(schedule: &mut Schedule) {
    schedule.command("tasks:heartbeat").every_minute();
}
