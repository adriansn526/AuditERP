'use client';

import { 
  PlusIcon,
  DocumentTextIcon,
  CalendarIcon,
  CurrencyEuroIcon,
  BuildingOfficeIcon,
  ChartBarIcon,
  PhoneIcon,
  EnvelopeIcon
} from '@heroicons/react/24/outline';

interface QuickAction {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bgColor: string;
  href?: string;
  onClick?: () => void;
}

const quickActions: QuickAction[] = [
  {
    id: 'add-lead',
    label: 'Adaugă Lead',
    icon: PlusIcon,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50 hover:bg-blue-100',
    href: '/dashboard/crm'
  },
  {
    id: 'new-quote',
    label: 'Ofertă Nouă',
    icon: DocumentTextIcon,
    color: 'text-green-600',
    bgColor: 'bg-green-50 hover:bg-green-100',
    href: '/dashboard/oferte/nou'
  },
  {
    id: 'schedule-meeting',
    label: 'Program Întâlnire',
    icon: CalendarIcon,
    color: 'text-purple-600',
    bgColor: 'bg-purple-50 hover:bg-purple-100',
    onClick: () => console.log('Schedule meeting')
  },
  {
    id: 'create-invoice',
    label: 'Factură Nouă',
    icon: CurrencyEuroIcon,
    color: 'text-orange-600',
    bgColor: 'bg-orange-50 hover:bg-orange-100',
    href: '/dashboard/finance/issue/invoice'
  },
  {
    id: 'new-project',
    label: 'Proiect Nou',
    icon: BuildingOfficeIcon,
    color: 'text-indigo-600',
    bgColor: 'bg-indigo-50 hover:bg-indigo-100',
    href: '/dashboard/projects'
  },
  {
    id: 'view-reports',
    label: 'Rapoarte',
    icon: ChartBarIcon,
    color: 'text-red-600',
    bgColor: 'bg-red-50 hover:bg-red-100',
    href: '/dashboard/finance/reports'
  },
  {
    id: 'call-client',
    label: 'Sună Client',
    icon: PhoneIcon,
    color: 'text-teal-600',
    bgColor: 'bg-teal-50 hover:bg-teal-100',
    onClick: () => console.log('Call client')
  },
  {
    id: 'send-email',
    label: 'Trimite Email',
    icon: EnvelopeIcon,
    color: 'text-pink-600',
    bgColor: 'bg-pink-50 hover:bg-pink-100',
    onClick: () => console.log('Send email')
  }
];

export default function QuickActionsWidget() {
  const handleAction = (action: QuickAction) => {
    if (action.onClick) {
      action.onClick();
    } else if (action.href) {
      window.location.href = action.href;
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        {quickActions.map((action) => {
          const IconComponent = action.icon;
          
          return (
            <button
              key={action.id}
              onClick={() => handleAction(action)}
              className={`
                p-4 rounded-xl border border-gray-200 transition-all duration-200
                ${action.bgColor} hover:shadow-md hover:scale-105
                flex flex-col items-center gap-2 text-center
              `}
            >
              <div className={`p-2 rounded-lg ${action.bgColor.replace('hover:', '')}`}>
                <IconComponent className={`w-5 h-5 ${action.color}`} />
              </div>
              <span className="text-sm font-medium text-gray-700">
                {action.label}
              </span>
            </button>
          );
        })}
      </div>
      
      {/* Quick Stats */}
      <div className="pt-4 border-t border-gray-100">
        <div className="grid grid-cols-2 gap-4 text-center">
          <div>
            <div className="text-lg font-bold text-gray-900">12</div>
            <div className="text-xs text-gray-500">Acțiuni astăzi</div>
          </div>
          <div>
            <div className="text-lg font-bold text-gray-900">5</div>
            <div className="text-xs text-gray-500">Pending tasks</div>
          </div>
        </div>
      </div>
    </div>
  );
}
