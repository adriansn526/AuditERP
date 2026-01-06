'use client';

import { 
  UserIcon,
  MapPinIcon,
  PhoneIcon,
  ChatBubbleLeftRightIcon,
  ClockIcon
} from '@heroicons/react/24/outline';

interface TeamMember {
  id: string;
  name: string;
  role: string;
  status: 'available' | 'busy' | 'away' | 'offline';
  location?: string;
  currentTask?: string;
  avatar?: string;
  lastSeen?: string;
}

const teamMembers: TeamMember[] = [
  {
    id: '1',
    name: 'Ion Popescu',
    role: 'Project Manager',
    status: 'available',
    location: 'Birou',
    currentTask: 'Review oferte',
    lastSeen: 'Acum 2 min'
  },
  {
    id: '2',
    name: 'Maria Stan',
    role: 'Arhitect',
    status: 'busy',
    location: 'Șantier Vila ABC',
    currentTask: 'Supervizare lucrări',
    lastSeen: 'Acum 15 min'
  },
  {
    id: '3',
    name: 'Alex Ionescu',
    role: 'Inginer',
    status: 'away',
    location: 'Concediu',
    currentTask: 'Concediu medical',
    lastSeen: 'Ieri 18:00'
  },
  {
    id: '4',
    name: 'Ana Georgescu',
    role: 'Sales Manager',
    status: 'available',
    location: 'Birou',
    currentTask: 'Întâlnire client',
    lastSeen: 'Acum 5 min'
  }
];

export default function TeamStatusWidget() {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available':
        return 'bg-green-500';
      case 'busy':
        return 'bg-yellow-500';
      case 'away':
        return 'bg-red-500';
      case 'offline':
        return 'bg-gray-400';
      default:
        return 'bg-gray-400';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'available':
        return 'Disponibil';
      case 'busy':
        return 'Ocupat';
      case 'away':
        return 'Plecat';
      case 'offline':
        return 'Offline';
      default:
        return 'Necunoscut';
    }
  };

  const availableCount = teamMembers.filter(m => m.status === 'available').length;
  const busyCount = teamMembers.filter(m => m.status === 'busy').length;

  return (
    <div className="space-y-4">
      {/* Team Summary */}
      <div className="grid grid-cols-2 gap-3 p-3 bg-gray-50 rounded-lg">
        <div className="text-center">
          <div className="text-lg font-bold text-green-600">{availableCount}</div>
          <div className="text-xs text-gray-600">Disponibili</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-bold text-yellow-600">{busyCount}</div>
          <div className="text-xs text-gray-600">Ocupați</div>
        </div>
      </div>

      {/* Team Members */}
      <div className="space-y-3">
        {teamMembers.map((member) => (
          <div key={member.id} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg transition-colors">
            {/* Avatar */}
            <div className="relative">
              <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                <UserIcon className="w-5 h-5 text-gray-500" />
              </div>
              <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${getStatusColor(member.status)}`}></div>
            </div>

            {/* Member Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <div className="font-medium text-gray-900 text-sm truncate">
                  {member.name}
                </div>
                <div className="text-xs text-gray-500">
                  {member.lastSeen}
                </div>
              </div>
              
              <div className="text-xs text-gray-600 mb-1">
                {member.role}
              </div>
              
              <div className="flex items-center gap-2 text-xs">
                <span className={`px-2 py-0.5 rounded-full text-white text-xs ${getStatusColor(member.status)}`}>
                  {getStatusText(member.status)}
                </span>
                
                {member.location && (
                  <div className="flex items-center gap-1 text-gray-500">
                    <MapPinIcon className="w-3 h-3" />
                    <span className="truncate">{member.location}</span>
                  </div>
                )}
              </div>
              
              {member.currentTask && (
                <div className="text-xs text-gray-600 mt-1 truncate">
                  📋 {member.currentTask}
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="flex gap-1">
              <button className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                <PhoneIcon className="w-4 h-4" />
              </button>
              <button className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors">
                <ChatBubbleLeftRightIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="pt-3 border-t border-gray-200 space-y-2">
        <button className="w-full bg-blue-50 hover:bg-blue-100 text-blue-600 py-2 px-3 rounded-lg text-sm font-medium transition-colors">
          📞 Conferință echipă
        </button>
        <button className="w-full bg-green-50 hover:bg-green-100 text-green-600 py-2 px-3 rounded-lg text-sm font-medium transition-colors">
          📋 Atribuie task nou
        </button>
      </div>
    </div>
  );
}
