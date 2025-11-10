// Serviço de persistência de dados usando localStorage
// Pode ser facilmente migrado para Firebase/Supabase no futuro

import { Goal, User, UserProfile } from '../types';

const STORAGE_KEYS = {
  GOALS: 'meta-junto-goals',
  USERS: 'meta-junto-users',
  USER: 'meta-junto-user',
  USER_PASSWORDS: 'meta-junto-user-passwords', // Hash de senhas
} as const;

// Converter Date para string e vice-versa
const serializeGoal = (goal: Goal): any => {
  return {
    ...goal,
    lastReset: goal.lastReset?.toISOString(),
    checkIns: goal.checkIns.map(ci => ({
      ...ci,
      timestamp: ci.timestamp.toISOString(),
    })),
  };
};

const deserializeGoal = (goal: any): Goal => {
  return {
    ...goal,
    lastReset: goal.lastReset ? new Date(goal.lastReset) : undefined,
    checkIns: goal.checkIns.map((ci: any) => ({
      ...ci,
      timestamp: new Date(ci.timestamp),
    })),
  };
};

export const storageService = {
  // Goals
  saveGoals: (goals: Goal[]): void => {
    try {
      const serialized = goals.map(serializeGoal);
      localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(serialized));
    } catch (error) {
      console.error('Erro ao salvar metas:', error);
    }
  },

  loadGoals: (): Goal[] => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.GOALS);
      if (!stored) return [];
      const parsed = JSON.parse(stored);
      return parsed.map(deserializeGoal);
    } catch (error) {
      console.error('Erro ao carregar metas:', error);
      return [];
    }
  },

  // Users
  saveUsers: (users: User[]): void => {
    try {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    } catch (error) {
      console.error('Erro ao salvar usuários:', error);
    }
  },

  loadUsers: (): User[] => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.USERS);
      if (!stored) return [];
      return JSON.parse(stored);
    } catch (error) {
      console.error('Erro ao carregar usuários:', error);
      return [];
    }
  },

  // Current User
  saveCurrentUser: (user: UserProfile | null): void => {
    try {
      if (user) {
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
      } else {
        localStorage.removeItem(STORAGE_KEYS.USER);
      }
    } catch (error) {
      console.error('Erro ao salvar usuário atual:', error);
    }
  },

  loadCurrentUser: (): UserProfile | null => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.USER);
      if (!stored) return null;
      return JSON.parse(stored);
    } catch (error) {
      console.error('Erro ao carregar usuário atual:', error);
      return null;
    }
  },

  // Password hashes (nunca armazenamos senhas em texto plano)
  savePasswordHash: (email: string, hash: string): void => {
    try {
      const passwords = storageService.loadPasswordHashes();
      passwords[email] = hash;
      localStorage.setItem(STORAGE_KEYS.USER_PASSWORDS, JSON.stringify(passwords));
    } catch (error) {
      console.error('Erro ao salvar hash de senha:', error);
    }
  },

  loadPasswordHash: (email: string): string | null => {
    try {
      const passwords = storageService.loadPasswordHashes();
      return passwords[email] || null;
    } catch (error) {
      console.error('Erro ao carregar hash de senha:', error);
      return null;
    }
  },

  loadPasswordHashes: (): Record<string, string> => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.USER_PASSWORDS);
      if (!stored) return {};
      return JSON.parse(stored);
    } catch (error) {
      console.error('Erro ao carregar hashes de senha:', error);
      return {};
    }
  },

  // Clear all data (útil para testes)
  clearAll: (): void => {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  },
};

