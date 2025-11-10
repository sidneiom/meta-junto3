import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { GoalType, Location, GoalItem, ItemSelectionMode } from '../types';
import { InfoIcon, MapPinIcon, XIcon } from '../components/Icons';
import { geminiService } from '../services/geminiService';

declare const L: any;

const frequencyOptions = {
    [GoalType.DIARIA]: ['Todo dia'],
    [GoalType.SEMANAL]: ['1x por semana', '2x por semana', '3x por semana', '4x por semana', '5x por semana', '6x por semana', '7x por semana'],
    [GoalType.MENSAL]: ['1x por mês', '2x por mês', '4x por mês'],
    [GoalType.AGENDADA]: ['Data única'],
    [GoalType.ANUAL]: ['1x por mês', '2x por mês', '4x por mês', '6x por mês', '12x por ano'],
};

const targetLabels = {
    [GoalType.DIARIA]: 'Check-ins por dia',
    [GoalType.SEMANAL]: 'Quantas vezes por semana?',
    [GoalType.MENSAL]: 'Quantas vezes por mês?',
    [GoalType.AGENDADA]: 'Total de check-ins necessários',
    [GoalType.ANUAL]: 'Total de check-ins no ano',
};

export const CreateGoalPage: React.FC = () => {
    const { user, addGoal, getUserLimits } = useAppContext();
    const navigate = useNavigate();
    
    const [name, setName] = useState('');
    const [type, setType] = useState<GoalType>(GoalType.SEMANAL);
    const [frequency, setFrequency] = useState(frequencyOptions[GoalType.SEMANAL][2]);
    const [target, setTarget] = useState(3);
    
    const [scheduleDetails, setScheduleDetails] = useState({
        date: new Date().toISOString().split('T')[0],
        time: '09:00',
        dayOfWeek: 'Segunda-feira',
        dayOfMonth: 1,
        alertTiming: 'no-horario',
        alertDays: 1,
    });
    
    const [location, setLocation] = useState<Location | undefined>(undefined);
    const [items, setItems] = useState<GoalItem[]>([]);
    const [newItemName, setNewItemName] = useState('');
    const [itemSelectionMode, setItemSelectionMode] = useState<ItemSelectionMode>('multiple');
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [loadingSuggestions, setLoadingSuggestions] = useState(false);

    const mapContainerRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<any | null>(null);
    const markerRef = useRef<any | null>(null);

    const limits = getUserLimits();
    const goalsCreated = user?.goalsCreated ?? 0;
    const groupGoalsCreated = user?.groupGoalsCreated ?? 0;
    
    const canCreateIndividual = goalsCreated < limits.individual;
    const canCreateGroup = groupGoalsCreated < limits.group;
    const isGroupGoal = !!location;
    
    useEffect(() => {
        const newFrequency = frequencyOptions[type][0];
        setFrequency(newFrequency);
        let newTarget = 1;
        if (type === GoalType.SEMANAL && newFrequency.startsWith('3x')) newTarget = 3;
        else if (type === GoalType.ANUAL) newTarget = 12;
        else newTarget = parseInt(newFrequency) || 1;
        setTarget(newTarget);
    }, [type]);

    useEffect(() => {
       const freqValue = parseInt(frequency);
       if (!isNaN(freqValue)) setTarget(freqValue);
       else if (type === GoalType.DIARIA || type === GoalType.AGENDADA) setTarget(1);
    }, [frequency, type]);

    useEffect(() => {
        if (location && mapContainerRef.current && !mapRef.current) {
            mapRef.current = L.map(mapContainerRef.current).setView([location.latitude, location.longitude], 13);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            }).addTo(mapRef.current);
            updateMarkerPosition(location.latitude, location.longitude);
        }
    }, [location]);
    
    const updateMarkerPosition = (lat: number, lng: number) => {
        if (mapRef.current) {
            if (!markerRef.current) {
                markerRef.current = L.marker([lat, lng], { draggable: true }).addTo(mapRef.current);
                markerRef.current.on('dragend', (event: any) => {
                    const newPos = event.target.getLatLng();
                    setLocation(prev => ({ ...(prev!), latitude: newPos.lat, longitude: newPos.lng, name: prev?.name || 'Localização Selecionada' }));
                });
            } else {
                markerRef.current.setLatLng([lat, lng]);
            }
            mapRef.current.setView([lat, lng], 15);
        }
    };

    const handleSetLocationFromBrowser = () => {
        navigator.geolocation.getCurrentPosition(position => {
            const { latitude, longitude } = position.coords;
            const newLocation = { latitude, longitude, name: 'Minha Localização Atual' };
            setLocation(newLocation);
            if (mapRef.current) {
                updateMarkerPosition(latitude, longitude);
            }
        }, (error) => {
            console.error("Error getting location", error);
            alert("Não foi possível obter sua localização. Verifique as permissões do navegador.");
        });
    };

    const handleLocationNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (location) {
            setLocation({ ...location, name: e.target.value });
        }
    };

    const getAlertDescription = () => {
        let base = '';
        switch(type) {
            case GoalType.AGENDADA: base = `em ${scheduleDetails.date} às ${scheduleDetails.time}`; break;
            case GoalType.DIARIA: base = `todo dia às ${scheduleDetails.time}`; break;
            case GoalType.SEMANAL: base = `toda ${scheduleDetails.dayOfWeek} às ${scheduleDetails.time}`; break;
            case GoalType.MENSAL: base = `todo dia ${scheduleDetails.dayOfMonth} às ${scheduleDetails.time}`; break;
            default: base = 'Conforme agendado.';
        }
        if (scheduleDetails.alertTiming === 'antecedencia') {
            return `Lembrete ${scheduleDetails.alertDays} dia(s) antes, ${base}`;
        }
        return `Lembrete no horário, ${base}`;
    };

    const handleAddItem = () => {
        if (newItemName.trim() && !items.some(item => item.name === newItemName.trim())) {
            setItems([...items, { name: newItemName.trim() }]);
            setNewItemName('');
        }
    };

    const handleRemoveItem = (itemName: string) => {
        setItems(items.filter(item => item.name !== itemName));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || target <= 0) {
            alert('Por favor, preencha todos os campos obrigatórios.');
            return;
        }
        if (isGroupGoal && !canCreateGroup) {
            alert('Você atingiu seu limite de criação de metas em grupo.');
            return;
        }
        if (!isGroupGoal && !canCreateIndividual) {
            alert('Você atingiu seu limite de criação de metas individuais.');
            return;
        }

        addGoal({
            name, type, frequency, target, location, items, itemSelectionMode,
            alerts: getAlertDescription(),
        });
        navigate('/home');
    };
    
    const canSubmit = (isGroupGoal ? canCreateGroup : canCreateIndividual) && name.trim().length > 0;

    return (
        <div className="max-w-2xl mx-auto">
            <h1 className="text-3xl font-bold mb-6">Criar Nova Meta</h1>
            <form onSubmit={handleSubmit} className="space-y-6 bg-dark-card p-6 rounded-lg">
                
                {/* Basic Info */}
                <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-300">Nome da Meta</label>
                    <div className="flex space-x-2">
                        <input type="text" id="name" value={name} onChange={e => setName(e.target.value)} required className="mt-1 flex-1 block w-full bg-gray-700 border-dark-border rounded-md shadow-sm focus:ring-brand-primary focus:border-brand-primary sm:text-sm p-2" />
                        <button 
                            type="button" 
                            onClick={async () => {
                                setLoadingSuggestions(true);
                                try {
                                    const result = await geminiService.generateGoalSuggestions();
                                    if (result.length > 0) {
                                        setSuggestions(result);
                                    } else {
                                        alert('Não foi possível gerar sugestões. Verifique se a API do Gemini está configurada nas Configurações.');
                                    }
                                } catch (error) {
                                    console.error('Erro ao gerar sugestões:', error);
                                    alert('Erro ao gerar sugestões de metas.');
                                } finally {
                                    setLoadingSuggestions(false);
                                }
                            }}
                            disabled={loadingSuggestions}
                            className="mt-1 px-4 py-2 bg-brand-secondary hover:bg-brand-primary text-white rounded-md text-sm font-medium disabled:opacity-50"
                            title="Gerar sugestões com IA"
                        >
                            {loadingSuggestions ? '...' : '💡 IA'}
                        </button>
                    </div>
                    {suggestions.length > 0 && (
                        <div className="mt-2 p-2 bg-dark-bg rounded-md">
                            <p className="text-xs text-gray-400 mb-2">Sugestões de IA:</p>
                            <div className="flex flex-wrap gap-2">
                                {suggestions.map((suggestion, index) => (
                                    <button
                                        key={index}
                                        type="button"
                                        onClick={() => {
                                            setName(suggestion);
                                            setSuggestions([]);
                                        }}
                                        className="text-xs px-2 py-1 bg-gray-700 hover:bg-gray-600 rounded-md text-gray-300"
                                    >
                                        {suggestion}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div>
                        <label htmlFor="type" className="block text-sm font-medium text-gray-300">Tipo de Meta</label>
                        <select id="type" value={type} onChange={e => setType(e.target.value as GoalType)} className="mt-1 block w-full bg-gray-700 border-dark-border rounded-md shadow-sm focus:ring-brand-primary focus:border-brand-primary sm:text-sm p-2">
                            {Object.values(GoalType).map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>
                     <div>
                        <label htmlFor="frequency" className="block text-sm font-medium text-gray-300">Frequência</label>
                        <select id="frequency" value={frequency} onChange={e => setFrequency(e.target.value)} className="mt-1 block w-full bg-gray-700 border-dark-border rounded-md shadow-sm focus:ring-brand-primary focus:border-brand-primary sm:text-sm p-2">
                            {frequencyOptions[type].map(f => <option key={f} value={f}>{f}</option>)}
                        </select>
                    </div>
                </div>

                <div>
                    <label htmlFor="target" className="block text-sm font-medium text-gray-300">{targetLabels[type]}</label>
                    <input type="number" id="target" value={target} onChange={e => setTarget(parseInt(e.target.value) || 1)} min="1" required className="mt-1 block w-full bg-gray-700 border-dark-border rounded-md shadow-sm focus:ring-brand-primary focus:border-brand-primary sm:text-sm p-2" />
                </div>
                
                {/* Scheduling & Alerts */}
                <div className="space-y-4 pt-4 border-t border-dark-border">
                    <h3 className="text-lg font-semibold text-white">Agendamento e Lembretes</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {type === GoalType.AGENDADA && (
                            <div>
                                <label className="block text-sm font-medium text-gray-300">Data</label>
                                <input type="date" value={scheduleDetails.date} onChange={e => setScheduleDetails(p => ({...p, date: e.target.value}))} className="mt-1 block w-full bg-gray-700 border-dark-border rounded-md p-2"/>
                            </div>
                        )}
                        {type === GoalType.SEMANAL && (
                             <div>
                                <label className="block text-sm font-medium text-gray-300">Dia da Semana</label>
                                <select value={scheduleDetails.dayOfWeek} onChange={e => setScheduleDetails(p => ({...p, dayOfWeek: e.target.value}))} className="mt-1 block w-full bg-gray-700 border-dark-border rounded-md p-2">
                                    {['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado', 'Domingo'].map(d => <option key={d} value={d}>{d}</option>)}
                                </select>
                            </div>
                        )}
                         {type === GoalType.MENSAL && (
                            <div>
                                <label className="block text-sm font-medium text-gray-300">Dia do Mês</label>
                                <input type="number" min="1" max="31" value={scheduleDetails.dayOfMonth} onChange={e => setScheduleDetails(p => ({...p, dayOfMonth: parseInt(e.target.value)}))} className="mt-1 block w-full bg-gray-700 border-dark-border rounded-md p-2"/>
                            </div>
                        )}
                        {[GoalType.DIARIA, GoalType.SEMANAL, GoalType.MENSAL, GoalType.AGENDADA].includes(type) && (
                            <div>
                                <label className="block text-sm font-medium text-gray-300">Hora</label>
                                <input type="time" value={scheduleDetails.time} onChange={e => setScheduleDetails(p => ({...p, time: e.target.value}))} className="mt-1 block w-full bg-gray-700 border-dark-border rounded-md p-2"/>
                            </div>
                        )}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300">Como deseja receber o alerta?</label>
                        <div className="mt-2 space-y-2">
                            <label className="flex items-center"><input type="radio" name="alertTiming" value="no-horario" checked={scheduleDetails.alertTiming === 'no-horario'} onChange={() => setScheduleDetails(p => ({...p, alertTiming: 'no-horario'}))} className="form-radio h-4 w-4 text-brand-primary bg-gray-700 border-gray-600 focus:ring-brand-secondary"/><span className="ml-2 text-sm text-gray-300">No horário agendado</span></label>
                            <label className="flex items-center"><input type="radio" name="alertTiming" value="antecedencia" checked={scheduleDetails.alertTiming === 'antecedencia'} onChange={() => setScheduleDetails(p => ({...p, alertTiming: 'antecedencia'}))} className="form-radio h-4 w-4 text-brand-primary bg-gray-700 border-gray-600 focus:ring-brand-secondary"/><span className="ml-2 text-sm text-gray-300">Com antecedência</span></label>
                        </div>
                    </div>
                    {scheduleDetails.alertTiming === 'antecedencia' && (
                        <div>
                             <label className="block text-sm font-medium text-gray-300">Quantos dias de antecedência?</label>
                             <input type="number" min="1" value={scheduleDetails.alertDays} onChange={e => setScheduleDetails(p => ({...p, alertDays: parseInt(e.target.value)}))} className="mt-1 block w-full bg-gray-700 border-dark-border rounded-md p-2"/>
                        </div>
                    )}
                </div>
                
                {/* Item List for All Goals */}
                <div className="space-y-4 pt-4 border-t border-dark-border">
                    <h3 className="text-lg font-semibold text-white">Lista de Itens/Tarefas (Opcional)</h3>
                    <p className="text-sm text-gray-400">Adicione itens para os participantes escolherem (ex: Lavar a louça, Comprar pão).</p>
                    <div className="flex space-x-2">
                        <input type="text" value={newItemName} onChange={e => setNewItemName(e.target.value)} placeholder="Nome do item" className="flex-grow bg-gray-700 border-dark-border rounded-md p-2"/>
                        <button type="button" onClick={handleAddItem} className="bg-brand-secondary hover:bg-brand-primary text-white font-semibold px-4 py-2 rounded-md">Adicionar</button>
                    </div>
                    <div className="space-y-2">
                        {items.map(item => (
                            <div key={item.name} className="flex justify-between items-center bg-dark-bg p-2 rounded">
                                <span>{item.name}</span>
                                <button type="button" onClick={() => handleRemoveItem(item.name)} className="text-red-400 hover:text-red-600"><XIcon size={16}/></button>
                            </div>
                        ))}
                    </div>
                    {items.length > 0 && (
                        <div className="mt-4">
                            <label className="block text-sm font-medium text-gray-300">Modo de Seleção</label>
                            <div className="mt-2 flex gap-x-6 gap-y-2 flex-wrap">
                                <label className="flex items-center">
                                    <input type="radio" name="selectionMode" value="multiple" checked={itemSelectionMode === 'multiple'} onChange={() => setItemSelectionMode('multiple')} className="form-radio h-4 w-4 text-brand-primary bg-gray-700 border-gray-600 focus:ring-brand-secondary"/>
                                    <span className="ml-2 text-sm text-gray-300">Várias pessoas por item</span>
                                </label>
                                <label className="flex items-center">
                                    <input type="radio" name="selectionMode" value="single" checked={itemSelectionMode === 'single'} onChange={() => setItemSelectionMode('single')} className="form-radio h-4 w-4 text-brand-primary bg-gray-700 border-gray-600 focus:ring-brand-secondary"/>
                                    <span className="ml-2 text-sm text-gray-300">Apenas uma pessoa por item</span>
                                </label>
                            </div>
                        </div>
                    )}
                </div>

                {/* Location */}
                <div className="space-y-4 pt-4 border-t border-dark-border">
                    <h3 className="text-lg font-semibold text-white">Local (Opcional)</h3>
                    <label htmlFor="location-toggle" className="flex items-center cursor-pointer">
                        <span className="mr-3 text-sm font-medium text-gray-300">Adicionar local para check-in por GPS?</span>
                        <div className="relative">
                           <input type="checkbox" id="location-toggle" className="sr-only" checked={isGroupGoal} onChange={() => setLocation(isGroupGoal ? undefined : { latitude: -23.5505, longitude: -46.6333, name: 'Centro de São Paulo' })}/>
                           <div className={`block w-10 h-6 rounded-full ${isGroupGoal ? 'bg-brand-primary' : 'bg-gray-600'}`}></div>
                           <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${isGroupGoal ? 'transform translate-x-4' : ''}`}></div>
                        </div>
                    </label>
                    {isGroupGoal && (
                        <div className="space-y-3">
                           {!canCreateGroup && (
                               <div className="bg-red-900/50 border border-red-700 text-red-200 p-3 rounded-lg text-sm flex items-center">
                                    <InfoIcon className="w-5 h-5 mr-2" />
                                    <span>Você atingiu o limite de criação de metas em grupo.</span>
                                </div>
                           )}
                           <div>
                                <label htmlFor="location-name" className="block text-sm font-medium text-gray-300">Nome do Local (ex: Casa do João)</label>
                                <input type="text" id="location-name" value={location?.name || ''} onChange={handleLocationNameChange} required className="mt-1 block w-full bg-gray-700 border-dark-border rounded-md shadow-sm focus:ring-brand-primary focus:border-brand-primary sm:text-sm p-2" />
                           </div>
                           <div ref={mapContainerRef} id="map" className="h-64 w-full rounded-lg z-0"></div>
                           <button type="button" onClick={handleSetLocationFromBrowser} className="mt-2 inline-flex items-center px-3 py-2 border border-dark-border text-sm leading-4 font-medium rounded-md text-gray-300 bg-gray-700 hover:bg-gray-600">
                               <MapPinIcon className="w-4 h-4 mr-2" />
                               Usar minha localização atual
                           </button>
                        </div>
                    )}
                </div>

                {/* Limits Info */}
                <div className="bg-dark-bg p-3 rounded-lg text-sm">
                    <p>Metas Individuais: {goalsCreated} / {isFinite(limits.individual) ? limits.individual : 'Ilimitado'}</p>
                    <p>Metas em Grupo (com local): {groupGoalsCreated} / {isFinite(limits.group) ? limits.group : 'Ilimitado'}</p>
                </div>

                {/* Submit */}
                <div className="pt-5">
                    <button type="submit" disabled={!canSubmit} className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-brand-primary hover:bg-brand-secondary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-secondary focus:ring-offset-gray-800 disabled:bg-gray-500 disabled:cursor-not-allowed">
                        Criar Meta
                    </button>
                </div>

            </form>
        </div>
    );
};
