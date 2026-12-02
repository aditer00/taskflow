import { Head, Link, router, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

import AppLayout from '../../layouts/AppLayout';
import type { ProjectSummary } from '../../types';

interface Props {
    projects: ProjectSummary[];
}

export default function ProjectsIndex({ projects }: Props) {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        description: '',
    });

    function handleCreate(event: FormEvent) {
        event.preventDefault();
        post('/projects', {
            onSuccess: () => reset(),
        });
    }

    function handleDelete(project: ProjectSummary) {
        if (!window.confirm(`Delete project "${project.name}" and all of its tasks?`)) {
            return;
        }
        router.delete(`/projects/${project.id}`);
    }

    return (
        <AppLayout>
            <Head title="Projects · TaskFlow" />

            <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-[#1a1a1a]">
                            Projects
                        </h1>
                        <p className="mt-1 text-sm text-[#5d5b54]">
                            Create a project to organize tasks, priorities, and file attachments.
                        </p>
                    </div>
                    <p className="text-xs font-medium text-[#5d5b54]">
                        {projects.length} {projects.length === 1 ? 'project' : 'projects'}
                    </p>
                </div>

                <section className="mt-8 rounded-xl border border-[#e9e9e7] bg-[#fafaf9] p-5 sm:p-6">
                    <h2 className="text-sm font-semibold text-[#1a1a1a]">New project</h2>
                    <form
                        onSubmit={handleCreate}
                        className="mt-4 grid gap-4 sm:grid-cols-[1fr_1.4fr_auto] sm:items-start"
                    >
                        <div>
                            <label
                                htmlFor="project-name"
                                className="block text-xs font-medium text-[#5d5b54]"
                            >
                                Name
                            </label>
                            <input
                                id="project-name"
                                type="text"
                                required
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                placeholder="Platform migration"
                                className="mt-1.5 block min-h-[44px] w-full rounded-md border border-[#dfdedc] bg-white px-3 text-sm text-[#1a1a1a] placeholder:text-[#9b9a97] focus:border-[#0075de]"
                            />
                            {errors.name && (
                                <p className="mt-1 text-xs text-[#c9372c]">{errors.name}</p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="project-description"
                                className="block text-xs font-medium text-[#5d5b54]"
                            >
                                Description (optional)
                            </label>
                            <input
                                id="project-description"
                                type="text"
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                                placeholder="Short summary of goals or deliverables"
                                className="mt-1.5 block min-h-[44px] w-full rounded-md border border-[#dfdedc] bg-white px-3 text-sm text-[#1a1a1a] placeholder:text-[#9b9a97] focus:border-[#0075de]"
                            />
                            {errors.description && (
                                <p className="mt-1 text-xs text-[#c9372c]">{errors.description}</p>
                            )}
                        </div>

                        <div className="sm:pt-[22px]">
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-md bg-[#0075de] px-5 text-sm font-medium text-white transition hover:bg-[#005bab] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                            >
                                {processing ? 'Creating...' : 'Create project'}
                            </button>
                        </div>
                    </form>
                </section>

                {projects.length === 0 ? (
                    <div className="mt-8 rounded-xl border border-dashed border-[#dfdedc] bg-white p-10 text-center">
                        <p className="text-sm font-medium text-[#1a1a1a]">No projects yet</p>
                        <p className="mt-1 text-sm text-[#5d5b54]">
                            Use the form above to create your first project.
                        </p>
                    </div>
                ) : (
                    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {projects.map((project) => (
                            <article
                                key={project.id}
                                className="flex flex-col justify-between rounded-xl border border-[#e9e9e7] bg-white p-5 transition hover:border-[#cfcecb]"
                            >
                                <div>
                                    <Link
                                        href={`/projects/${project.id}`}
                                        className="block text-base font-semibold text-[#1a1a1a] hover:text-[#0075de]"
                                    >
                                        {project.name}
                                    </Link>
                                    {project.description && (
                                        <p className="mt-1.5 line-clamp-2 text-sm text-[#5d5b54]">
                                            {project.description}
                                        </p>
                                    )}
                                </div>

                                <div className="mt-5 flex items-center justify-between border-t border-[#f1f1ef] pt-3">
                                    <span className="text-xs font-medium text-[#5d5b54]">
                                        {project.done_count} / {project.tasks_count} done
                                    </span>
                                    <div className="flex items-center gap-2">
                                        <Link
                                            href={`/projects/${project.id}`}
                                            className="inline-flex min-h-[36px] items-center rounded-md px-2.5 text-xs font-medium text-[#0075de] hover:bg-[#f4f9fe]"
                                        >
                                            Open
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(project)}
                                            className="inline-flex min-h-[36px] cursor-pointer items-center rounded-md px-2.5 text-xs font-medium text-[#5d5b54] hover:bg-[#fef2f2] hover:text-[#c9372c]"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
