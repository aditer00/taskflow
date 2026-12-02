import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

export default function Register() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    function handleSubmit(event: FormEvent) {
        event.preventDefault();
        post('/register');
    }

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-white px-4 py-12 text-[#37352f]">
            <Head title="Sign up · TaskFlow" />

            <div className="w-full max-w-[360px]">
                <div className="flex flex-col items-center text-center">
                    <Link
                        href="/"
                        className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1a1a1a] text-base font-bold text-white"
                        aria-label="TaskFlow home"
                    >
                        T
                    </Link>

                    <h1 className="mt-6 text-[22px] font-semibold leading-snug tracking-tight text-[#1a1a1a]">
                        Create your workspace.
                    </h1>
                    <p className="text-[22px] font-medium leading-snug tracking-tight text-[#9b9a97]">
                        Sign up for your TaskFlow account
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="mt-8 space-y-4">
                    <div>
                        <label
                            htmlFor="name"
                            className="block text-xs font-medium text-[#5d5b54]"
                        >
                            Full name
                        </label>
                        <input
                            id="name"
                            type="text"
                            name="name"
                            autoComplete="name"
                            required
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder="Enter your name..."
                            className="mt-1.5 block min-h-[44px] w-full rounded-md border border-[#dfdedc] bg-white px-3 text-sm text-[#1a1a1a] placeholder:text-[#9b9a97] focus:border-[#0075de]"
                        />
                        {errors.name && (
                            <p className="mt-1.5 text-xs text-[#c9372c]">{errors.name}</p>
                        )}
                    </div>

                    <div>
                        <label
                            htmlFor="email"
                            className="block text-xs font-medium text-[#5d5b54]"
                        >
                            Email
                        </label>
                        <input
                            id="email"
                            type="email"
                            name="email"
                            autoComplete="email"
                            required
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder="Enter your email address..."
                            className="mt-1.5 block min-h-[44px] w-full rounded-md border border-[#dfdedc] bg-white px-3 text-sm text-[#1a1a1a] placeholder:text-[#9b9a97] focus:border-[#0075de]"
                        />
                        {errors.email && (
                            <p className="mt-1.5 text-xs text-[#c9372c]">{errors.email}</p>
                        )}
                    </div>

                    <div>
                        <label
                            htmlFor="password"
                            className="block text-xs font-medium text-[#5d5b54]"
                        >
                            Password
                        </label>
                        <input
                            id="password"
                            type="password"
                            name="password"
                            autoComplete="new-password"
                            required
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            placeholder="Create a password..."
                            className="mt-1.5 block min-h-[44px] w-full rounded-md border border-[#dfdedc] bg-white px-3 text-sm text-[#1a1a1a] placeholder:text-[#9b9a97] focus:border-[#0075de]"
                        />
                        {errors.password && (
                            <p className="mt-1.5 text-xs text-[#c9372c]">{errors.password}</p>
                        )}
                    </div>

                    <div>
                        <label
                            htmlFor="password_confirmation"
                            className="block text-xs font-medium text-[#5d5b54]"
                        >
                            Confirm password
                        </label>
                        <input
                            id="password_confirmation"
                            type="password"
                            name="password_confirmation"
                            autoComplete="new-password"
                            required
                            value={data.password_confirmation}
                            onChange={(e) => setData('password_confirmation', e.target.value)}
                            placeholder="Repeat your password..."
                            className="mt-1.5 block min-h-[44px] w-full rounded-md border border-[#dfdedc] bg-white px-3 text-sm text-[#1a1a1a] placeholder:text-[#9b9a97] focus:border-[#0075de]"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="mt-2 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-md bg-[#0075de] px-4 text-sm font-medium text-white transition hover:bg-[#005bab] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {processing ? 'Creating account...' : 'Continue'}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-[#5d5b54]">
                    Already have an account?{' '}
                    <Link
                        href="/login"
                        className="font-medium text-[#37352f] underline decoration-[#dfdedc] underline-offset-4 hover:text-[#0075de]"
                    >
                        Sign in
                    </Link>
                </p>
            </div>
        </div>
    );
}
