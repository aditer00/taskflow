import { Link, router, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import type { SharedProps } from '../types';

interface AppLayoutProps {
    children: ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
    const { auth, status } = usePage<SharedProps>().props;
    const user = auth?.user ?? null;

    function handleLogout() {
        router.post('/logout');
    }

    return (
        <div className="min-h-screen bg-white text-[#37352f]">
            <header className="sticky top-0 z-20 border-b border-[#e9e9e7] bg-white/95 backdrop-blur-sm">
                <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
                    <div className="flex items-center gap-6">
                        <Link
                            href="/"
                            className="inline-flex min-h-[44px] items-center gap-2.5 text-sm font-semibold tracking-tight text-[#1a1a1a]"
                        >
                            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#1a1a1a] text-xs font-bold text-white">
                                T
                            </span>
                            <span>TaskFlow</span>
                            <span className="rounded bg-[#f6f5f4] px-1.5 py-0.5 text-[11px] font-medium text-[#5d5b54]">
                                Rust
                            </span>
                        </Link>

                        <nav className="hidden items-center gap-1 sm:flex" aria-label="Primary">
                            {user && (
                                <Link
                                    href="/projects"
                                    className="inline-flex min-h-[44px] items-center rounded-md px-3 text-sm font-medium text-[#5d5b54] transition hover:bg-[#f6f5f4] hover:text-[#1a1a1a]"
                                >
                                    Projects
                                </Link>
                            )}
                            <a
                                href="/health"
                                className="inline-flex min-h-[44px] items-center rounded-md px-3 text-sm font-medium text-[#5d5b54] transition hover:bg-[#f6f5f4] hover:text-[#1a1a1a]"
                            >
                                Health
                            </a>
                        </nav>
                    </div>

                    <div className="flex items-center gap-2">
                        {user ? (
                            <>
                                <span className="hidden text-sm text-[#5d5b54] sm:inline">
                                    {user.name}
                                </span>
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="inline-flex min-h-[44px] cursor-pointer items-center rounded-md border border-[#dfdedc] bg-white px-3.5 text-sm font-medium text-[#37352f] transition hover:bg-[#f6f5f4]"
                                >
                                    Sign out
                                </button>
                            </>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    className="inline-flex min-h-[44px] items-center rounded-md px-3.5 text-sm font-medium text-[#37352f] transition hover:bg-[#f6f5f4]"
                                >
                                    Sign in
                                </Link>
                                <Link
                                    href="/register"
                                    className="inline-flex min-h-[44px] items-center rounded-md bg-[#0075de] px-4 text-sm font-medium text-white transition hover:bg-[#005bab]"
                                >
                                    Get started
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </header>

            {status && (
                <div className="mx-auto max-w-5xl px-4 pt-4 sm:px-6">
                    <div
                        role="status"
                        className="rounded-lg border border-[#d6e9fb] bg-[#f4f9fe] px-4 py-3 text-sm text-[#005bab]"
                    >
                        {status}
                    </div>
                </div>
            )}

            <main>{children}</main>
        </div>
    );
}
