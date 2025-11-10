import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { InfoIcon, CheckCircleIcon, ExternalLinkIcon, EyeIcon, EyeOffIcon } from '../components/Icons';
import { geminiService } from '../services/geminiService';

export const SettingsPage: React.FC = () => {
    const { user } = useAppContext();
    const [geminiApiKey, setGeminiApiKey] = useState('');
    const [showApiKey, setShowApiKey] = useState(false);
    const [showInstructions, setShowInstructions] = useState(false);
    const [testing, setTesting] = useState(false);
    const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
    const [saved, setSaved] = useState(false);
    
    // Configurações de redes sociais
    const [googleClientId, setGoogleClientId] = useState('');
    const [facebookAppId, setFacebookAppId] = useState('');
    const [appleClientId, setAppleClientId] = useState('');
    const [showSocialConfig, setShowSocialConfig] = useState(false);

    useEffect(() => {
        // Carregar chave salva
        const savedKey = localStorage.getItem('user-gemini-api-key');
        if (savedKey) {
            setGeminiApiKey(savedKey);
        }
        
        // Carregar configurações de redes sociais
        const savedGoogleId = localStorage.getItem('user-google-client-id') || import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
        const savedFacebookId = localStorage.getItem('user-facebook-app-id') || import.meta.env.VITE_FACEBOOK_APP_ID || '';
        const savedAppleId = localStorage.getItem('user-apple-client-id') || import.meta.env.VITE_APPLE_CLIENT_ID || '';
        
        setGoogleClientId(savedGoogleId);
        setFacebookAppId(savedFacebookId);
        setAppleClientId(savedAppleId);
    }, []);

    const handleSaveApiKey = () => {
        if (geminiApiKey.trim()) {
            localStorage.setItem('user-gemini-api-key', geminiApiKey.trim());
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        } else {
            localStorage.removeItem('user-gemini-api-key');
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        }
    };

    const handleTestApiKey = async () => {
        if (!geminiApiKey.trim()) {
            setTestResult({ success: false, message: 'Por favor, insira uma chave primeiro' });
            return;
        }

        setTesting(true);
        setTestResult(null);

        // Salvar chave original antes do teste
        const originalKey = localStorage.getItem('user-gemini-api-key');
        const testKey = geminiApiKey.trim();

        try {
            // Salvar temporariamente para teste
            localStorage.setItem('user-gemini-api-key', testKey);

            // Testar a chave com um prompt simples
            const result = await geminiService.generateContent('Teste');
            
            if (result.success) {
                // Teste passou - manter a chave salva
                setTestResult({ success: true, message: 'Chave válida! A API está funcionando corretamente.' });
                setSaved(true);
                setTimeout(() => setSaved(false), 3000);
            } else {
                // Teste falhou - restaurar chave original
                if (originalKey) {
                    localStorage.setItem('user-gemini-api-key', originalKey);
                    setGeminiApiKey(originalKey);
                } else {
                    localStorage.removeItem('user-gemini-api-key');
                    setGeminiApiKey('');
                }
                setTestResult({ 
                    success: false, 
                    message: result.error || 'Erro ao testar a chave. Verifique se ela está correta e ativa.' 
                });
            }
        } catch (error) {
            // Em caso de erro de rede, restaurar chave original
            if (originalKey) {
                localStorage.setItem('user-gemini-api-key', originalKey);
                setGeminiApiKey(originalKey);
            } else {
                localStorage.removeItem('user-gemini-api-key');
                setGeminiApiKey('');
            }
            setTestResult({ 
                success: false, 
                message: 'Erro ao testar a chave. Verifique sua conexão com a internet.' 
            });
        } finally {
            setTesting(false);
        }
    };

    const handleClearApiKey = () => {
        if (confirm('Tem certeza que deseja remover a chave da API?')) {
            setGeminiApiKey('');
            localStorage.removeItem('user-gemini-api-key');
            setTestResult(null);
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        }
    };

    return (
        <div className="max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold mb-6">Configurações</h1>

            {/* Configuração da API Gemini */}
            <div className="bg-dark-card p-6 rounded-lg mb-6">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold flex items-center">
                        <InfoIcon className="mr-2" />
                        Chave da API Gemini (Google AI)
                    </h2>
                    <button
                        onClick={() => setShowInstructions(!showInstructions)}
                        className="text-sm text-brand-secondary hover:text-brand-primary"
                    >
                        {showInstructions ? 'Ocultar instruções' : 'Como obter a chave'}
                    </button>
                </div>

                {showInstructions && (
                    <div className="bg-dark-bg p-4 rounded-lg mb-4 border border-dark-border">
                        <h3 className="font-semibold mb-3">Como obter sua chave da API Gemini:</h3>
                        <ol className="list-decimal list-inside space-y-2 text-sm text-gray-300">
                            <li>
                                Acesse o{' '}
                                <a
                                    href="https://aistudio.google.com/app/apikey"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-brand-secondary hover:text-brand-primary underline inline-flex items-center"
                                >
                                    Google AI Studio
                                    <ExternalLinkIcon size={14} className="ml-1" />
                                </a>
                                {' '}ou{' '}
                                <a
                                    href="https://makersuite.google.com/app/apikey"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-brand-secondary hover:text-brand-primary underline inline-flex items-center"
                                >
                                    MakerSuite
                                    <ExternalLinkIcon size={14} className="ml-1" />
                                </a>
                            </li>
                            <li>Faça login com sua conta Google</li>
                            <li>Clique em "Create API Key" ou "Criar chave de API"</li>
                            <li>Selecione um projeto Google Cloud (ou crie um novo se necessário)</li>
                            <li>Copie a chave gerada (ela aparecerá na tela)</li>
                            <li>Cole a chave no campo abaixo e clique em "Salvar"</li>
                        </ol>
                        <div className="mt-4 p-3 bg-yellow-900/30 border border-yellow-700 rounded-md">
                            <p className="text-sm text-yellow-200">
                                <strong>Importante:</strong> Mantenha sua chave segura e não a compartilhe com outras pessoas. 
                                A chave é armazenada apenas no seu navegador.
                            </p>
                        </div>
                        <div className="mt-3 p-3 bg-blue-900/30 border border-blue-700 rounded-md">
                            <p className="text-sm text-blue-200">
                                <strong>Gratuito:</strong> O Google oferece um limite gratuito generoso para uso da API Gemini. 
                                Você pode usar as funcionalidades de IA sem custo dentro do limite.
                            </p>
                        </div>
                    </div>
                )}

                <div className="space-y-4">
                    <div>
                        <label htmlFor="api-key" className="block text-sm font-medium text-gray-300 mb-2">
                            Chave da API Gemini
                        </label>
                        <div className="flex space-x-2">
                            <div className="flex-1 relative">
                                <input
                                    type={showApiKey ? 'text' : 'password'}
                                    id="api-key"
                                    value={geminiApiKey}
                                    onChange={(e) => setGeminiApiKey(e.target.value)}
                                    placeholder="Cole sua chave da API aqui"
                                    className="w-full bg-gray-700 border-dark-border rounded-md p-2 pr-10 focus:ring-brand-primary focus:border-brand-primary"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowApiKey(!showApiKey)}
                                    className="absolute right-2 top-2 text-gray-400 hover:text-white"
                                    title={showApiKey ? 'Ocultar chave' : 'Mostrar chave'}
                                >
                                    {showApiKey ? <EyeOffIcon size={20} /> : <EyeIcon size={20} />}
                                </button>
                            </div>
                            <button
                                onClick={handleTestApiKey}
                                disabled={testing || !geminiApiKey.trim()}
                                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {testing ? 'Testando...' : 'Testar'}
                            </button>
                            <button
                                onClick={handleSaveApiKey}
                                className="px-4 py-2 bg-brand-primary hover:bg-brand-secondary text-white rounded-md"
                            >
                                Salvar
                            </button>
                            {geminiApiKey && (
                                <button
                                    onClick={handleClearApiKey}
                                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md"
                                >
                                    Limpar
                                </button>
                            )}
                        </div>
                        {saved && (
                            <p className="mt-2 text-sm text-green-400 flex items-center">
                                <CheckCircleIcon size={16} className="mr-1" />
                                Configuração salva!
                            </p>
                        )}
                    </div>

                    {testResult && (
                        <div className={`p-3 rounded-md ${testResult.success ? 'bg-green-900/30 border border-green-700' : 'bg-red-900/30 border border-red-700'}`}>
                            <p className={`text-sm ${testResult.success ? 'text-green-200' : 'text-red-200'}`}>
                                {testResult.message}
                            </p>
                        </div>
                    )}

                    <div className="text-sm text-gray-400">
                        <p>
                            <strong>Status:</strong>{' '}
                            {geminiApiKey ? (
                                <span className="text-green-400">Chave configurada</span>
                            ) : (
                                <span className="text-yellow-400">Nenhuma chave configurada</span>
                            )}
                        </p>
                        <p className="mt-1">
                            A chave é opcional. Sem ela, você ainda pode usar o app, mas as funcionalidades de IA 
                            (sugestões de metas, análises) não estarão disponíveis.
                        </p>
                    </div>
                </div>
            </div>

            {/* Configurações de Redes Sociais */}
            <div className="bg-dark-card p-6 rounded-lg mb-6">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold flex items-center">
                        🔐 Login com Redes Sociais
                    </h2>
                    <button
                        onClick={() => setShowSocialConfig(!showSocialConfig)}
                        className="text-sm text-brand-secondary hover:text-brand-primary"
                    >
                        {showSocialConfig ? 'Ocultar' : 'Configurar'}
                    </button>
                </div>

                {showSocialConfig && (
                    <div className="space-y-4">
                        <div className="bg-dark-bg p-4 rounded-lg border border-dark-border">
                            <h3 className="font-semibold mb-3">Como configurar:</h3>
                            <p className="text-sm text-gray-300 mb-2">
                                Configure as credenciais das redes sociais para habilitar login social.
                            </p>
                            <a
                                href="./CONFIGURAR_REDES_SOCIAIS.md"
                                target="_blank"
                                className="text-sm text-brand-secondary hover:text-brand-primary underline"
                            >
                                Ver guia completo de configuração →
                            </a>
                        </div>

                        <div>
                            <label htmlFor="google-client-id" className="block text-sm font-medium text-gray-300 mb-2">
                                Google Client ID
                            </label>
                            <input
                                type="text"
                                id="google-client-id"
                                value={googleClientId}
                                onChange={e => setGoogleClientId(e.target.value)}
                                placeholder="Seu Google Client ID"
                                className="w-full bg-gray-700 border-dark-border rounded-md p-2 focus:ring-brand-primary focus:border-brand-primary"
                            />
                            <p className="text-xs text-gray-400 mt-1">
                                Obtenha em: https://console.cloud.google.com/
                            </p>
                        </div>

                        <div>
                            <label htmlFor="facebook-app-id" className="block text-sm font-medium text-gray-300 mb-2">
                                Facebook App ID
                            </label>
                            <input
                                type="text"
                                id="facebook-app-id"
                                value={facebookAppId}
                                onChange={e => setFacebookAppId(e.target.value)}
                                placeholder="Seu Facebook App ID"
                                className="w-full bg-gray-700 border-dark-border rounded-md p-2 focus:ring-brand-primary focus:border-brand-primary"
                            />
                            <p className="text-xs text-gray-400 mt-1">
                                Obtenha em: https://developers.facebook.com/
                            </p>
                        </div>

                        <div>
                            <label htmlFor="apple-client-id" className="block text-sm font-medium text-gray-300 mb-2">
                                Apple Client ID (iOS)
                            </label>
                            <input
                                type="text"
                                id="apple-client-id"
                                value={appleClientId}
                                onChange={e => setAppleClientId(e.target.value)}
                                placeholder="com.example.metajunto.web"
                                className="w-full bg-gray-700 border-dark-border rounded-md p-2 focus:ring-brand-primary focus:border-brand-primary"
                            />
                            <p className="text-xs text-gray-400 mt-1">
                                Obtenha em: https://developer.apple.com/ (apenas para iOS/Mac)
                            </p>
                        </div>

                        <button
                            onClick={() => {
                                if (googleClientId) localStorage.setItem('user-google-client-id', googleClientId);
                                if (facebookAppId) localStorage.setItem('user-facebook-app-id', facebookAppId);
                                if (appleClientId) localStorage.setItem('user-apple-client-id', appleClientId);
                                setSaved(true);
                                setTimeout(() => setSaved(false), 3000);
                                alert('Configurações salvas! Recarregue a página para aplicar as mudanças.');
                            }}
                            className="w-full px-4 py-2 bg-brand-primary hover:bg-brand-secondary text-white rounded-md"
                        >
                            Salvar Configurações
                        </button>

                        {saved && (
                            <p className="text-sm text-green-400 flex items-center">
                                <CheckCircleIcon size={16} className="mr-1" />
                                Configurações salvas!
                            </p>
                        )}
                    </div>
                )}

                <div className="mt-4 text-sm text-gray-400">
                    <p><strong>Status:</strong></p>
                    <ul className="list-disc list-inside space-y-1 mt-2">
                        <li>Google: {googleClientId ? '✅ Configurado' : '❌ Não configurado'}</li>
                        <li>Facebook: {facebookAppId ? '✅ Configurado' : '❌ Não configurado'}</li>
                        <li>Apple: {appleClientId ? '✅ Configurado' : '❌ Não configurado'}</li>
                    </ul>
                </div>
            </div>

            {/* Outras Configurações */}
            <div className="bg-dark-card p-6 rounded-lg mb-6">
                <h2 className="text-xl font-semibold mb-4">Informações da Conta</h2>
                <div className="space-y-3">
                    <div>
                        <label className="block text-sm font-medium text-gray-400">Nome</label>
                        <p className="text-white">{user?.name}</p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400">Email</label>
                        <p className="text-white">{user?.email}</p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400">Plano</label>
                        <p className="text-white">{user?.tier}</p>
                    </div>
                    {user && (localStorage.getItem(`social-auth-${user.id}`) && (
                        <div>
                            <label className="block text-sm font-medium text-gray-400">Método de Login</label>
                            <p className="text-white">
                                {(() => {
                                    const socialAuth = localStorage.getItem(`social-auth-${user.id}`);
                                    if (socialAuth) {
                                        try {
                                            const data = JSON.parse(socialAuth);
                                            const provider = data.provider;
                                            const names: Record<string, string> = {
                                                google: 'Google',
                                                facebook: 'Facebook',
                                                apple: 'Apple',
                                            };
                                            return names[provider] || 'Rede Social';
                                        } catch {
                                            return 'Rede Social';
                                        }
                                    }
                                    return 'Email/Senha';
                                })()}
                            </p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Sobre */}
            <div className="bg-dark-card p-6 rounded-lg">
                <h2 className="text-xl font-semibold mb-4">Sobre o App</h2>
                <div className="space-y-2 text-sm text-gray-300">
                    <p><strong>Versão:</strong> 1.0.0</p>
                    <p><strong>Dados:</strong> Armazenados localmente no seu navegador</p>
                    <p><strong>Privacidade:</strong> Sua chave da API e dados não são compartilhados com terceiros</p>
                </div>
            </div>
        </div>
    );
};

