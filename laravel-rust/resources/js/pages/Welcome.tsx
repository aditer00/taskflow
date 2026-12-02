import { Head, Link, usePage } from '@inertiajs/react';

import AppLayout from '../layouts/AppLayout';
import type { SharedProps } from '../types';

const pillars = [
    {
        title: 'Stateless Rust HTTP binary',
        description:
            'Sessions and cache live in Redis so any number of web instances can scale horizontally without local disk state.',
    },
    {
        title: 'Async queue worker',
        description:
            'Task notifications dispatch to Redis and run in a dedicated queue:work process, delivering mail to Mailpit.',
    },
    {
        title: 'Object storage attachments',
        description:
            'Task files stream to S3-compatible RustFS with server-side extension and 5 MB size validation.',
    },
    {
        title: 'One-off admin & scheduler',
        description:
            'Database migrations, seeders, and the 1-minute tasks:heartbeat command run as isolated processes.',
    },
];

export default function Welcome() {
    const { auth } = usePage<SharedProps>().props;
    const user = auth?.user ?? null;

    return (
        <AppLayout>
            <Head title="TaskFlow" />

            <section className="mx-auto max-w-5xl px-4 pb-20 pt-16 sm:px-6 sm:pt-24">
                <div className="max-w-2xl">
                    <p className="inline-flex items-center rounded-full border border-[#e9e9e7] bg-[#fafaf9] px-3 py-1 text-xs font-medium text-[#5d5b54]">
                        12-Factor App Case Study · Laravel for Rust
                    </p>
                    <h1 className="mt-5 text-4xl font-semibold tracking-tight text-[#1a1a1a] sm:text-5xl">
                        Organize projects and tasks in a calm workspace.
                    </h1>
                    <p className="mt-4 text-base leading-relaxed text-[#5d5b54] sm:text-lg">
                        TaskFlow brings project tracking, file attachments, and background notifications together in a single compiled Rust application backed by PostgreSQL, Redis, and S3 storage.
                    </p>

                    <div className="mt-8 flex flex-wrap items-center gap-3">
                        {user ? (
                            <Link
                                href="/projects"
                                className="inline-flex min-h-[44px] items-center rounded-md bg-[#0075de] px-5 text-sm font-medium text-white transition hover:bg-[#005bab]"
                            >
                                Open workspace
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href="/register"
                                    className="inline-flex min-h-[44px] items-center rounded-md bg-[#0075de] px-5 text-sm font-medium text-white transition hover:bg-[#005bab]"
                                >
                                    Get started
                                </Link>
                                <Link
                                    href="/login"
                                    className="inline-flex min-h-[44px] items-center rounded-md border border-[#dfdedc] bg-white px-5 text-sm font-medium text-[#37352f] transition hover:bg-[#f6f5f4]"
                                >
                                    Sign in
                                </Link>
                            </>
                        )}
                    </div>
                </div>

                <div className="mt-16 grid gap-4 sm:grid-cols-2">
                    {pillars.map((pillar) => (
                        <div
                            key={pillar.title}
                            className="rounded-xl border border-[#e9e9e7] bg-[#fafaf9] p-6"
                        >
                            <h2 className="text-base font-semibold text-[#1a1a1a]">
                                {pillar.title}
                            </h2>
                            <p className="mt-2 text-sm leading-relaxed text-[#5d5b54]">
                                {pillar.description}
                            </p>
                        </div>
                    ))}
                </div>
            </section>
        </AppLayout>
    );
}
