'use client';

interface DataSourceCardProps {
  name: string;
  status: 'connected' | 'disconnected' | 'error';
  lastSync: string;
  icon: string;
  color: string;
  metrics: Record<string, string | number>;
}

export default function DataSourceCard({ name, status, lastSync, icon, color, metrics }: DataSourceCardProps) {
  const getStatusColor = () => {
    switch (status) {
      case 'connected':
        return 'bg-green-100 text-green-800';
      case 'disconnected':
        return 'bg-gray-100 text-gray-800';
      case 'error':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'connected':
        return 'Conectat';
      case 'disconnected':
        return 'Deconectat';
      case 'error':
        return 'Eroare';
      default:
        return 'Necunoscut';
    }
  };

  return (
    <div className="bg-gray-50 rounded-lg p-4 border hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center">
          <div className="text-2xl mr-3">{icon}</div>
          <div>
            <h4 className="font-semibold text-gray-900">{name}</h4>
            <p className="text-xs text-gray-500">Sincronizat: {lastSync}</p>
          </div>
        </div>
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor()}`}>
          {getStatusText()}
        </span>
      </div>
      
      <div className="space-y-2">
        {Object.entries(metrics).map(([key, value]) => (
          <div key={key} className="flex justify-between items-center">
            <span className="text-sm text-gray-600 capitalize">
              {key.replace(/([A-Z])/g, ' $1').trim()}
            </span>
            <span className="text-sm font-medium text-gray-900">{value}</span>
          </div>
        ))}
      </div>
      
      <div className="mt-4 flex space-x-2">
        {status === 'connected' ? (
          <>
            <button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs py-2 px-3 rounded-md">
              Configurează
            </button>
            <button className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 text-xs py-2 px-3 rounded-md">
              Deconectează
            </button>
          </>
        ) : (
          <button className="w-full bg-green-600 hover:bg-green-700 text-white text-xs py-2 px-3 rounded-md">
            Conectează
          </button>
        )}
      </div>
    </div>
  );
}
