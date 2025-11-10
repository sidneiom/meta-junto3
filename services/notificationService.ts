// Serviço para notificações push (Web Push API)

export interface PushSubscription {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

export const notificationService = {
  // Verificar suporte a notificações
  isSupported: (): boolean => {
    return 'Notification' in window && 'serviceWorker' in navigator;
  },

  // Solicitar permissão de notificação
  requestPermission: async (): Promise<NotificationPermission> => {
    if (!notificationService.isSupported()) {
      return 'denied';
    }

    if (Notification.permission === 'default') {
      return await Notification.requestPermission();
    }

    return Notification.permission;
  },

  // Verificar se tem permissão
  hasPermission: (): boolean => {
    return Notification.permission === 'granted';
  },

  // Enviar notificação local
  sendLocalNotification: (title: string, options?: NotificationOptions): void => {
    if (!notificationService.hasPermission()) {
      console.warn('Permissão de notificação não concedida');
      return;
    }

    try {
      new Notification(title, {
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        ...options,
      });
    } catch (error) {
      console.error('Erro ao enviar notificação:', error);
    }
  },

  // Registrar Service Worker para push notifications
  registerServiceWorker: async (): Promise<ServiceWorkerRegistration | null> => {
    try {
      if (!('serviceWorker' in navigator)) {
        console.warn('Service Workers não suportados');
        return null;
      }

      // Registrar service worker (precisa de arquivo separado)
      // Por enquanto, vamos apenas usar notificações locais
      return null;
    } catch (error) {
      console.error('Erro ao registrar service worker:', error);
      return null;
    }
  },

  // Notificar sobre novo check-in
  notifyCheckIn: (userName: string, goalName: string): void => {
    notificationService.sendLocalNotification('Novo Check-in!', {
      body: `${userName} fez check-in para a meta "${goalName}"`,
      tag: `checkin-${Date.now()}`,
    });
  },

  // Notificar sobre nova solicitação de entrada
  notifyJoinRequest: (userName: string, goalName: string): void => {
    notificationService.sendLocalNotification('Nova Solicitação de Entrada', {
      body: `${userName} quer entrar na meta "${goalName}"`,
      tag: `join-request-${Date.now()}`,
    });
  },

  // Notificar sobre aprovação de solicitação
  notifyJoinApproved: (goalName: string): void => {
    notificationService.sendLocalNotification('Solicitação Aprovada!', {
      body: `Você foi aceito na meta "${goalName}"`,
      tag: `join-approved-${Date.now()}`,
    });
  },

  // Notificar sobre lembrete de meta
  notifyGoalReminder: (goalName: string, message?: string): void => {
    notificationService.sendLocalNotification(`Lembrete: ${goalName}`, {
      body: message || 'Não se esqueça de fazer seu check-in!',
      tag: `reminder-${Date.now()}`,
    });
  },
};

