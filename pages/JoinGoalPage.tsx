import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { CheckCircleIcon, InfoIcon } from '../components/Icons';

export const JoinGoalPage: React.FC = () => {
    const { goalId } = useParams<{ goalId: string }>();
    const navigate = useNavigate();
    const { user, goals, getUser, requestToJoinGoal } = useAppContext();
    const goal = goals.find(g => g.id === goalId);

    if (!goal) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
                <h1 className="text-2xl font-bold text-red-400">Meta não encontrada</h1>
                <p className="text-gray-400 mt-2">O link de convite pode ser inválido ou a meta pode ter sido removida.</p>
                <button onClick={() => navigate('/home')} className="mt-6 bg-brand-primary hover:bg-brand-secondary text-white font-bold py-2 px-4 rounded-md">
                    Voltar para Home
                </button>
            </div>
        );
    }
    
    const creator = getUser(goal.creatorId);
    const isMember = goal.members.includes(user!.id);
    const hasRequested = goal.joinRequests?.includes(user!.id);

    const handleRequestJoin = () => {
        requestToJoinGoal(goal.id);
    };

    let statusContent;
    if (isMember) {
        statusContent = (
             <div className="text-center">
                <div className="flex justify-center items-center space-x-2 text-green-400">
                    <CheckCircleIcon />
                    <p className="font-semibold">Você já é membro desta meta.</p>
                </div>
                <button onClick={() => navigate(`/goal/${goalId}`)} className="mt-4 bg-brand-primary hover:bg-brand-secondary text-white font-bold py-2 px-4 rounded-md">
                    Ver Meta
                </button>
            </div>
        );
    } else if (hasRequested) {
        statusContent = (
            <div className="text-center">
                <div className="flex justify-center items-center space-x-2 text-yellow-400">
                     <InfoIcon />
                     <p className="font-semibold">Sua solicitação para entrar foi enviada.</p>
                </div>
                <p className="text-sm text-gray-400 mt-2">Aguarde a aprovação de {creator?.name || 'do criador'}.</p>
                 <button onClick={() => navigate('/home')} className="mt-4 bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-md">
                    Ir para Home
                </button>
            </div>
        );
    } else {
        statusContent = (
            <button onClick={handleRequestJoin} className="w-full bg-brand-primary hover:bg-brand-secondary text-white font-bold py-3 px-4 rounded-md text-lg">
                Solicitar Entrada
            </button>
        );
    }

    return (
        <div className="flex items-center justify-center min-h-[80vh]">
            <div className="w-full max-w-lg p-8 space-y-6 bg-dark-card rounded-xl shadow-lg">
                 <div className="text-center">
                    <p className="text-gray-400">Você foi convidado para a meta:</p>
                    <h1 className="text-4xl font-bold text-brand-primary mt-2">{goal.name}</h1>
                    {creator && (
                         <div className="flex items-center justify-center space-x-2 mt-4">
                            <img src={creator.avatar} alt={creator.name} className="w-8 h-8 rounded-full"/>
                            <p className="text-gray-300">Criada por <span className="font-semibold">{creator.name}</span></p>
                        </div>
                    )}
                </div>
                <div className="pt-6 border-t border-dark-border">
                    {statusContent}
                </div>
            </div>
        </div>
    );
};
