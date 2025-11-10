
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';

export const ProfilePage: React.FC = () => {
    const { user, getUserLimits } = useAppContext();
    const navigate = useNavigate();
    const limits = getUserLimits();

    if (!user) {
        return <div>Carregando perfil...</div>;
    }

    return (
        <div className="max-w-4xl mx-auto">
            <div className="bg-dark-card shadow-lg rounded-lg overflow-hidden">
                <div className="bg-cover bg-center h-40" style={{ backgroundImage: `url('https://picsum.photos/seed/profilebg/1000/200')` }}></div>
                <div className="p-6 relative">
                    <img className="w-24 h-24 rounded-full absolute -top-12 left-6 border-4 border-dark-card" src={user.avatar} alt={user.name} />
                    <div className="ml-28">
                        <h2 className="text-2xl font-bold">{user.name}</h2>
                        <p className="text-gray-400">{user.email}</p>
                    </div>
                </div>
                
                <div className="p-6 border-t border-dark-border">
                    <h3 className="text-xl font-semibold mb-4">Meu Plano</h3>
                    <div className="bg-dark-bg p-4 rounded-lg flex justify-between items-center">
                        <div>
                            <p className="font-bold text-lg text-brand-secondary">{user.tier}</p>
                            <p className="text-sm text-gray-400">Seu plano atual</p>
                        </div>
                        <button 
                            onClick={() => navigate('/settings')}
                            className="bg-brand-primary hover:bg-brand-secondary text-white font-bold py-2 px-4 rounded-md"
                        >
                            Configurações
                        </button>
                    </div>
                </div>

                <div className="p-6 border-t border-dark-border">
                    <h3 className="text-xl font-semibold mb-4">Meus Limites</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-dark-bg p-4 rounded-lg">
                            <p className="text-gray-400 text-sm">Metas Individuais</p>
                            <p className="text-2xl font-bold">{user.goalsCreated} / {isFinite(limits.individual) ? limits.individual : '∞'}</p>
                        </div>
                        <div className="bg-dark-bg p-4 rounded-lg">
                            <p className="text-gray-400 text-sm">Metas em Grupo</p>
                            <p className="text-2xl font-bold">{user.groupGoalsCreated} / {isFinite(limits.group) ? limits.group : '∞'}</p>
                        </div>
                    </div>
                     {user.tier.startsWith('Grátis') &&
                         <div className="mt-4 text-sm bg-indigo-900/50 border border-indigo-700 text-indigo-200 p-3 rounded-lg">
                            <p><strong>Dica:</strong> Crie uma meta do tipo "Diária" para dobrar seus limites gratuitamente!</p>
                        </div>
                     }
                </div>
            </div>
        </div>
    );
};
