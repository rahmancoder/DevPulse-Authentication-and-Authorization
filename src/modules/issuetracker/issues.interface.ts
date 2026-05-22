export interface IIssue {
    id: number;
    title: string;
    description: string;
    type: string;
    status?: string;
    reporter_id: number;
    created_at: Date;
    updated_at: Date;
}

export interface IssueQuery {
    sort?: "newest" | "oldest";
    type?: "bug" | "feature_request";
    status?: "open" | "in_progress" | "resolved";
}

