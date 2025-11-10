// Serviço para autenticação com redes sociais
import { storageService } from './storageService';
import { User, UserProfile, UserTier, GoalType } from '../types';

export type SocialProvider = 'google' | 'facebook' | 'apple';

export interface SocialUser {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  provider: SocialProvider;
}

export const socialAuthService = {
  // Login com Google usando Google Identity Services
  loginWithGoogle: async (): Promise<{ success: boolean; error?: string; user?: UserProfile }> => {
    try {
      // Verificar se Google API está disponível
      if (typeof window === 'undefined' || !(window as any).google) {
        return {
          success: false,
          error: 'Google Sign-In não está disponível. Aguarde o carregamento do script.',
        };
      }

      const google = (window as any).google;
      // Tentar obter Client ID do localStorage primeiro, depois variável de ambiente
      const clientId = 
        (typeof window !== 'undefined' && localStorage.getItem('user-google-client-id')) ||
        import.meta.env.VITE_GOOGLE_CLIENT_ID ||
        '';

      if (!clientId || clientId === '') {
        return {
          success: false,
          error: 'Google Client ID não configurado. Configure nas Configurações ou VITE_GOOGLE_CLIENT_ID no .env.local',
        };
      }

      return new Promise((resolve) => {
        // Usar One Tap ou botão de login
        google.accounts.id.initialize({
          client_id: clientId,
          callback: async (response: any) => {
            try {
              // Decodificar o token JWT para obter informações do usuário
              const payload = JSON.parse(atob(response.credential.split('.')[1]));
              
              const socialUser: SocialUser = {
                id: payload.sub,
                email: payload.email,
                name: payload.name,
                avatar: payload.picture,
                provider: 'google',
              };

              const result = await socialAuthService.handleSocialLogin(socialUser);
              resolve(result);
            } catch (error) {
              console.error('Erro ao processar login do Google:', error);
              resolve({
                success: false,
                error: 'Erro ao processar login do Google',
              });
            }
          },
        });

        // Tentar mostrar o popup de login
        google.accounts.id.prompt();
        
        // Se não funcionar, retornar erro para usar o botão
        setTimeout(() => {
          resolve({
            success: false,
            error: 'Por favor, clique no botão "Continuar com Google" abaixo',
          });
        }, 1000);
      });
    } catch (error) {
      console.error('Erro ao fazer login com Google:', error);
      return {
        success: false,
        error: 'Erro ao fazer login com Google',
      };
    }
  },

  // Login com Facebook
  loginWithFacebook: async (): Promise<{ success: boolean; error?: string; user?: UserProfile }> => {
    try {
      // Tentar obter App ID do localStorage primeiro, depois variável de ambiente
      const appId = 
        (typeof window !== 'undefined' && localStorage.getItem('user-facebook-app-id')) ||
        import.meta.env.VITE_FACEBOOK_APP_ID ||
        '';

      if (!appId || appId === '') {
        return {
          success: false,
          error: 'Facebook App ID não configurado. Configure nas Configurações ou VITE_FACEBOOK_APP_ID no .env.local',
        };
      }

      // Aguardar Facebook SDK carregar
      return new Promise((resolve) => {
        const waitForFB = () => {
          if (typeof window !== 'undefined' && (window as any).FB) {
            const FB = (window as any).FB;
            
            // Inicializar Facebook SDK
            try {
              FB.init({
                appId: appId,
                cookie: true,
                xfbml: true,
                version: 'v18.0',
              });
            } catch (e) {
              // SDK pode já estar inicializado
            }

            // Fazer login
            FB.login(
              async (response: any) => {
                if (response.authResponse) {
                  try {
                    // Obter informações do usuário
                    FB.api(
                      '/me',
                      { fields: 'name,email,picture.width(200).height(200)' },
                      async (userInfo: any) => {
                        if (userInfo.error) {
                          resolve({
                            success: false,
                            error: userInfo.error.message || 'Erro ao obter informações do Facebook',
                          });
                          return;
                        }

                        const socialUser: SocialUser = {
                          id: userInfo.id,
                          email: userInfo.email || `${userInfo.id}@facebook.com`,
                          name: userInfo.name,
                          avatar: userInfo.picture?.data?.url,
                          provider: 'facebook',
                        };

                        const result = await socialAuthService.handleSocialLogin(socialUser);
                        resolve(result);
                      }
                    );
                  } catch (error) {
                    console.error('Erro ao processar login do Facebook:', error);
                    resolve({
                      success: false,
                      error: 'Erro ao processar login do Facebook',
                    });
                  }
                } else {
                  resolve({
                    success: false,
                    error: 'Login do Facebook cancelado',
                  });
                }
              },
              { scope: 'email,public_profile' }
            );
          } else {
            // Aguardar mais um pouco
            setTimeout(waitForFB, 100);
          }
        };

        // Aguardar até 5 segundos
        waitForFB();
        setTimeout(() => {
          if (typeof window === 'undefined' || !(window as any).FB) {
            resolve({
              success: false,
              error: 'Facebook SDK não carregou. Recarregue a página e tente novamente.',
            });
          }
        }, 5000);
      });
    } catch (error) {
      console.error('Erro ao fazer login com Facebook:', error);
      return {
        success: false,
        error: 'Erro ao fazer login com Facebook',
      };
    }
  },

  // Login com Apple (iOS/Mac/Safari)
  loginWithApple: async (): Promise<{ success: boolean; error?: string; user?: UserProfile }> => {
    try {
      // Verificar se está em ambiente Apple ou Safari
      const isAppleDevice = /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);
      const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);

      if (!isAppleDevice && !isSafari) {
        return {
          success: false,
          error: 'Apple Sign In está disponível principalmente em dispositivos Apple e Safari',
        };
      }

      // Verificar se Apple Sign In está disponível
      if (typeof window === 'undefined' || !(window as any).AppleID) {
        return {
          success: false,
          error: 'Apple Sign In não está disponível. Certifique-se de que o script da Apple foi carregado.',
        };
      }

      const AppleID = (window as any).AppleID;
      // Tentar obter Client ID do localStorage primeiro, depois variável de ambiente
      const clientId = 
        (typeof window !== 'undefined' && localStorage.getItem('user-apple-client-id')) ||
        import.meta.env.VITE_APPLE_CLIENT_ID ||
        '';

      if (!clientId || clientId === '') {
        return {
          success: false,
          error: 'Apple Client ID não configurado. Configure nas Configurações ou VITE_APPLE_CLIENT_ID no .env.local',
        };
      }

      return new Promise((resolve) => {
        try {
          AppleID.auth.init({
            clientId: clientId,
            scope: 'name email',
            redirectURI: window.location.origin,
            usePopup: true,
          });

          AppleID.auth.signIn().then(
            async (response: any) => {
              try {
                // Apple retorna informações básicas
                // Se não tiver nome na primeira vez, usar ID
                let userName = 'Usuário Apple';
                if (response.user) {
                  // Tentar obter nome se disponível
                  if (response.fullName) {
                    const givenName = response.fullName.givenName || '';
                    const familyName = response.fullName.familyName || '';
                    userName = `${givenName} ${familyName}`.trim() || userName;
                  }
                  
                  // Email pode não estar disponível na primeira vez (privacidade Apple)
                  const email = response.email || `${response.user}@privaterelay.appleid.com`;

                  const socialUser: SocialUser = {
                    id: response.user,
                    email: email,
                    name: userName,
                    avatar: undefined, // Apple não fornece avatar
                    provider: 'apple',
                  };

                  const result = await socialAuthService.handleSocialLogin(socialUser);
                  resolve(result);
                } else {
                  resolve({
                    success: false,
                    error: 'Resposta inválida da Apple',
                  });
                }
              } catch (error) {
                console.error('Erro ao processar login da Apple:', error);
                resolve({
                  success: false,
                  error: 'Erro ao processar login da Apple',
                });
              }
            },
            (error: any) => {
              console.error('Erro no login da Apple:', error);
              resolve({
                success: false,
                error: error.error || error.message || 'Login da Apple cancelado',
              });
            }
          );
        } catch (error) {
          console.error('Erro ao inicializar Apple Sign In:', error);
          resolve({
            success: false,
            error: 'Erro ao inicializar Apple Sign In',
          });
        }
      });
    } catch (error) {
      console.error('Erro ao fazer login com Apple:', error);
      return {
        success: false,
        error: 'Erro ao fazer login com Apple',
      };
    }
  },

  // Processar login social (criar ou atualizar usuário)
  handleSocialLogin: async (socialUser: SocialUser): Promise<{ success: boolean; error?: string; user?: UserProfile }> => {
    try {
      const users = storageService.loadUsers();
      
      // Criar ID único baseado no provider e ID social
      const userId = `${socialUser.provider}_${socialUser.id}`;
      
      // Verificar se usuário já existe
      let user = users.find(u => u.id === userId || u.email === socialUser.email);

      if (!user) {
        // Criar novo usuário
        user = {
          id: userId,
          name: socialUser.name,
          email: socialUser.email,
          avatar: socialUser.avatar || `https://i.pravatar.cc/150?u=${socialUser.email}`,
        };
        users.push(user);
        storageService.saveUsers(users);
      } else {
        // Atualizar informações se necessário
        user.name = socialUser.name;
        if (socialUser.avatar) {
          user.avatar = socialUser.avatar;
        }
        // Atualizar ID se for diferente
        if (user.id !== userId) {
          user.id = userId;
        }
        storageService.saveUsers(users);
      }

      // Carregar ou criar perfil
      const goals = storageService.loadGoals();
      const userProfile: UserProfile = {
        ...user,
        tier: UserTier.GRATIS,
        goalsCreated: goals.filter(g => g.creatorId === user!.id).length,
        groupGoalsCreated: goals.filter(g => g.creatorId === user!.id && !!g.location).length,
        hasCreatedDailyGoal: goals.some(g => g.creatorId === user!.id && g.type === GoalType.DIARIA),
      };

      // Upgrade automático se criou meta diária
      if (userProfile.hasCreatedDailyGoal && userProfile.tier === UserTier.GRATIS) {
        userProfile.tier = UserTier.GRATIS_BONUS;
      }

      // Salvar usuário atual
      storageService.saveCurrentUser(userProfile);

      // Marcar como login social (não precisa de senha)
      localStorage.setItem(`social-auth-${user.id}`, JSON.stringify({
        provider: socialUser.provider,
        socialId: socialUser.id,
      }));

      return { success: true, user: userProfile };
    } catch (error) {
      console.error('Erro ao processar login social:', error);
      return {
        success: false,
        error: 'Erro ao processar login social',
      };
    }
  },

  // Verificar se usuário é de login social
  isSocialUser: (userId: string): boolean => {
    const socialAuth = localStorage.getItem(`social-auth-${userId}`);
    return !!socialAuth;
  },

  // Obter provider do usuário
  getSocialProvider: (userId: string): SocialProvider | null => {
    const socialAuth = localStorage.getItem(`social-auth-${userId}`);
    if (socialAuth) {
      try {
        const data = JSON.parse(socialAuth);
        return data.provider;
      } catch {
        return null;
      }
    }
    return null;
  },
};

