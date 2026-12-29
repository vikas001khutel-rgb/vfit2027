import type { LucideIcon } from 'lucide-react';
import {
  Dumbbell,
  Eye,
  Home,
  LineChart,
  ShieldCheck,
  User,
  Utensils,
  Wallet,
} from 'lucide-react';
import type { NavTab } from '../../types/schema';

export interface NavItemDef {
  id: NavTab;
  label: string;
  icon: LucideIcon;
  sliceTag?: 'Slice 2' | 'Slice 3';
}

export const NAV_ITEMS: NavItemDef[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'diet', label: 'Diet', icon: Utensils },
  { id: 'workout', label: 'Workout', icon: Dumbbell, sliceTag: 'Slice 2' },
  { id: 'progress', label: 'Progress', icon: LineChart, sliceTag: 'Slice 2' },
  { id: 'sobriety', label: 'Sobriety', icon: ShieldCheck, sliceTag: 'Slice 3' },
  { id: 'spend', label: 'Spend', icon: Wallet, sliceTag: 'Slice 3' },
  { id: 'profile', label: 'Profile', icon: User },
];

export { Eye };
