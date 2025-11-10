// FIX: Removed incorrect import of `GoalType`. The enum is defined in this file, so importing it was causing a conflict.
export enum GoalType {
  DIARIA = 'Diária',
  SEMANAL = 'Semanal',
  MENSAL = 'Mensal',
  AGENDADA = 'Agendada',
  ANUAL = 'Anual',
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
}

export interface Location {
  latitude: number;
  longitude: number;
  name: string;
}

export interface CheckIn {
  id: string;
  userId: string;
  timestamp: Date;
  location: { latitude: number; longitude: number };
  photoUrl?: string;
  message: string;
  reactions?: { [userId: string]: string }; // e.g. { 'user1': '❤️', 'user2': '💪' }
}

export interface GoalItem {
  name: string;
  chosenBy?: string[]; // Array of userIds
}

export type ItemSelectionMode = 'single' | 'multiple';

export interface Goal {
  id: string;
  name: string;
  type: GoalType;
  frequency: string;
  creatorId: string;
  members: string[];
  location?: Location;
  alerts: string;
  checkIns: CheckIn[];
  archived: boolean;
  target: number; // e.g., for "3x per week", target is 3
  items?: GoalItem[]; // For any goal type
  itemSelectionMode?: ItemSelectionMode; // 'single' or 'multiple'
  lastReset?: Date; // Tracks when items were last reset for recurring goals
  joinRequests?: string[]; // Array of user IDs requesting to join
}

export enum UserTier {
  GRATIS = 'Grátis',
  GRATIS_BONUS = 'Grátis com Bônus',
  PREMIUM = 'Premium',
}

export interface UserProfile extends User {
  tier: UserTier;
  goalsCreated: number;
  groupGoalsCreated: number;
  hasCreatedDailyGoal: boolean;
}

export interface Notification {
  id: string;
  message: string;
  type: 'info' | 'success' | 'error';
}
