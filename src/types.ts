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

export type Category = 'Logement' | 'Alimentation' | 'Transport' | 'Loisirs' | 'Santé' | 'Autre';

export const CATEGORIES: Category[] = [
  'Logement',
  'Alimentation',
  'Transport',
  'Loisirs',
  'Santé',
  'Autre',
];
