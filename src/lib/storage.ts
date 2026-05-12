
import { AppNote, Expense, Project, UserProfile } from '../types';

const KEYS = {
  NOTES: 'visual_notes_notes',
  EXPENSES: 'visual_notes_expenses',
  PROJECTS: 'visual_notes_projects',
  PROFILE: 'visual_notes_profile',
};

const get = <T>(key: string, defaultValue: T): T => {
  const saved = localStorage.getItem(key);
  if (!saved) return defaultValue;
  try {
    return JSON.parse(saved);
  } catch (e) {
    console.error(`Failed to parse storage key ${key}`, e);
    return defaultValue;
  }
};

const set = (key: string, value: any) => {
  localStorage.setItem(key, JSON.stringify(value));
};

export const storage = {
  getNotes: () => get<AppNote[]>(KEYS.NOTES, []),
  setNotes: (notes: AppNote[]) => set(KEYS.NOTES, notes),
  
  getExpenses: () => get<Expense[]>(KEYS.EXPENSES, []),
  setExpenses: (expenses: Expense[]) => set(KEYS.EXPENSES, expenses),
  
  getProjects: () => get<Project[]>(KEYS.PROJECTS, []),
  setProjects: (projects: Project[]) => set(KEYS.PROJECTS, projects),
  
  getProfile: () => get<UserProfile | null>(KEYS.PROFILE, null),
  setProfile: (profile: UserProfile) => set(KEYS.PROFILE, profile),
};
