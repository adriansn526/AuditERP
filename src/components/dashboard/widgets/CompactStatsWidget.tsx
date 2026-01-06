'use client';

import { 
  UserGroupIcon,
  CurrencyEuroIcon,
  DocumentTextIcon,
  ChartBarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon
} from '@heroicons/react/24/outline';

interface StatItem {
  id: string;
  label: string;
  value: string;
  change: string;
  changeType: 'positive' | 'negative' | 'neutral';
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bgColor: string;
}

const stats: StatItem[] = [
  {
    id: 'leads',
    label: 'Lead-uri',
    value: '24',
    change: '+12%',
    changeType: 'positive',
    icon: UserGroupIcon,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50'
  },
  {
    id: 'revenue',
    label: 'Venituri',
    value: '45.2K',
    change: '+8.2%',
    changeType: 'positive',
    icon: CurrencyEuroIcon,
    color: 'text-green-600',
    bgColor: 'bg-green-50'
  },
  {
    id: 'projects',
    label: 'Proiecte',
    value: '8',
    change: '+2',
    changeType: 'positive',
    icon: DocumentTextIcon,
    color: 'text-purple-600',
    bgColor: 'bg-purple-50'
  },
  {
    id: 'conversion',
    label: 'Conversie',
    value: '12.5%',
    change: '-2.1%',
    changeType: 'negative',
    icon: ChartBarIcon,
    color: 'text-orange-600',
    bgColor: 'bg-orange-50'
  }
];

export default function CompactStatsWidget() {
  return (
    <div className="space-y-3">
      {stats.map((stat) => {
        const IconComponent = stat.icon;
        const TrendIcon = stat.changeType === 'positive' ? ArrowTrendingUpIcon : ArrowTrendingDownIcon;
        const trendColor = stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600';
        
        return (
          <div key={stat.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                <IconComponent className={`w-4 h-4 ${stat.color}`} />
              </div>
              <div>
                <div className="font-semibold text-gray-900">{stat.value}</div>
                <div className="text-sm text-gray-600">{stat.label}</div>
              </div>
            </div>
            
            <div className={`flex items-center gap-1 text-sm font-medium ${trendColor}`}>
              <TrendIcon className="w-3 h-3" />
              {stat.change}
            </div>
          </div>
        );
      })}
      
      {/* Summary */}
      <div className="pt-3 border-t border-gray-200">
        <div className="text-center">
          <div className="text-sm text-gray-600">Performanță generală</div>
          <div className="flex items-center justify-center gap-1 text-green-600 font-medium">
            <ArrowTrendingUpIcon className="w-4 h-4" />
            <span>+7.8%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
