export type Session = {
    id: string;
    title: string;
    tags: string[];
    mins: number | string | null;
    difficulty: string | null;
    popularity: number;
    updatedAt: string;
    completed: boolean;
};