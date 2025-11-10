
import React from 'react';
import { useAppContext } from '../context/AppContext';
import { Goal } from '../types';
import { DownloadIcon } from '../components/Icons';
import { pdfService } from '../services/pdfService';

const ArchivedGoalCard: React.FC<{ goal: Goal }> = ({ goal }) => {
    const { getUser } = useAppContext();
    
    const handleDownloadPdf = async () => {
        try {
            // Carregar todos os usuários para o PDF
            const users: User[] = goal.members
                .map(memberId => getUser(memberId))
                .filter((user): user is User => user !== undefined);
            await pdfService.downloadPDF(goal, users, `${goal.name.replace(/[^a-z0-9]/gi, '_')}.pdf`);
        } catch (error) {
            console.error('Erro ao gerar PDF:', error);
            alert('Erro ao gerar PDF. Tente novamente.');
        }
    };
    
    return (
        <div className="bg-dark-card p-4 rounded-lg flex items-center justify-between">
            <div>
                <h3 className="font-bold text-lg">{goal.name}</h3>
                <p className="text-sm text-gray-400">{goal.type} - {goal.frequency}</p>
                 <p className="text-xs text-gray-500 mt-1">Concluída com {goal.checkIns.length} check-ins</p>
            </div>
            <button 
                onClick={handleDownloadPdf}
                className="flex items-center space-x-2 bg-brand-primary hover:bg-brand-secondary text-white font-semibold py-2 px-4 rounded-md"
            >
                <DownloadIcon />
                <span>PDF</span>
            </button>
        </div>
    );
};


export const ArchivedPage: React.FC = () => {
    const { user, goals, getUser } = useAppContext();

    if (!user) return null;

    const archivedGoals = goals.filter(g => g.archived && (g.creatorId === user.id || g.members.includes(user.id)));

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6">Metas Arquivadas</h1>
            {archivedGoals.length > 0 ? (
                <div className="space-y-4">
                    {archivedGoals.map(goal => (
                       <ArchivedGoalCard key={goal.id} goal={goal} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-16 bg-dark-card rounded-lg">
                    <p className="text-gray-400">Você ainda não tem metas arquivadas.</p>
                </div>
            )}
        </div>
    );
};
