import React from 'react';
import { useAppContext } from '../context/AppContext';
import { XIcon, InfoIcon, CheckCircleIcon } from './Icons';

export const NotificationContainer: React.FC = () => {
    const { notifications, removeNotification } = useAppContext();

    if (notifications.length === 0) {
        return null;
    }

    return (
        <div className="fixed top-5 right-5 z-[100] w-full max-w-sm space-y-3">
            {notifications.map(notification => {
                 const Icon = notification.type === 'success' ? CheckCircleIcon : InfoIcon;
                 const colors = notification.type === 'success' 
                    ? 'bg-green-900/80 border-green-700 text-green-200'
                    : 'bg-blue-900/80 border-blue-700 text-blue-200';

                return (
                    <div key={notification.id} className={`relative flex items-start space-x-3 p-4 border rounded-lg shadow-lg backdrop-blur-sm animate-fade-in-right ${colors}`}>
                        <Icon className="w-6 h-6 flex-shrink-0" />
                        <p className="flex-1 text-sm font-medium">{notification.message}</p>
                        <button onClick={() => removeNotification(notification.id)} className="absolute top-2 right-2 text-gray-400 hover:text-white">
                            <XIcon size={16} />
                        </button>
                    </div>
                );
            })}
             <style>{`
                @keyframes fade-in-right {
                    from { opacity: 0; transform: translateX(20px); }
                    to { opacity: 1; transform: translateX(0); }
                }
                .animate-fade-in-right {
                    animation: fade-in-right 0.3s ease-out forwards;
                }
            `}</style>
        </div>
    );
};
