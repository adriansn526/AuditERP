'use client';

interface CampaignCardProps {
  id: number | string;
  name: string;
  platform: string;
  status: 'active' | 'paused' | 'completed';
  budget: string;
  spent: string;
  leads: number;
  cpl: string;
  roas: string;
  performance: 'excellent' | 'good' | 'average' | 'poor';
}

export default function CampaignCard({ 
  id, name, platform, status, budget, spent, leads, cpl, roas, performance 
}: CampaignCardProps) {
  const getStatusColor = () => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'paused':
        return 'bg-yellow-100 text-yellow-800';
      case 'completed':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPerformanceColor = () => {
    switch (performance) {
      case 'excellent':
        return 'text-green-600';
      case 'good':
        return 'text-blue-600';
      case 'average':
        return 'text-yellow-600';
      case 'poor':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getPlatformIcon = () => {
    switch (platform.toLowerCase()) {
      case 'google ads':
        return '🔍';
      case 'facebook':
        return '📘';
      case 'instagram':
        return '📷';
      case 'tiktok':
        return '🎵';
      case 'linkedin':
        return '💼';
      default:
        return '📊';
    }
  };

  return (
    <div className="bg-gray-50 rounded-lg p-4 border hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center">
          <div className="text-xl mr-3">{getPlatformIcon()}</div>
          <div>
            <h4 className="font-semibold text-gray-900 text-sm">{name}</h4>
            <p className="text-xs text-gray-500">{platform}</p>
          </div>
        </div>
        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor()}`}>
          {status === 'active' ? 'Activ' : status === 'paused' ? 'Pauzat' : 'Finalizat'}
        </span>
      </div>
      
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div>
          <p className="text-xs text-gray-500">Buget</p>
          <p className="text-sm font-medium text-gray-900">{budget}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500">Cheltuit</p>
          <p className="text-sm font-medium text-gray-900">{spent}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500">Lead-uri</p>
          <p className="text-sm font-medium text-gray-900">{leads}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500">CPL</p>
          <p className="text-sm font-medium text-gray-900">{cpl}</p>
        </div>
      </div>
      
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-xs text-gray-500">ROAS</p>
          <p className={`text-lg font-bold ${getPerformanceColor()}`}>{roas}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-500">Performanță</p>
          <p className={`text-sm font-medium capitalize ${getPerformanceColor()}`}>
            {performance === 'excellent' ? 'Excelentă' : 
             performance === 'good' ? 'Bună' : 
             performance === 'average' ? 'Medie' : 'Slabă'}
          </p>
        </div>
      </div>
      
      <div className="flex space-x-2">
        <button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs py-2 px-3 rounded-md">
          Editează
        </button>
        <button className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 text-xs py-2 px-3 rounded-md">
          Raport
        </button>
        {status === 'active' ? (
          <button className="flex-1 bg-yellow-600 hover:bg-yellow-700 text-white text-xs py-2 px-3 rounded-md">
            Pauză
          </button>
        ) : (
          <button className="flex-1 bg-green-600 hover:bg-green-700 text-white text-xs py-2 px-3 rounded-md">
            Activează
          </button>
        )}
      </div>
    </div>
  );
}
