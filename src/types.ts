export interface UserProfile {
  userId: string;
  monthlyBudget: number;
  currency: string;
  updatedAt: any;
}

export interface Expense {
  id: string;
  userId: string;
  amount: number;
  category: string;
  description: string;
  date: string;
  createdAt: any;
}

export interface Project {
  id: string;
  userId: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  createdAt: any;
}

export interface AppNote {
  id: string;
  userId: string;
  title: string;
  content?: string;
  type: 'note' | 'folder' | 'schema';
  color?: string;
  emoji?: string;
  imageUrl?: string;
  x?: number;
  y?: number;
  linkedNoteIds?: string[];
  parentId?: string;
  createdAt: any;
  updatedAt: any;
}

export type Category = 'Logement' | 'Alimentation' | 'Transport' | 'Loisirs' | 'Santé' | 'Autre';

export const CATEGORIES: Category[] = [
  'Logement',
  'Alimentation',
  'Transport',
  'Loisirs',
  'Santé',
  'Autre',
];
