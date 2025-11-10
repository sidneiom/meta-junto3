import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { CheckIn, Goal, GoalItem, GoalType, User } from '../types';
import { MapPinIcon, ShareIcon, ArchiveIcon, SendIcon, ImageIcon, CheckCircleIcon, PlusIcon, EmojiHappyIcon, UserCheckIcon, ClipboardListIcon, EditIcon, XIcon, UserPlusIcon, ClipboardCopyIcon, TrashIcon } from '../components/Icons';
import { imageService } from '../services/imageService';
import { locationService } from '../services/locationService';

const ShareModal: React.FC<{ goalId: string; onClose: () => void }> = ({ goalId, onClose }) => {
    const joinUrl = `${window.location.origin}${window.location.pathname}#/join/${goalId}`;
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(joinUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <div className="bg-dark-card p-6 rounded-lg shadow-lg max-w-md w-full relative">
                 <button onClick={onClose} className="absolute top-3 right-3 text-gray-400 hover:text-white"><XIcon /></button>
                <h3 className="text-lg font-bold mb-4">Compartilhar Meta</h3>
                <p className="text-sm text-gray-400 mb-4">Envie este link para convidar pessoas para a sua meta. Elas precisarão da sua aprovação para entrar.</p>
                <div className="flex items-center space-x-2 bg-dark-bg p-2 rounded-md">
                    <input type="text" readOnly value={joinUrl} className="bg-transparent w-full text-gray-300 outline-none" />
                    <button onClick={handleCopy} className="flex items-center space-x-2 bg-brand-secondary hover:bg-brand-primary text-white font-semibold py-1 px-3 rounded-md text-sm">
                        {copied ? <CheckCircleIcon size={16} /> : <ClipboardCopyIcon size={16}/>}
                        <span>{copied ? 'Copiado!' : 'Copiar'}</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

const ApprovalDashboard: React.FC<{ goal: Goal }> = ({ goal }) => {
    const { getUser, approveJoinRequest, declineJoinRequest } = useAppContext();
    const requests = goal.joinRequests || [];
    
    if (requests.length === 0) return null;

    return (
        <div className="bg-dark-card p-5 rounded-lg my-6">
             <h3 className="text-xl font-bold mb-4 flex items-center"><UserPlusIcon className="mr-2" /> Solicitações Pendentes ({requests.length})</h3>
             <div className="space-y-3">
                {requests.map(userId => {
                    const userRequesting = getUser(userId);
                    if(!userRequesting) return null;
                    return (
                        <div key={userId} className="flex items-center justify-between bg-dark-bg p-3 rounded-md">
                            <div className="flex items-center space-x-3">
                                <img src={userRequesting.avatar} alt={userRequesting.name} className="w-9 h-9 rounded-full"/>
                                <span className="font-semibold">{userRequesting.name}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <button onClick={() => approveJoinRequest(goal.id, userId)} className="text-xs font-semibold bg-green-600 hover:bg-green-700 px-3 py-1.5 rounded-md">Aprovar</button>
                                <button onClick={() => declineJoinRequest(goal.id, userId)} className="text-xs font-semibold bg-red-600 hover:bg-red-700 px-3 py-1.5 rounded-md">Recusar</button>
                            </div>
                        </div>
                    );
                })}
             </div>
        </div>
    );
};


const CheckInCard: React.FC<{ goalId: string, checkIn: CheckIn }> = ({ goalId, checkIn }) => {
    const { user, getUser, toggleReaction } = useAppContext();
    const checkInUser = getUser(checkIn.userId);
    const [isReacting, setIsReacting] = useState(false);
    const [reactionInput, setReactionInput] = useState('');

    if (!checkInUser) return null;
    
    const reactionCounts: { [key: string]: number } = {};
    if (checkIn.reactions) {
        for (const key of Object.keys(checkIn.reactions)) {
            const reaction = checkIn.reactions[key];
            reactionCounts[reaction] = (reactionCounts[reaction] || 0) + 1;
        }
    }

    const currentUserReaction = checkIn.reactions?.[user!.id];
    
    const handleReactionSubmit = () => {
        if (reactionInput.trim() && /\p{Emoji}/u.test(reactionInput)) {
            toggleReaction(goalId, checkIn.id, reactionInput.trim());
            setIsReacting(false);
            setReactionInput('');
        } else {
            alert('Por favor, insira um emoji válido.');
        }
    };

    return (
        <div className="bg-dark-bg p-4 rounded-lg">
            <div className="flex space-x-4">
                <img src={checkInUser.avatar} alt={checkInUser.name} className="w-10 h-10 rounded-full" />
                <div className="flex-1">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="font-bold">{checkInUser.name}</p>
                            <p className="text-sm text-gray-400">{checkIn.message}</p>
                        </div>
                        <span className="text-xs text-gray-500">{new Date(checkIn.timestamp).toLocaleString()}</span>
                    </div>
                    {checkIn.photoUrl && (
                        <img src={checkIn.photoUrl} alt="Check-in" className="mt-2 rounded-lg max-h-60 w-auto" />
                    )}
                </div>
            </div>
             <div className="mt-3 pt-3 border-t border-dark-border flex items-center flex-wrap gap-2">
                {Object.entries(reactionCounts).map(([emoji, count]) => (
                    <button key={emoji} onClick={() => toggleReaction(goalId, checkIn.id, emoji)}
                        className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-sm transition-colors duration-200 ${
                            currentUserReaction === emoji ? 'bg-brand-primary/30 text-white' : 'bg-gray-700/50 text-gray-300 hover:bg-gray-700'
                        }`}>
                        <span>{emoji}</span>
                        {count > 0 && <span className="font-semibold">{count}</span>}
                    </button>
                ))}
                {isReacting ? (
                     <div className="flex items-center space-x-2">
                        <input type="text" value={reactionInput} onChange={(e) => setReactionInput(e.target.value)} placeholder="😀" className="w-16 bg-gray-800 border border-dark-border rounded-md p-1 text-center" maxLength={2} autoFocus />
                        <button onClick={handleReactionSubmit} className="bg-brand-secondary px-3 py-1 rounded-md text-sm font-semibold">Salvar</button>
                        <button onClick={() => setIsReacting(false)} className="text-gray-400 hover:text-white text-sm">X</button>
                    </div>
                ) : (
                    <button onClick={() => setIsReacting(true)} className="flex items-center space-x-1 px-2 py-1.5 rounded-full bg-gray-700/50 hover:bg-gray-700 text-gray-300 transition-colors" title="Adicionar reação">
                        <EmojiHappyIcon size={16} /><PlusIcon size={12} />
                    </button>
                )}
            </div>
        </div>
    );
};

const EditItemsModal: React.FC<{ goal: Goal; onClose: () => void; }> = ({ goal, onClose }) => {
    const { editGoalItems } = useAppContext();
    const [items, setItems] = useState<GoalItem[]>(goal.items || []);
    const [newItemName, setNewItemName] = useState('');

    const handleAddItem = () => {
        if (newItemName.trim() && !items.some(item => item.name === newItemName.trim())) {
            setItems([...items, { name: newItemName.trim(), chosenBy: [] }]);
            setNewItemName('');
        }
    };

    const handleRemoveItem = (itemName: string) => {
        setItems(items.filter(item => item.name !== itemName));
    };

    const handleSave = () => {
        editGoalItems(goal.id, items);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <div className="bg-dark-card p-6 rounded-lg shadow-lg max-w-md w-full">
                <h3 className="text-lg font-bold mb-4">Editar Lista de Itens</h3>
                <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                    {items.map(item => (
                        <div key={item.name} className="flex justify-between items-center bg-dark-bg p-2 rounded">
                            <span>{item.name}</span>
                            <button type="button" onClick={() => handleRemoveItem(item.name)} className="text-red-400 hover:text-red-600"><XIcon size={16}/></button>
                        </div>
                    ))}
                </div>
                <div className="flex space-x-2 mt-4">
                    <input type="text" value={newItemName} onChange={e => setNewItemName(e.target.value)} placeholder="Nome do novo item" className="flex-grow bg-gray-700 border-dark-border rounded-md p-2"/>
                    <button type="button" onClick={handleAddItem} className="bg-brand-secondary hover:bg-brand-primary text-white font-semibold px-4 py-2 rounded-md">Adicionar</button>
                </div>
                <div className="flex justify-end space-x-3 mt-6">
                    <button onClick={onClose} className="px-4 py-2 rounded-md bg-gray-600 hover:bg-gray-700">Cancelar</button>
                    <button onClick={handleSave} className="px-4 py-2 rounded-md bg-brand-primary hover:bg-brand-secondary text-white">Salvar Alterações</button>
                </div>
            </div>
        </div>
    );
};


const GoalItemsDashboard: React.FC<{ goal: Goal }> = ({ goal }) => {
    const { user, getUser, chooseItem, unchooseItem } = useAppContext();
    const [isEditingItems, setIsEditingItems] = useState(false);

    const isCreator = goal.creatorId === user!.id;
    const membersWhoChose = new Set(goal.items?.flatMap(item => item.chosenBy || []));
    const membersWhoHaventChosen = goal.members.filter(mId => !membersWhoChose.has(mId));
    const membersWhoCheckedIn = new Set(goal.checkIns.map(ci => ci.userId));
    const membersPendingCheckin = goal.members.filter(mId => !membersWhoCheckedIn.has(mId));
    
    return (
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
            {isEditingItems && <EditItemsModal goal={goal} onClose={() => setIsEditingItems(false)} />}
            {/* Item Choice Panel */}
            <div className="bg-dark-card p-5 rounded-lg">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold flex items-center"><ClipboardListIcon className="mr-2" /> Lista de Itens/Tarefas</h3>
                    {isCreator && (
                        <button onClick={() => setIsEditingItems(true)} className="p-2 rounded-full hover:bg-gray-700" title="Editar lista"><EditIcon size={18} /></button>
                    )}
                </div>
                <div className="space-y-3">
                    {goal.items?.map(item => {
                        const hasUserChosenThisItem = item.chosenBy?.includes(user!.id) ?? false;
                        const isTakenBySomeoneElse = goal.itemSelectionMode === 'single' && (item.chosenBy?.length ?? 0) > 0 && !hasUserChosenThisItem;

                        return (
                            <div key={item.name} className="flex items-center justify-between bg-dark-bg p-3 rounded-md">
                                <span className="font-semibold">{item.name}</span>
                                <div className="flex items-center space-x-2">
                                    <div className="flex -space-x-2">
                                    {item.chosenBy?.map(userId => getUser(userId)).map(member => member && (
                                         <img key={member.id} src={member.avatar} alt={member.name} className="w-8 h-8 rounded-full border-2 border-dark-card" title={`Escolhido por ${member.name}`} />
                                    ))}
                                    </div>
                                    {hasUserChosenThisItem ? (
                                        <button onClick={() => unchooseItem(goal.id, item.name)} className="text-xs font-semibold bg-yellow-600 hover:bg-yellow-700 px-3 py-1 rounded-md">Desistir</button>
                                    ) : (
                                        <button onClick={() => chooseItem(goal.id, item.name)}
                                            disabled={isTakenBySomeoneElse}
                                            title={isTakenBySomeoneElse ? 'Este item já foi escolhido' : 'Escolher item'}
                                            className="text-sm font-semibold bg-brand-secondary hover:bg-brand-primary px-3 py-1 rounded-md disabled:bg-gray-600 disabled:cursor-not-allowed">
                                            {isTakenBySomeoneElse ? 'Escolhido' : 'Escolher'}
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
                {membersWhoHaventChosen.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-dark-border">
                        <h4 className="font-semibold mb-2">Quem falta escolher:</h4>
                        <div className="flex flex-wrap gap-2">
                            {membersWhoHaventChosen.map(mId => getUser(mId)).map(m => m && (
                                <img key={m.id} src={m.avatar} alt={m.name} title={m.name} className="w-9 h-9 rounded-full" />
                            ))}
                        </div>
                    </div>
                )}
            </div>
            
            {/* Check-in Status Panel */}
            <div className="bg-dark-card p-5 rounded-lg">
                <h3 className="text-xl font-bold mb-4 flex items-center"><UserCheckIcon className="mr-2" /> Status do Check-in</h3>
                <div className="space-y-4">
                    <div>
                        <h4 className="font-semibold text-green-400 mb-2">Check-in Realizado ({membersWhoCheckedIn.size})</h4>
                        <div className="flex flex-wrap gap-2">
                            {Array.from(membersWhoCheckedIn).map(mId => getUser(mId)).map(m => m && (
                                <div key={m.id} className="flex items-center space-x-2 bg-dark-bg p-2 rounded-md" title={m.name}>
                                    <img src={m.avatar} alt={m.name} className="w-8 h-8 rounded-full" />
                                    <span className="text-sm">{m.name.split(' ')[0]}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                     <div>
                        <h4 className="font-semibold text-yellow-400 mb-2">Pendente ({membersPendingCheckin.length})</h4>
                         <div className="flex flex-wrap gap-2">
                            {membersPendingCheckin.map(mId => getUser(mId)).map(m => m && (
                                <div key={m.id} className="flex items-center space-x-2 bg-dark-bg p-2 rounded-md" title={m.name}>
                                    <img src={m.avatar} alt={m.name} className="w-8 h-8 rounded-full opacity-60" />
                                     <span className="text-sm text-gray-400">{m.name.split(' ')[0]}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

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

const getPeriodName = (type: GoalType) => {
    switch (type) {
        case GoalType.DIARIA: return 'hoje';
        case GoalType.SEMANAL: return 'esta semana';
        case GoalType.MENSAL: return 'este mês';
        case GoalType.ANUAL: return 'este ano';
        case GoalType.AGENDADA: return 'para este evento';
        default: return 'neste período';
    }
}

export const GoalPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user, goals, getUser, addCheckIn, archiveGoal, removeParticipant } = useAppContext();
    
    const [checkInMessage, setCheckInMessage] = useState('');
    const [checkInPhoto, setCheckInPhoto] = useState<string | null>(null);
    const [checkInLocation, setCheckInLocation] = useState<{ latitude: number; longitude: number } | null>(null);
    const [locationVerifying, setLocationVerifying] = useState(false);
    const [locationError, setLocationError] = useState<string | null>(null);
    const [showConfirmArchive, setShowConfirmArchive] = useState(false);
    const [showShareModal, setShowShareModal] = useState(false);
    const [confirmRemoveUser, setConfirmRemoveUser] = useState<User | null>(null);

    const goal = goals.find(g => g.id === id);

    if (!goal) {
        return <div className="text-center">Meta não encontrada.</div>;
    }

    const isMember = goal.members.includes(user!.id);
    const isCreator = goal.creatorId === user!.id;
    const progress = goal.target > 0 ? (goal.checkIns.length / goal.target) * 100 : 0;
    const showItemsDashboard = goal.items && goal.items.length > 0;
    
    const now = new Date();
    const hasCheckedInThisPeriod = goal.checkIns.some(ci => {
        if (ci.userId !== user!.id) return false;
        const checkInDate = new Date(ci.timestamp);
        switch (goal.type) {
            case GoalType.DIARIA: return isSameDay(checkInDate, now);
            case GoalType.SEMANAL: return isSameWeek(checkInDate, now);
            case GoalType.MENSAL: return isSameMonth(checkInDate, now);
            case GoalType.ANUAL: return isSameYear(checkInDate, now);
            case GoalType.AGENDADA: return true;
            default: return false;
        }
    });

    const handleAddCheckIn = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!checkInMessage.trim()) return;

        // Verificar localização se a meta tem localização definida
        let finalLocation = checkInLocation || goal.location || { latitude: 0, longitude: 0 };
        
        if (goal.location) {
            setLocationVerifying(true);
            setLocationError(null);
            try {
                const verification = await locationService.verifyGoalLocation(goal.location, 100);
                if (!verification.isWithinRange) {
                    setLocationError(`Você está a ${locationService.formatDistance(verification.distance)} do local. Verifique se está no lugar certo.`);
                    setLocationVerifying(false);
                    // Ainda permite fazer check-in, mas mostra aviso
                } else {
                    setLocationError(null);
                }
            } catch (error) {
                setLocationError('Não foi possível verificar sua localização. Verifique as permissões do navegador.');
                // Continua mesmo com erro de localização
            } finally {
                setLocationVerifying(false);
            }
        }
        
        addCheckIn(goal.id, {
            message: checkInMessage,
            timestamp: new Date(),
            location: finalLocation,
            photoUrl: checkInPhoto || undefined,
        });
        setCheckInMessage('');
        setCheckInPhoto(null);
        setCheckInLocation(null);
        setLocationError(null);
    };

    const handleImageSelect = async () => {
        try {
            const result = await imageService.selectImage();
            if (result.success && result.dataUrl) {
                setCheckInPhoto(result.dataUrl);
            } else if (result.error) {
                alert(result.error);
            }
        } catch (error) {
            console.error('Erro ao selecionar imagem:', error);
            alert('Erro ao selecionar imagem');
        }
    };

    const handleGetLocation = async () => {
        try {
            setLocationVerifying(true);
            setLocationError(null);
            const location = await locationService.getCurrentLocation();
            setCheckInLocation({ latitude: location.latitude, longitude: location.longitude });
            setLocationError(null);
        } catch (error) {
            setLocationError(error instanceof Error ? error.message : 'Erro ao obter localização');
        } finally {
            setLocationVerifying(false);
        }
    };

    const handleArchive = () => {
        archiveGoal(goal.id);
        navigate('/home');
    };

    return (
        <div className="max-w-4xl mx-auto">
             {showShareModal && <ShareModal goalId={goal.id} onClose={() => setShowShareModal(false)} />}
            <div className="bg-dark-card shadow-lg rounded-lg overflow-hidden mb-6">
                <div className="p-6">
                    <div className="flex justify-between items-start">
                        <div>
                            <h1 className="text-3xl font-bold">{goal.name}</h1>
                            <p className="text-gray-400 mt-1">{goal.frequency}</p>
                        </div>
                        <div className="flex space-x-2">
                             <button onClick={() => setShowShareModal(true)} title="Compartilhar" className="p-2 rounded-full bg-gray-700 hover:bg-gray-600"><ShareIcon /></button>
                             {isCreator && <button onClick={() => setShowConfirmArchive(true)} title="Arquivar" className="p-2 rounded-full bg-red-800 hover:bg-red-700"><ArchiveIcon /></button>}
                        </div>
                    </div>
                    {goal.location && (
                        <div className="flex items-center text-sm text-gray-400 mt-2"><MapPinIcon className="w-4 h-4 mr-2" /><span>{goal.location.name}</span></div>
                    )}
                </div>

                {!showItemsDashboard && (
                    <div className="px-6 pb-6 border-b border-dark-border">
                         <div className="flex justify-between mb-1">
                            <span className="text-sm font-medium text-gray-300">Progresso ({goal.checkIns.length}/{goal.target})</span>
                            <span className="text-sm font-medium text-gray-300">{Math.round(progress)}%</span>
                        </div>
                        <div className="w-full bg-dark-border rounded-full h-2.5">
                            <div className="bg-brand-primary h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
                        </div>
                    </div>
                )}
                <div className="p-6">
                     <h2 className="text-xl font-semibold mb-3">Membros ({goal.members.length})</h2>
                     <div className="space-y-3">
                        {goal.members.map(memberId => {
                            const member = getUser(memberId);
                            if (!member) return null;
                            return (
                                <div key={memberId} className="flex items-center justify-between bg-dark-bg p-2 rounded-md">
                                    <div className="flex items-center space-x-3">
                                        <img className="w-9 h-9 rounded-full" src={member.avatar} alt={member.name} />
                                        <span className="font-semibold">{member.name}</span>
                                    </div>
                                    {isCreator && member.id !== user!.id && (
                                        <button onClick={() => setConfirmRemoveUser(member)} title={`Remover ${member.name}`} className="p-2 text-red-400 hover:bg-red-900/50 rounded-full transition-colors duration-200">
                                            <TrashIcon size={16} />
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                     {!isMember && (
                        <div className="mt-4 text-sm text-gray-400 bg-dark-bg p-3 rounded-md">
                            <p>Você não é membro desta meta. Peça o link de convite ao criador para solicitar sua entrada.</p>
                        </div>
                    )}
                </div>
            </div>

            {isCreator && <ApprovalDashboard goal={goal} />}
            
            {showItemsDashboard && isMember && <GoalItemsDashboard goal={goal} />}

            {isMember && (
                <>
                    <div className="mt-6">
                        <h2 className="text-2xl font-semibold mb-4">Mural de Vitórias</h2>
                        <div className="space-y-4">
                            {goal.checkIns.length > 0 ? (
                                goal.checkIns.slice().reverse().map(checkIn => (
                                <CheckInCard key={checkIn.id} goalId={goal.id} checkIn={checkIn} />
                                ))
                            ) : (
                                <div className="text-center py-8 bg-dark-card rounded-lg"><p className="text-gray-400">Nenhum check-in ainda. Seja o primeiro!</p></div>
                            )}
                        </div>
                    </div>
                
                    <div className="mt-6">
                        <div className="bg-dark-card p-4 rounded-lg">
                            <h3 className="text-lg font-bold mb-3">Fazer Check-in</h3>
                            <form onSubmit={handleAddCheckIn} className="flex items-start space-x-3">
                                <img src={user?.avatar} alt="Seu avatar" className="w-10 h-10 rounded-full" />
                                <div className="flex-1">
                                    <textarea value={checkInMessage} onChange={(e) => setCheckInMessage(e.target.value)} placeholder={`No que você está pensando, ${user?.name.split(' ')[0]}?`}
                                        className="w-full bg-gray-700 border-dark-border rounded-md p-2 focus:ring-brand-primary focus:border-brand-primary" rows={2} />
                                    
                                    {checkInPhoto && (
                                        <div className="mt-2 relative">
                                            <img src={checkInPhoto} alt="Preview" className="max-h-40 rounded-md" />
                                            <button type="button" onClick={() => setCheckInPhoto(null)} className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 text-white rounded-full p-1">
                                                <XIcon size={16} />
                                            </button>
                                        </div>
                                    )}

                                    {locationError && (
                                        <p className="text-xs text-yellow-400 mt-2">{locationError}</p>
                                    )}

                                    {goal.location && checkInLocation && (
                                        <p className="text-xs text-green-400 mt-2">
                                            ✓ Localização capturada: {checkInLocation.latitude.toFixed(4)}, {checkInLocation.longitude.toFixed(4)}
                                        </p>
                                    )}

                                    <div className="flex justify-between items-center mt-2">
                                        <div className="flex space-x-2 text-gray-400">
                                            <button type="button" onClick={handleImageSelect} className="p-2 hover:bg-gray-700 rounded-full" title="Adicionar foto">
                                                <ImageIcon />
                                            </button>
                                            {goal.location && (
                                                <button type="button" onClick={handleGetLocation} disabled={locationVerifying} className="p-2 hover:bg-gray-700 rounded-full disabled:opacity-50" title="Verificar localização">
                                                    <MapPinIcon />
                                                </button>
                                            )}
                                        </div>
                                        <button type="submit" className="bg-brand-primary hover:bg-brand-secondary text-white font-bold py-2 px-4 rounded-md flex items-center disabled:bg-gray-500" disabled={!checkInMessage.trim() || locationVerifying}>
                                            {locationVerifying ? 'Verificando...' : (
                                                <>
                                                    <SendIcon className="mr-2"/> Publicar
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </form>
                            {hasCheckedInThisPeriod && (
                                <p className="text-xs text-yellow-400 mt-3 text-center">
                                    Atenção: Um novo check-in irá substituir o que você fez anteriormente para {getPeriodName(goal.type)}.
                                </p>
                            )}
                            {goal.location && (
                                <p className="text-xs text-gray-400 mt-2 text-center">
                                    Esta meta requer verificação de localização. Clique no ícone de localização para verificar.
                                </p>
                            )}
                        </div>
                    </div>
                </>
            )}

            {showConfirmArchive && (
                <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center">
                    <div className="bg-dark-card p-6 rounded-lg shadow-lg max-w-sm w-full">
                         <h3 className="text-lg font-bold mb-4">Confirmar Arquivamento</h3>
                         <p className="text-sm text-gray-300 mb-6">Tem certeza que deseja arquivar esta meta? Esta ação não pode ser desfeita.</p>
                         <div className="flex justify-end space-x-3">
                             <button onClick={() => setShowConfirmArchive(false)} className="px-4 py-2 rounded-md bg-gray-600 hover:bg-gray-700">Cancelar</button>
                             <button onClick={handleArchive} className="px-4 py-2 rounded-md bg-red-600 hover:bg-red-700 text-white">Arquivar</button>
                         </div>
                    </div>
                </div>
            )}

            {confirmRemoveUser && (
                <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
                    <div className="bg-dark-card p-6 rounded-lg shadow-lg max-w-sm w-full">
                        <h3 className="text-lg font-bold mb-4">Remover Participante</h3>
                        <p className="text-sm text-gray-300 mb-6">
                            Tem certeza que deseja remover <span className="font-bold">{confirmRemoveUser.name}</span> da meta? Esta ação não pode ser desfeita.
                        </p>
                        <div className="flex justify-end space-x-3">
                            <button onClick={() => setConfirmRemoveUser(null)} className="px-4 py-2 rounded-md bg-gray-600 hover:bg-gray-700">Cancelar</button>
                            <button 
                                onClick={() => {
                                    removeParticipant(goal.id, confirmRemoveUser.id);
                                    setConfirmRemoveUser(null);
                                }} 
                                className="px-4 py-2 rounded-md bg-red-600 hover:bg-red-700 text-white">
                                    Remover
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};