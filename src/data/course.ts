import raw from './course-data.json';
import type { Course } from '../model/course';
export const course: Course = raw;
export const { lessons, modules, tasks, resources } = course;
export const order = modules.flatMap(m => m.lessons);
export const lessonBy = (id: number) => lessons.find(l => l.id === id);
export const moduleBy = (id: number) => modules.find(m => m.id === id);
export const moduleFor = (id: number) => modules.find(m => m.lessons.includes(id))!;
