
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { GoalType } from '../types';
import { PlusIcon, WaterIcon, DumbbellIcon, CalendarIcon, PiggyBankIcon, BookIcon } from '../components/Icons';

const GoalIcon: React.FC<{type: GoalType}> = ({type}) => {
    switch(type){
        case GoalType.DIARIA: return <WaterIcon />;
        case GoalType.SEMANAL: return <DumbbellIcon />;
        case GoalType.MENSAL: return <PiggyBankIcon />;
        case GoalType.AGENDADA: return <CalendarIcon />;
        case GoalType.ANUAL: return <BookIcon />;
        default: return <DumbbellIcon />;
    }
}

const GoalCard: React.FC<{ goalId: string }> = ({ goalId }) => {
    const { goals, getUser } = useAppContext();
    const navigate = useNavigate();
    const goal = goals.find(g => g.id === goalId);

    if (!goal) return null;

    const progress = goal.target > 0 ? (goal.checkIns.length / goal.target) * 100 : 0;

    return (
        <div onClick={() => navigate(`/goal/${goal.id}`)} className="bg-dark-card rounded-lg shadow-lg overflow-hidden cursor-pointer transition-transform hover:scale-105 duration-300">
            <div className="p-5">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                        <div className="bg-brand-primary/20 p-2 rounded-full">
                           <GoalIcon type={goal.type} />
                        </div>
                        <h3 className="text-lg font-bold text-white">{goal.name}</h3>
                    </div>
                    <span className="text-xs font-semibold bg-indigo-500/50 text-indigo-200 px-2 py-1 rounded-full">{goal.type}</span>
                </div>
                <p className="text-sm text-gray-400 mb-4">{goal.frequency}</p>
                
                <div className="mb-4">
                    <div className="flex justify-between mb-1">
                        <span className="text-xs font-medium text-gray-400">Progresso</span>
                        <span className="text-xs font-medium text-gray-400">{goal.checkIns.length}/{goal.target}</span>
                    </div>
                    <div className="w-full bg-dark-border rounded-full h-2.5">
                        <div className="bg-brand-primary h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
                    </div>
                </div>

                <div className="flex items-center -space-x-2">
                    {goal.members.slice(0, 4).map(memberId => {
                        const member = getUser(memberId);
                        return member ? <img key={memberId} className="w-8 h-8 rounded-full border-2 border-dark-bg" src={member.avatar} alt={member.name} title={member.name}/> : null;
                    })}
                    {goal.members.length > 4 && (
                        <div className="w-8 h-8 rounded-full bg-gray-600 border-2 border-dark-bg flex items-center justify-center text-xs font-bold">
                           +{goal.members.length - 4}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export const HomePage: React.FC = () => {
    const { user, goals } = useAppContext();
    const navigate = useNavigate();

    const activeGoals = goals.filter(g => !g.archived && g.members.includes(user!.id));

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Minhas Metas Ativas</h1>
            </div>
            {activeGoals.length > 0 ? (
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {activeGoals.map(goal => (
                        <GoalCard key={goal.id} goalId={goal.id} />
                    ))}
                 </div>
            ) : (
                <div className="text-center py-16 bg-dark-card rounded-lg">
                    <p className="text-gray-400">Você ainda não tem metas ativas.</p>
                    <button onClick={() => navigate('/create')} className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-brand-primary hover:bg-brand-secondary focus:outline-none">
                        <PlusIcon className="-ml-1 mr-2" />
                        Criar minha primeira meta
                    </button>
                </div>
            )}
            <button onClick={() => navigate('/create')} title="Criar Nova Meta" className="fixed bottom-8 right-8 bg-brand-primary hover:bg-brand-secondary text-white w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-transform hover:scale-110">
                <PlusIcon size={28} />
            </button>
        </div>
    );
};
