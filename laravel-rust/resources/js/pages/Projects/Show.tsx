import { Head, Link, router, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { useRef } from 'react';

import AppLayout from '../../layouts/AppLayout';
import type { Project, Task } from '../../types';

interface Props {
    project: Project;
    tasks: Task[];
}

const priorityBadge: Record<Task['priority'], string> = {
    low: 'bg-[#f6f5f4] text-[#5d5b54]',
    medium: 'bg-[#fff7ed] text-[#b45309]',
    high: 'bg-[#fef2f2] text-[#c9372c]',
};

export default function ProjectShow({ project, tasks }: Props) {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const { data, setData, post, processing, errors, reset } = useForm<{
        title: string;
        description: string;
        priority: 'low' | 'medium' | 'high';
        due_date: string;
        attachment: File | null;
    }>({
        title: '',
        description: '',
        priority: 'medium',
        due_date: '',
        attachment: null,
    });

    const totalCount = tasks.length;
    const doneCount = tasks.filter((task) => task.status === 'done').length;
    const openCount = totalCount - doneCount;

    function handleCreateTask(event: FormEvent) {
        event.preventDefault();
        post(`/projects/${project.id}/tasks`, {
            forceFormData: true,
            onSuccess: () => {
                reset();
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
            },
        });
    }

    function handleStatusChange(task: Task, nextStatus: Task['status']) {
        router.patch(
            `/tasks/${task.id}`,
            { status: nextStatus },
            { preserveScroll: true },
        );
    }

    function handleDeleteTask(task: Task) {
        if (!window.confirm(`Delete task "${task.title}"?`)) {
            return;
        }
        router.delete(`/tasks/${task.id}`, { preserveScroll: true });
    }

    return (
        <AppLayout>
            <Head title={`${project.name} · TaskFlow`} />

            <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                        <Link
                            href="/projects"
                            className="inline-flex min-h-[36px] items-center text-xs font-medium text-[#5d5b54] hover:text-[#0075de]"
                        >
                            Back to projects
                        </Link>
                        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#1a1a1a]">
                            {project.name}
                        </h1>
                        {project.description && (
                            <p className="mt-1 text-sm text-[#5d5b54]">{project.description}</p>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md border border-[#e9e9e7] bg-[#fafaf9] px-3 py-1.5 text-xs font-medium text-[#37352f]">
                            Total: {totalCount}
                        </span>
                        <span className="rounded-md border border-[#d6e9fb] bg-[#f4f9fe] px-3 py-1.5 text-xs font-medium text-[#005bab]">
                            Open: {openCount}
                        </span>
                        <span className="rounded-md border border-[#dcfce7] bg-[#f0fdf4] px-3 py-1.5 text-xs font-medium text-[#15803d]">
                            Done: {doneCount}
                        </span>
                    </div>
                </div>

                <section className="mt-8 rounded-xl border border-[#e9e9e7] bg-[#fafaf9] p-5 sm:p-6">
                    <h2 className="text-sm font-semibold text-[#1a1a1a]">Add task</h2>
                    <form onSubmit={handleCreateTask} className="mt-4 space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="task-title"
                                    className="block text-xs font-medium text-[#5d5b54]"
                                >
                                    Title
                                </label>
                                <input
                                    id="task-title"
                                    type="text"
                                    required
                                    value={data.title}
                                    onChange={(e) => setData('title', e.target.value)}
                                    placeholder="Configure Redis session store"
                                    className="mt-1.5 block min-h-[44px] w-full rounded-md border border-[#dfdedc] bg-white px-3 text-sm text-[#1a1a1a] placeholder:text-[#9b9a97] focus:border-[#0075de]"
                                />
                                {errors.title && (
                                    <p className="mt-1 text-xs text-[#c9372c]">{errors.title}</p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label
                                        htmlFor="task-priority"
                                        className="block text-xs font-medium text-[#5d5b54]"
                                    >
                                        Priority
                                    </label>
                                    <select
                                        id="task-priority"
                                        value={data.priority}
                                        onChange={(e) =>
                                            setData(
                                                'priority',
                                                e.target.value as 'low' | 'medium' | 'high',
                                            )
                                        }
                                        className="mt-1.5 block min-h-[44px] w-full rounded-md border border-[#dfdedc] bg-white px-3 text-sm text-[#1a1a1a] focus:border-[#0075de]"
                                    >
                                        <option value="low">Low</option>
                                        <option value="medium">Medium</option>
                                        <option value="high">High</option>
                                    </select>
                                    {errors.priority && (
                                        <p className="mt-1 text-xs text-[#c9372c]">
                                            {errors.priority}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="task-due-date"
                                        className="block text-xs font-medium text-[#5d5b54]"
                                    >
                                        Due date
                                    </label>
                                    <input
                                        id="task-due-date"
                                        type="date"
                                        value={data.due_date}
                                        onChange={(e) => setData('due_date', e.target.value)}
                                        className="mt-1.5 block min-h-[44px] w-full rounded-md border border-[#dfdedc] bg-white px-3 text-sm text-[#1a1a1a] focus:border-[#0075de]"
                                    />
                                    {errors.due_date && (
                                        <p className="mt-1 text-xs text-[#c9372c]">
                                            {errors.due_date}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="task-description"
                                    className="block text-xs font-medium text-[#5d5b54]"
                                >
                                    Description (optional)
                                </label>
                                <input
                                    id="task-description"
                                    type="text"
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    placeholder="Additional notes or acceptance criteria"
                                    className="mt-1.5 block min-h-[44px] w-full rounded-md border border-[#dfdedc] bg-white px-3 text-sm text-[#1a1a1a] placeholder:text-[#9b9a97] focus:border-[#0075de]"
                                />
                                {errors.description && (
                                    <p className="mt-1 text-xs text-[#c9372c]">
                                        {errors.description}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="task-attachment"
                                    className="block text-xs font-medium text-[#5d5b54]"
                                >
                                    Attachment (pdf, png, jpg, txt, md up to 5 MB)
                                </label>
                                <input
                                    ref={fileInputRef}
                                    id="task-attachment"
                                    type="file"
                                    accept=".pdf,.png,.jpg,.jpeg,.txt,.md"
                                    onChange={(e) =>
                                        setData('attachment', e.target.files?.[0] ?? null)
                                    }
                                    className="mt-1.5 block min-h-[44px] w-full rounded-md border border-[#dfdedc] bg-white px-3 py-2 text-sm text-[#37352f] file:mr-3 file:rounded file:border-0 file:bg-[#f6f5f4] file:px-2.5 file:py-1 file:text-xs file:font-medium file:text-[#1a1a1a]"
                                />
                                {errors.attachment && (
                                    <p className="mt-1 text-xs text-[#c9372c]">
                                        {errors.attachment}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div>
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-md bg-[#0075de] px-5 text-sm font-medium text-white transition hover:bg-[#005bab] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {processing ? 'Saving...' : 'Add task'}
                            </button>
                        </div>
                    </form>
                </section>

                {tasks.length === 0 ? (
                    <div className="mt-8 rounded-xl border border-dashed border-[#dfdedc] bg-white p-10 text-center">
                        <p className="text-sm font-medium text-[#1a1a1a]">No tasks in this project</p>
                        <p className="mt-1 text-sm text-[#5d5b54]">
                            Add a task above to trigger background queue notifications and S3 uploads.
                        </p>
                    </div>
                ) : (
                    <ul className="mt-8 divide-y divide-[#e9e9e7] rounded-xl border border-[#e9e9e7] bg-white">
                        {tasks.map((task) => (
                            <li
                                key={task.id}
                                className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
                            >
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span
                                            className={`text-sm font-medium ${
                                                task.status === 'done'
                                                    ? 'text-[#9b9a97] line-through'
                                                    : 'text-[#1a1a1a]'
                                            }`}
                                        >
                                            {task.title}
                                        </span>
                                        <span
                                            className={`rounded px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide ${
                                                priorityBadge[task.priority]
                                            }`}
                                        >
                                            {task.priority}
                                        </span>
                                        {task.due_date && (
                                            <span className="text-xs text-[#5d5b54]">
                                                Due {task.due_date}
                                            </span>
                                        )}
                                    </div>

                                    {task.description && (
                                        <p className="mt-1 text-sm text-[#5d5b54]">
                                            {task.description}
                                        </p>
                                    )}

                                    {task.attachment_path && (
                                        <div className="mt-2">
                                            <a
                                                href={`/tasks/${task.id}/attachment`}
                                                className="inline-flex min-h-[32px] items-center rounded border border-[#dfdedc] bg-[#fafaf9] px-2.5 text-xs font-medium text-[#0075de] hover:border-[#0075de] hover:bg-[#f4f9fe]"
                                            >
                                                Download attachment
                                            </a>
                                        </div>
                                    )}
                                </div>

                                <div className="flex items-center gap-2">
                                    <label className="sr-only" htmlFor={`status-${task.id}`}>
                                        Status for {task.title}
                                    </label>
                                    <select
                                        id={`status-${task.id}`}
                                        value={task.status}
                                        onChange={(e) =>
                                            handleStatusChange(
                                                task,
                                                e.target.value as Task['status'],
                                            )
                                        }
                                        className="min-h-[44px] rounded-md border border-[#dfdedc] bg-white px-3 text-xs font-medium text-[#37352f] focus:border-[#0075de]"
                                    >
                                        <option value="todo">To do</option>
                                        <option value="in_progress">In progress</option>
                                        <option value="done">Done</option>
                                    </select>

                                    <button
                                        type="button"
                                        onClick={() => handleDeleteTask(task)}
                                        className="inline-flex min-h-[44px] cursor-pointer items-center rounded-md border border-[#dfdedc] bg-white px-3 text-xs font-medium text-[#5d5b54] hover:border-[#fca5a5] hover:bg-[#fef2f2] hover:text-[#c9372c]"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </AppLayout>
    );
}
