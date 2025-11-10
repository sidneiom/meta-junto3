

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { socialAuthService } from '../services/socialAuthService';
import { GoogleIcon, FacebookIcon, AppleIcon } from '../components/Icons';

export const AuthPage: React.FC = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('joao@metajunto.com');
    const [password, setPassword] = useState('password');
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [city, setCity] = useState('');
    const [error, setError] = useState('');
    const [info, setInfo] = useState('');
    const [loading, setLoading] = useState(false);
    const [socialLoading, setSocialLoading] = useState<'google' | 'facebook' | 'apple' | null>(null);
    const navigate = useNavigate();
    const { login, register } = useAppContext();
    
    useEffect(() => {
        const redirectPath = sessionStorage.getItem('meta-junto-redirect');
        if (redirectPath) {
            setInfo('Faça login ou cadastre-se para continuar.');
        }
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setInfo('');
        setLoading(true);

        try {
            if (isLogin) {
                const success = await login(email, password);
                if (success) {
                    const redirectPath = sessionStorage.getItem('meta-junto-redirect');
                    sessionStorage.removeItem('meta-junto-redirect');
                    navigate(redirectPath || '/home');
                } else {
                    setError('Email ou senha inválidos.');
                }
            } else {
                if (!name.trim()) {
                    setError('Nome é obrigatório.');
                    setLoading(false);
                    return;
                }
                const result = await register(email, password, name, phone || undefined, city || undefined);
                if (result.success) {
                    const redirectPath = sessionStorage.getItem('meta-junto-redirect');
                    sessionStorage.removeItem('meta-junto-redirect');
                    navigate(redirectPath || '/home');
                } else {
                    setError(result.error || 'Erro ao criar conta.');
                }
            }
        } catch (err) {
            setError('Erro inesperado. Tente novamente.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSocialLogin = async (provider: 'google' | 'facebook' | 'apple') => {
        setError('');
        setInfo('');

        try {
            let result;
            
            switch (provider) {
                case 'google':
                    // Google usa OAuth2 flow
                    handleGoogleLogin();
                    return; // handleGoogleLogin gerencia o loading
                case 'facebook':
                    setSocialLoading('facebook');
                    result = await socialAuthService.loginWithFacebook();
                    break;
                case 'apple':
                    setSocialLoading('apple');
                    result = await socialAuthService.loginWithApple();
                    break;
                default:
                    result = { success: false, error: 'Provider não suportado' };
            }

            if (result.success && result.user) {
                const redirectPath = sessionStorage.getItem('meta-junto-redirect');
                sessionStorage.removeItem('meta-junto-redirect');
                navigate(redirectPath || '/home');
                window.location.reload();
            } else {
                setError(result.error || `Erro ao fazer login com ${provider}`);
                setSocialLoading(null);
            }
        } catch (err) {
            console.error(`Erro ao fazer login com ${provider}:`, err);
            setError(`Erro ao fazer login com ${provider}. Tente novamente.`);
            setSocialLoading(null);
        }
    };

    // Handler melhorado para Google usando popup
    const handleGoogleLogin = () => {
        if (typeof window === 'undefined' || !(window as any).google) {
            setError('Google Sign-In não está disponível. Aguarde o carregamento.');
            return;
        }

        const google = (window as any).google;
        // Tentar obter Client ID do localStorage primeiro, depois variável de ambiente
        const clientId = 
            localStorage.getItem('user-google-client-id') ||
            import.meta.env.VITE_GOOGLE_CLIENT_ID ||
            '';

        if (!clientId || clientId === '') {
            setError('Google Client ID não configurado. Configure nas Configurações.');
            setSocialLoading(null);
            return;
        }

        setSocialLoading('google');
        setError('');

        google.accounts.oauth2.initTokenClient({
            client_id: clientId,
            scope: 'email profile',
            callback: async (tokenResponse: any) => {
                try {
                    // Obter informações do usuário usando o token
                    const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
                        headers: {
                            Authorization: `Bearer ${tokenResponse.access_token}`,
                        },
                    });
                    const userInfo = await userInfoResponse.json();

                    const result = await socialAuthService.handleSocialLogin({
                        id: userInfo.id,
                        email: userInfo.email,
                        name: userInfo.name,
                        avatar: userInfo.picture,
                        provider: 'google',
                    });

                    if (result.success && result.user) {
                        const redirectPath = sessionStorage.getItem('meta-junto-redirect');
                        sessionStorage.removeItem('meta-junto-redirect');
                        navigate(redirectPath || '/home');
                        window.location.reload();
                    } else {
                        setError(result.error || 'Erro ao fazer login com Google');
                        setSocialLoading(null);
                    }
                } catch (error) {
                    console.error('Erro ao processar login do Google:', error);
                    setError('Erro ao processar login do Google');
                    setSocialLoading(null);
                }
            },
        }).requestAccessToken();
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-dark-bg">
            <div className="w-full max-w-md p-8 space-y-8 bg-dark-card rounded-xl shadow-lg">
                <div className="text-center">
                    <h1 className="text-4xl font-bold text-brand-primary">Meta Junto</h1>
                    <p className="mt-2 text-gray-400">{isLogin ? 'Bem-vindo de volta!' : 'Crie sua conta'}</p>
                </div>

                {info && <p className="text-sm text-center text-blue-300 bg-blue-900/50 p-3 rounded-md">{info}</p>}

                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div className="rounded-md shadow-sm -space-y-px">
                        {!isLogin && (
                            <>
                                <input id="name" name="name" type="text" value={name} onChange={e => setName(e.target.value)} required className="appearance-none rounded-none relative block w-full px-3 py-2 border border-dark-border bg-gray-700 placeholder-gray-400 text-white rounded-t-md focus:outline-none focus:ring-brand-primary focus:border-brand-primary focus:z-10 sm:text-sm" placeholder="Nome Completo" />
                                <input id="phone" name="phone" type="tel" value={phone} onChange={e => setPhone(e.target.value)} className="appearance-none rounded-none relative block w-full px-3 py-2 border border-dark-border bg-gray-700 placeholder-gray-400 text-white focus:outline-none focus:ring-brand-primary focus:border-brand-primary focus:z-10 sm:text-sm" placeholder="Telefone (opcional)" />
                                <input id="city" name="city" type="text" value={city} onChange={e => setCity(e.target.value)} className="appearance-none rounded-none relative block w-full px-3 py-2 border border-dark-border bg-gray-700 placeholder-gray-400 text-white focus:outline-none focus:ring-brand-primary focus:border-brand-primary focus:z-10 sm:text-sm" placeholder="Cidade / Estado (opcional)" />
                            </>
                        )}
                        <input id="email-address" value={email} onChange={e => setEmail(e.target.value)} name="email" type="email" autoComplete="email" required className={`appearance-none rounded-none relative block w-full px-3 py-2 border border-dark-border bg-gray-700 placeholder-gray-400 text-white ${isLogin ? 'rounded-t-md' : ''} focus:outline-none focus:ring-brand-primary focus:border-brand-primary focus:z-10 sm:text-sm`} placeholder="Email" />
                        <input id="password" value={password} onChange={e => setPassword(e.target.value)} name="password" type="password" autoComplete={isLogin ? "current-password" : "new-password"} required className="appearance-none rounded-none relative block w-full px-3 py-2 border border-dark-border bg-gray-700 placeholder-gray-400 text-white rounded-b-md focus:outline-none focus:ring-brand-primary focus:border-brand-primary focus:z-10 sm:text-sm" placeholder="Senha" />
                    </div>

                    {error && <p className="text-sm text-red-500 text-center">{error}</p>}

                    <div>
                        <button type="submit" disabled={loading} className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-brand-primary hover:bg-brand-secondary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-secondary focus:ring-offset-gray-800 disabled:opacity-50 disabled:cursor-not-allowed">
                            {loading ? 'Carregando...' : (isLogin ? 'Entrar' : 'Cadastrar')}
                        </button>
                    </div>
                </form>
                <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-dark-border"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                        <span className="px-2 bg-dark-card text-gray-400">Ou continue com</span>
                    </div>
                </div>

                {/* Login com Redes Sociais */}
                <div className="space-y-3">
                    <button
                        type="button"
                        onClick={() => handleSocialLogin('google')}
                        disabled={!!socialLoading || loading}
                        className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        {socialLoading === 'google' ? (
                            <span className="text-gray-700">Carregando...</span>
                        ) : (
                            <>
                                <GoogleIcon size={20} className="mr-2" />
                                <span className="text-gray-700">Continuar com Google</span>
                            </>
                        )}
                    </button>

                    <button
                        type="button"
                        onClick={() => handleSocialLogin('facebook')}
                        disabled={!!socialLoading || loading}
                        className="w-full flex items-center justify-center px-4 py-2 border border-dark-border rounded-md shadow-sm text-sm font-medium text-white bg-[#1877F2] hover:bg-[#166FE5] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        {socialLoading === 'facebook' ? (
                            <span>Carregando...</span>
                        ) : (
                            <>
                                <FacebookIcon size={20} className="mr-2" />
                                <span>Continuar com Facebook</span>
                            </>
                        )}
                    </button>

                    {/* Apple Sign In - Disponível principalmente no iOS/Safari */}
                    {(navigator.userAgent.includes('iPhone') || navigator.userAgent.includes('iPad') || navigator.userAgent.includes('Mac')) && (
                        <button
                            type="button"
                            onClick={() => handleSocialLogin('apple')}
                            disabled={!!socialLoading || loading}
                            className="w-full flex items-center justify-center px-4 py-2 border border-dark-border rounded-md shadow-sm text-sm font-medium text-white bg-black hover:bg-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            {socialLoading === 'apple' ? (
                                <span>Carregando...</span>
                            ) : (
                                <>
                                    <AppleIcon size={20} className="mr-2" />
                                    <span>Continuar com Apple</span>
                                </>
                            )}
                        </button>
                    )}
                </div>

                <p className="text-center text-sm text-gray-400">
                    {isLogin ? 'Não tem uma conta?' : 'Já tem uma conta?'}
                    <button onClick={() => { setIsLogin(!isLogin); setError(''); setInfo(''); setName(''); setPhone(''); setCity(''); }} className="font-medium text-brand-secondary hover:text-brand-primary ml-1">
                        {isLogin ? 'Cadastre-se' : 'Faça login'}
                    </button>
                </p>
                {isLogin && (
                    <div className="text-xs text-gray-500 text-center mt-4">
                        <p>Para testar, use qualquer um destes emails com a senha <span className="font-mono">password</span>:</p>
                        <p><span className="font-mono">joao@metajunto.com</span> (criador)</p>
                        <p><span className="font-mono">carlos@metajunto.com</span> (novo)</p>
                    </div>
                )}
            </div>
        </div>
    );
};
