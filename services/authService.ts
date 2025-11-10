// Serviço de autenticação com hash de senha
import { storageService } from './storageService';
import { User, UserProfile, UserTier } from '../types';

// Hash simples de senha (em produção, use bcrypt ou similar)
const hashPassword = async (password: string): Promise<string> => {
  // Usando Web Crypto API para hash SHA-256
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hashHex;
};

const verifyPassword = async (password: string, hash: string): Promise<boolean> => {
  const passwordHash = await hashPassword(password);
  return passwordHash === hash;
};

export const authService = {
  // Registrar novo usuário
  register: async (
    email: string,
    password: string,
    name: string,
    phone?: string,
    city?: string
  ): Promise<{ success: boolean; error?: string; user?: UserProfile }> => {
    try {
      // Verificar se usuário já existe
      const users = storageService.loadUsers();
      const existingUser = users.find(u => u.email === email);
      
      // Se usuário já existe, não permitir novo registro
      if (existingUser) {
        return { success: false, error: 'Email já cadastrado' };
      }

      // Criar novo usuário
      const newUser: User = {
        id: `user${Date.now()}`,
        name,
        email,
        avatar: `https://i.pravatar.cc/150?u=${email}`,
      };

      // Hash da senha
      const passwordHash = await hashPassword(password);
      storageService.savePasswordHash(email, passwordHash);

      // Salvar usuário
      users.push(newUser);
      storageService.saveUsers(users);

      // Criar perfil
      const userProfile: UserProfile = {
        ...newUser,
        tier: UserTier.GRATIS,
        goalsCreated: 0,
        groupGoalsCreated: 0,
        hasCreatedDailyGoal: false,
      };

      // Salvar usuário atual
      storageService.saveCurrentUser(userProfile);

      return { success: true, user: userProfile };
    } catch (error) {
      console.error('Erro ao registrar usuário:', error);
      return { success: false, error: 'Erro ao criar conta' };
    }
  },

  // Login
  login: async (
    email: string,
    password: string
  ): Promise<{ success: boolean; error?: string; user?: UserProfile }> => {
    try {
      const users = storageService.loadUsers();
      const user = users.find(u => u.email === email);

      if (!user) {
        return { success: false, error: 'Email ou senha inválidos' };
      }

      // Verificar senha
      const hash = storageService.loadPasswordHash(email);
      if (!hash) {
        // Usuário antigo sem hash - migração
        // Por compatibilidade, aceitar senha padrão
        if (password === 'password') {
          // Criar hash para próxima vez
          const newHash = await hashPassword(password);
          storageService.savePasswordHash(email, newHash);
        } else {
          return { success: false, error: 'Email ou senha inválidos' };
        }
      } else {
        const isValid = await verifyPassword(password, hash);
        if (!isValid) {
          return { success: false, error: 'Email ou senha inválidos' };
        }
      }

      // Carregar ou criar perfil
      const currentUser = storageService.loadCurrentUser();
      let userProfile: UserProfile;

      if (currentUser && currentUser.id === user.id) {
        userProfile = currentUser;
      } else {
        // Carregar metas para calcular estatísticas
        const goals = storageService.loadGoals();
        userProfile = {
          ...user,
          tier: user.id === 'user1' ? UserTier.GRATIS_BONUS : UserTier.GRATIS,
          goalsCreated: goals.filter(g => g.creatorId === user.id).length,
          groupGoalsCreated: goals.filter(g => g.creatorId === user.id && !!g.location).length,
          hasCreatedDailyGoal: goals.some(g => g.creatorId === user.id && g.type === GoalType.DIARIA),
        };

        // Upgrade automático se criou meta diária
        if (userProfile.hasCreatedDailyGoal && userProfile.tier === UserTier.GRATIS) {
          userProfile.tier = UserTier.GRATIS_BONUS;
        }
      }

      storageService.saveCurrentUser(userProfile);
      return { success: true, user: userProfile };
    } catch (error) {
      console.error('Erro ao fazer login:', error);
      return { success: false, error: 'Erro ao fazer login' };
    }
  },

  // Logout
  logout: (): void => {
    storageService.saveCurrentUser(null);
  },

  // Verificar usuário atual
  getCurrentUser: (): UserProfile | null => {
    return storageService.loadCurrentUser();
  },
};

