import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { User, Goal, CheckIn, GoalType, UserProfile, UserTier, GoalItem, Notification } from '../types';
import { storageService } from '../services/storageService';
import { authService } from '../services/authService';
import { notificationService } from '../services/notificationService';

interface AppContextType {
  user: UserProfile | null;
  goals: Goal[];
  loading: boolean;
  notifications: Notification[];
  login: (email: string, pass: string) => Promise<boolean>;
  register: (email: string, password: string, name: string, phone?: string, city?: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  getUser: (userId: string) => User | undefined;
  addGoal: (goal: Omit<Goal, 'id' | 'creatorId' | 'members' | 'checkIns' | 'archived' | 'lastReset' | 'joinRequests'>) => void;
  addCheckIn: (goalId: string, checkIn: Omit<CheckIn, 'id' | 'userId' | 'reactions'>) => void;
  archiveGoal: (goalId: string) => void;
  getUserLimits: () => { individual: number; group: number };
  toggleReaction: (goalId: string, checkInId: string, emoji: string) => void;
  chooseItem: (goalId: string, itemName: string) => void;
  unchooseItem: (goalId: string, itemName: string) => void;
  editGoalItems: (goalId: string, newItems: GoalItem[]) => void;
  requestToJoinGoal: (goalId: string) => void;
  approveJoinRequest: (goalId: string, userIdToApprove: string) => void;
  declineJoinRequest: (goalId: string, userIdToDecline: string) => void;
  removeParticipant: (goalId: string, userIdToRemove: string) => void;
  removeNotification: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Usuários mock iniciais (para compatibilidade)
const INITIAL_MOCK_USERS: User[] = [
    { id: 'user1', name: 'João Silva', email: 'joao@metajunto.com', avatar: 'https://i.pravatar.cc/150?u=user1' },
    { id: 'user2', name: 'Maria Souza', email: 'maria@metajunto.com', avatar: 'https://i.pravatar.cc/150?u=user2' },
    { id: 'user3', name: 'Carlos Pereira', email: 'carlos@metajunto.com', avatar: 'https://i.pravatar.cc/150?u=user3' },
    { id: 'user4', name: 'Ana Costa', email: 'ana@metajunto.com', avatar: 'https://i.pravatar.cc/150?u=user4' },
];

// Metas mock iniciais (para demonstração)
const INITIAL_MOCK_GOALS: Goal[] = [
    {
        id: 'goal1',
        name: 'Limpeza Semanal da Casa',
        type: GoalType.SEMANAL,
        frequency: '1x por semana',
        creatorId: 'user1',
        members: ['user1', 'user2'],
        alerts: 'Toda Segunda 8h',
        checkIns: [],
        archived: false,
        target: 1,
        itemSelectionMode: 'single',
        items: [
            { name: 'Lavar Banheiro', chosenBy: ['user1']},
            { name: 'Aspirar a Sala'},
            { name: 'Tirar o Lixo', chosenBy: ['user2']},
        ],
        lastReset: new Date('2024-01-01'),
        joinRequests: ['user3', 'user4']
    },
    {
        id: 'goal2',
        name: 'Beber 2L de água',
        type: GoalType.DIARIA,
        frequency: 'Todo dia',
        creatorId: 'user2',
        members: ['user2'],
        alerts: '8h, 14h, 20h',
        checkIns: [
             { id: 'checkin3', userId: 'user2', timestamp: new Date(Date.now() - 3600000 * 25), location: { latitude: 0, longitude: 0 }, message: 'Hidratada!', reactions: {} },
        ],
        archived: false,
        target: 1,
        lastReset: new Date(),
        joinRequests: [],
    },
];

// --- Date Helper Functions ---
const isSameDay = (d1: Date, d2: Date) => d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth() && d1.getDate() === d2.getDate();
const getStartOfWeek = (d: Date) => {
    const date = new Date(d);
    const day = date.getDay();
    const diff = date.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(date.setDate(diff));
};
const isSameWeek = (d1: Date, d2: Date) => getStartOfWeek(d1).getTime() === getStartOfWeek(d2).getTime();
const isSameMonth = (d1: Date, d2: Date) => d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth();
const isSameYear = (d1: Date, d2: Date) => d1.getFullYear() === d2.getFullYear();
// --- End Date Helper Functions ---

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<UserProfile | null>(null);
    const [goals, setGoals] = useState<Goal[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [notifications, setNotifications] = useState<Notification[]>([]);

    // Carregar dados iniciais
    useEffect(() => {
        const loadData = async () => {
            try {
                // Carregar usuários
                let loadedUsers = storageService.loadUsers();
                if (loadedUsers.length === 0) {
                    // Primeira execução - criar usuários mock com senhas
                    loadedUsers = INITIAL_MOCK_USERS;
                    storageService.saveUsers(loadedUsers);
                    // Criar hashes de senha para usuários mock
                    // Por compatibilidade, vamos apenas criar os hashes sem registrar novamente
                    const encoder = new TextEncoder();
                    for (const user of loadedUsers) {
                        const existingHash = storageService.loadPasswordHash(user.email);
                        if (!existingHash) {
                            // Criar hash diretamente
                            const data = encoder.encode('password');
                            const hashBuffer = await crypto.subtle.digest('SHA-256', data);
                            const hashArray = Array.from(new Uint8Array(hashBuffer));
                            const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
                            storageService.savePasswordHash(user.email, hashHex);
                        }
                    }
                }
                setUsers(loadedUsers);

                // Carregar usuário atual (pode ser de login social)
                const currentUser = storageService.loadCurrentUser();
                if (currentUser) {
                    setUser(currentUser);
                    // Se for usuário social, garantir que está na lista de usuários
                    const userExists = loadedUsers.find(u => u.id === currentUser.id);
                    if (!userExists) {
                        loadedUsers.push({
                            id: currentUser.id,
                            name: currentUser.name,
                            email: currentUser.email,
                            avatar: currentUser.avatar,
                        });
                        storageService.saveUsers(loadedUsers);
                        setUsers(loadedUsers);
                    }
                }

                // Carregar metas
                let loadedGoals = storageService.loadGoals();
                if (loadedGoals.length === 0) {
                    // Primeira execução - usar metas mock
                    loadedGoals = INITIAL_MOCK_GOALS;
                    storageService.saveGoals(loadedGoals);
                }
                // Aplicar resets automáticos
                const goalsWithResets = loadedGoals.map(checkAndResetGoal);
                setGoals(goalsWithResets);
                if (goalsWithResets !== loadedGoals) {
                    storageService.saveGoals(goalsWithResets);
                }

                // Solicitar permissão de notificações
                if (notificationService.isSupported()) {
                    await notificationService.requestPermission();
                }
            } catch (error) {
                console.error('Erro ao carregar dados:', error);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);

    // Salvar metas sempre que mudarem
    useEffect(() => {
        if (!loading && goals.length > 0) {
            storageService.saveGoals(goals);
        }
    }, [goals, loading]);

    const addNotification = useCallback((message: string, type: Notification['type'] = 'info') => {
        const id = `notif-${Date.now()}`;
        setNotifications(prev => [...prev, { id, message, type }]);
        setTimeout(() => {
            setNotifications(prev => prev.filter(n => n.id !== id));
        }, 5000);
    }, []);
    
    const removeNotification = (id: string) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    };

    const checkAndResetGoal = (goal: Goal): Goal => {
        const now = new Date();
        const lastReset = goal.lastReset ? new Date(goal.lastReset) : new Date(0);
        let needsReset = false;

        switch(goal.type) {
            case GoalType.DIARIA: if (!isSameDay(now, lastReset)) needsReset = true; break;
            case GoalType.SEMANAL: if (!isSameWeek(now, lastReset)) needsReset = true; break;
            case GoalType.MENSAL: if (!isSameMonth(now, lastReset)) needsReset = true; break;
            case GoalType.ANUAL: if (!isSameYear(now, lastReset)) needsReset = true; break;
            default: break;
        }
        
        if (needsReset && goal.items) {
            const resetItems = goal.items.map(item => ({...item, chosenBy: []}));
            return { ...goal, items: resetItems, lastReset: now };
        }
        return goal;
    };

    const login = async (email: string, pass: string): Promise<boolean> => {
        const result = await authService.login(email, pass);
        if (result.success && result.user) {
            setUser(result.user);
            // Recarregar metas do usuário
            const loadedGoals = storageService.loadGoals();
            const goalsWithResets = loadedGoals.map(checkAndResetGoal);
            setGoals(goalsWithResets);
            addNotification('Login realizado com sucesso!', 'success');
            return true;
        } else {
            addNotification(result.error || 'Erro ao fazer login', 'error');
            return false;
        }
    };

    const register = async (
        email: string,
        password: string,
        name: string,
        phone?: string,
        city?: string
    ): Promise<{ success: boolean; error?: string }> => {
        const result = await authService.register(email, password, name, phone, city);
        if (result.success && result.user) {
            setUser(result.user);
            // Atualizar lista de usuários
            const updatedUsers = storageService.loadUsers();
            setUsers(updatedUsers);
            addNotification('Conta criada com sucesso!', 'success');
            return { success: true };
        } else {
            addNotification(result.error || 'Erro ao criar conta', 'error');
            return { success: false, error: result.error };
        }
    };

    const logout = () => {
        authService.logout();
        setUser(null);
        addNotification('Logout realizado', 'info');
    };

    const getUser = (userId: string): User | undefined => {
        return users.find(u => u.id === userId);
    };
    
    const getUserLimits = useCallback(() => {
        if (!user) return { individual: 0, group: 0 };
        switch(user.tier) {
            case UserTier.PREMIUM: return { individual: Infinity, group: Infinity };
            case UserTier.GRATIS_BONUS: return { individual: 4, group: 2 };
            case UserTier.GRATIS:
            default:
                return { individual: 2, group: 1 };
        }
    }, [user]);

    const addGoal = (newGoalData: Omit<Goal, 'id' | 'creatorId' | 'members' | 'checkIns' | 'archived' | 'lastReset' | 'joinRequests'>) => {
        if (!user) return;
        const newGoal: Goal = {
            ...newGoalData,
            id: `goal${Date.now()}`,
            creatorId: user.id,
            members: [user.id],
            checkIns: [],
            archived: false,
            items: newGoalData.items?.map(item => ({...item, chosenBy: [] })) || [],
            itemSelectionMode: newGoalData.itemSelectionMode || 'multiple',
            lastReset: new Date(),
            joinRequests: [],
        };
        setGoals(prev => [...prev, newGoal]);
        setUser(prevUser => {
            if (!prevUser) return null;
            const updatedUser = {
                ...prevUser,
                goalsCreated: prevUser.goalsCreated + 1,
                groupGoalsCreated: newGoalData.location ? prevUser.groupGoalsCreated + 1 : prevUser.groupGoalsCreated,
                hasCreatedDailyGoal: prevUser.hasCreatedDailyGoal || newGoalData.type === GoalType.DIARIA,
            };
            if (updatedUser.hasCreatedDailyGoal && updatedUser.tier === UserTier.GRATIS) {
                updatedUser.tier = UserTier.GRATIS_BONUS;
            }
            storageService.saveCurrentUser(updatedUser);
            return updatedUser;
        });
        addNotification(`Meta "${newGoal.name}" criada com sucesso!`, 'success');
    };

    const addCheckIn = useCallback((goalId: string, checkInData: Omit<CheckIn, 'id' | 'userId' | 'reactions'>) => {
        if (!user) return;

        const goal = goals.find(g => g.id === goalId);
        if (!goal) return;

        const now = new Date();
        
        setGoals(prevGoals => prevGoals.map(g => {
            if (g.id === goalId) {
                const newCheckIn: CheckIn = {
                    ...checkInData,
                    id: `checkin${Date.now()}`,
                    userId: user.id,
                    reactions: {},
                };
                
                let updatedCheckIns = [...g.checkIns];

                const existingCheckInIndex = g.checkIns.findIndex(ci => {
                    if (ci.userId !== user.id) return false;
                    const checkInDate = new Date(ci.timestamp);
                    switch (g.type) {
                        case GoalType.DIARIA: return isSameDay(checkInDate, now);
                        case GoalType.SEMANAL: return isSameWeek(checkInDate, now);
                        case GoalType.MENSAL: return isSameMonth(checkInDate, now);
                        case GoalType.ANUAL: return isSameYear(checkInDate, now);
                        case GoalType.AGENDADA: return true;
                        default: return false;
                    }
                });

                if (existingCheckInIndex > -1) {
                    updatedCheckIns[existingCheckInIndex] = newCheckIn;
                } else {
                    updatedCheckIns.push(newCheckIn);
                }

                // Enviar notificações
                const author = getUser(user.id);
                if (author) {
                    addNotification(`${author.name} fez check-in para '${g.name}'!`, 'success');
                    // Notificação push para outros membros
                    g.members.forEach(memberId => {
                        if (memberId !== user.id) {
                            notificationService.notifyCheckIn(author.name, g.name);
                        }
                    });
                }
                
                return { ...g, checkIns: updatedCheckIns };
            }
            return g;
        }));
    }, [user, goals, addNotification, getUser]);
    
    const toggleReaction = (goalId: string, checkInId: string, emoji: string) => {
        if (!user) return;
        setGoals(prevGoals => prevGoals.map(goal => {
            if (goal.id === goalId) {
                const updatedCheckIns = goal.checkIns.map(checkIn => {
                    if (checkIn.id === checkInId) {
                        const reactions = { ...(checkIn.reactions || {}) };
                        if (reactions[user.id] === emoji) {
                            delete reactions[user.id];
                        } else {
                            reactions[user.id] = emoji;
                        }
                        return { ...checkIn, reactions };
                    }
                    return checkIn;
                });
                return { ...goal, checkIns: updatedCheckIns };
            }
            return goal;
        }));
    };

    const archiveGoal = (goalId: string) => {
        setGoals(prevGoals => prevGoals.map(goal => goal.id === goalId ? { ...goal, archived: true } : goal));
        addNotification('Meta arquivada com sucesso!', 'success');
    };
    
    const requestToJoinGoal = (goalId: string) => {
        if (!user) return;
        setGoals(prevGoals => prevGoals.map(goal => {
            if (goal.id === goalId) {
                const isMember = goal.members.includes(user.id);
                const hasRequested = goal.joinRequests?.includes(user.id);
                if (!isMember && !hasRequested) {
                    const newRequests = [...(goal.joinRequests || []), user.id];
                    // Notificar criador
                    const creator = getUser(goal.creatorId);
                    if (creator) {
                        notificationService.notifyJoinRequest(user.name, goal.name);
                    }
                    return { ...goal, joinRequests: newRequests };
                }
            }
            return goal;
        }));
        addNotification('Solicitação de entrada enviada!', 'success');
    };
    
    const approveJoinRequest = (goalId: string, userIdToApprove: string) => {
        if (!user) return;
        setGoals(prevGoals => prevGoals.map(goal => {
            if (goal.id === goalId && goal.creatorId === user.id) {
                const newRequests = goal.joinRequests?.filter(id => id !== userIdToApprove) || [];
                const newMembers = goal.members.includes(userIdToApprove) ? goal.members : [...goal.members, userIdToApprove];
                const approvedUser = getUser(userIdToApprove);
                if (approvedUser) {
                    notificationService.notifyJoinApproved(goal.name);
                }
                return { ...goal, members: newMembers, joinRequests: newRequests };
            }
            return goal;
        }));
        addNotification('Solicitação aprovada!', 'success');
    };
    
    const declineJoinRequest = (goalId: string, userIdToDecline: string) => {
        if (!user) return;
        setGoals(prevGoals => prevGoals.map(goal => {
            if (goal.id === goalId && goal.creatorId === user.id) {
                const newRequests = goal.joinRequests?.filter(id => id !== userIdToDecline) || [];
                return { ...goal, joinRequests: newRequests };
            }
            return goal;
        }));
        addNotification('Solicitação recusada', 'info');
    };

    const removeParticipant = (goalId: string, userIdToRemove: string) => {
        if (!user) return;
        setGoals(prevGoals => prevGoals.map(goal => {
            if (goal.id === goalId && goal.creatorId === user.id && userIdToRemove !== user.id) {
                const newMembers = goal.members.filter(id => id !== userIdToRemove);
                const newItems = goal.items?.map(item => {
                    const newChosenBy = item.chosenBy?.filter(id => id !== userIdToRemove);
                    return { ...item, chosenBy: newChosenBy };
                });
                return { ...goal, members: newMembers, items: newItems };
            }
            return goal;
        }));
        addNotification('Participante removido', 'info');
    };
    
    const chooseItem = (goalId: string, itemName: string) => {
        if (!user) return;
        setGoals(prevGoals => prevGoals.map(goal => {
            if (goal.id === goalId) {
                const updatedItems = goal.items?.map(item => {
                    if (item.name === itemName) {
                        const chosenBy = item.chosenBy || [];
                        
                        if (goal.itemSelectionMode === 'single' && chosenBy.length > 0 && !chosenBy.includes(user.id)) {
                            return item;
                        }

                        if (!chosenBy.includes(user.id)) {
                            return { ...item, chosenBy: [...chosenBy, user.id] };
                        }
                    }
                    return item;
                });
                return { ...goal, items: updatedItems };
            }
            return goal;
        }));
    };

    const unchooseItem = (goalId: string, itemName: string) => {
        if (!user) return;
        setGoals(prevGoals => prevGoals.map(goal => {
            if (goal.id === goalId) {
                const updatedItems = goal.items?.map(item => {
                    if (item.name === itemName) {
                         const chosenBy = item.chosenBy?.filter(id => id !== user.id) || [];
                         return { ...item, chosenBy };
                    }
                    return item;
                });
                return { ...goal, items: updatedItems };
            }
            return goal;
        }));
    };

    const editGoalItems = (goalId: string, newItems: GoalItem[]) => {
        if (!user) return;
        setGoals(prevGoals => prevGoals.map(goal => {
            if (goal.id === goalId && goal.creatorId === user.id) {
                 const updatedItems = newItems.map(newItem => {
                    const oldItem = goal.items?.find(old => old.name === newItem.name);
                    return oldItem?.chosenBy ? { ...newItem, chosenBy: oldItem.chosenBy } : {...newItem, chosenBy: []};
                });
                return { ...goal, items: updatedItems };
            }
            return goal;
        }));
        addNotification('Lista de itens atualizada!', 'success');
    };

    return (
        <AppContext.Provider value={{ 
            user, goals, loading, notifications, 
            login, register, logout, getUser, 
            addGoal, addCheckIn, archiveGoal, getUserLimits, 
            toggleReaction, chooseItem, unchooseItem, editGoalItems, 
            requestToJoinGoal, approveJoinRequest, declineJoinRequest, removeParticipant, 
            removeNotification 
        }}>
            {children}
        </AppContext.Provider>
    );
};

export const useAppContext = () => {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error('useAppContext must be used within an AppProvider');
    }
    return context;
};
