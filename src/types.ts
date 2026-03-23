export interface UserProfile {
  name: string;
  avatarUrl: string;
  bio: string;
}

export interface Alarm {
  id: string;
  time: string; // HH:mm
  label: string;
  category: string;
  task: string;
  isActive: boolean;
  days: number[]; // 0-6
}

export interface VaultEntry {
  id: string;
  title: string;
  content: string;
  category: string;
  createdAt: number;
  updatedAt: number;
}

export type Category = 'Professional SEO' | 'Design Assets' | 'Personal Reminders' | 'Client Links' | 'Private Notes';

export const CATEGORIES: Category[] = [
  'Professional SEO',
  'Design Assets',
  'Personal Reminders',
  'Client Links',
  'Private Notes'
];
