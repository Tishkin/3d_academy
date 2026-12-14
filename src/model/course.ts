export interface Resource {
    label: string;
    url: string;
}
export interface Lesson {
    id: number;
    page: number;
    title: string;
    blocks: {
        type: string;
        text: string;
    }[];
    resources: Resource[];
    minutes: number;
}
export interface Question {
    id: number;
    prompt: string;
    options: string[];
    correct: number;
    why: string;
    critical: boolean;
}
export interface Module {
    id: number;
    title: string;
    lessons: number[];
    questions: Question[];
    situation: string;
    rubric: string[];
    icon: string;
}
export interface Task {
    id: number;
    title: string;
    max: number;
    description: string;
    criteria: {
        points: number;
        text: string;
    }[];
}
export interface Course {
    lessons: Lesson[];
    modules: Module[];
    tasks: Task[];
    resources: Resource[];
}
