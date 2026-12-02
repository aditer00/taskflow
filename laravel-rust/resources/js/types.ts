export interface User {
    id: number;
    name: string;
    email: string;
}

export interface SharedProps {
    name: string;
    status: string | null;
    auth: {
        user: User | null;
    };
    [key: string]: unknown;
}

export interface ProjectSummary {
    id: number;
    name: string;
    description: string | null;
    tasks_count: number;
    done_count: number;
    created_at: string;
}

export interface Project {
    id: number;
    user_id: number;
    name: string;
    description: string | null;
    created_at: string;
    updated_at: string;
}

export interface Task {
    id: number;
    project_id: number;
    user_id: number;
    title: string;
    description: string | null;
    status: 'todo' | 'in_progress' | 'done';
    priority: 'low' | 'medium' | 'high';
    due_date: string | null;
    attachment_path: string | null;
    created_at: string;
    updated_at: string;
}
