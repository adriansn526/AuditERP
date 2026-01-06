'use client';

import { useState } from 'react';
import { 
  CalendarIcon,
  ClockIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

interface CalendarEvent {
  id: string;
  title: string;
  time: string;
  type: 'meeting' | 'deadline' | 'task';
  priority: 'high' | 'medium' | 'low';
}

const todayEvents: CalendarEvent[] = [
  {
    id: '1',
    title: 'Întâlnire cu clientul ABC',
    time: '10:00',
    type: 'meeting',
    priority: 'high'
  },
  {
    id: '2',
    title: 'Deadline oferta XYZ',
    time: '14:00',
    type: 'deadline',
    priority: 'high'
  },
  {
    id: '3',
    title: 'Review proiect Vila',
    time: '16:30',
    type: 'task',
    priority: 'medium'
  }
];

const upcomingEvents: CalendarEvent[] = [
  {
    id: '4',
    title: 'Prezentare proiect nou',
    time: 'Mâine 09:00',
    type: 'meeting',
    priority: 'high'
  },
  {
    id: '5',
    title: 'Finalizare documentație',
    time: 'Joi 15:00',
    type: 'deadline',
    priority: 'medium'
  }
];

export default function CalendarWidget() {
  const [currentDate] = useState(new Date());
  const [view, setView] = useState<'today' | 'upcoming'>('today');

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('ro-RO', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'meeting':
        return '👥';
      case 'deadline':
        return '⚠️';
      case 'task':
        return '📋';
      default:
        return '📅';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'border-l-red-500 bg-red-50';
      case 'medium':
        return 'border-l-yellow-500 bg-yellow-50';
      case 'low':
        return 'border-l-green-500 bg-green-50';
      default:
        return 'border-l-gray-500 bg-gray-50';
    }
  };

  const eventsToShow = view === 'today' ? todayEvents : upcomingEvents;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CalendarIcon className="w-5 h-5 text-blue-600" />
          <div>
            <div className="font-semibold text-gray-900">
              {currentDate.getDate()} {currentDate.toLocaleDateString('ro-RO', { month: 'short' })}
            </div>
            <div className="text-xs text-gray-500">
              {currentDate.toLocaleDateString('ro-RO', { weekday: 'short' })}
            </div>
          </div>
        </div>
        
        <div className="flex bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setView('today')}
            className={`px-3 py-1 text-sm rounded-md transition-colors ${
              view === 'today' 
                ? 'bg-white text-blue-600 shadow-sm' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Astăzi
          </button>
          <button
            onClick={() => setView('upcoming')}
            className={`px-3 py-1 text-sm rounded-md transition-colors ${
              view === 'upcoming' 
                ? 'bg-white text-blue-600 shadow-sm' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Viitoare
          </button>
        </div>
      </div>

      {/* Weather Info */}
      <div className="bg-blue-50 rounded-lg p-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🌤️</span>
          <div>
            <div className="font-medium text-gray-900">24°C</div>
            <div className="text-sm text-gray-600">Parțial înnorat</div>
          </div>
        </div>
        <div className="text-sm text-gray-600">
          Perfect pentru lucrări exterioare
        </div>
      </div>

      {/* Events List */}
      <div className="space-y-2">
        {eventsToShow.length > 0 ? (
          eventsToShow.map((event) => (
            <div
              key={event.id}
              className={`border-l-4 pl-3 pr-2 py-2 rounded-r-lg ${getPriorityColor(event.priority)}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm">{getEventIcon(event.type)}</span>
                  <div>
                    <div className="font-medium text-gray-900 text-sm">
                      {event.title}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-gray-600">
                      <ClockIcon className="w-3 h-3" />
                      {event.time}
                    </div>
                  </div>
                </div>
                
                {event.priority === 'high' && (
                  <ExclamationTriangleIcon className="w-4 h-4 text-red-500" />
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-4 text-gray-500">
            <CalendarIcon className="w-8 h-8 mx-auto mb-2 text-gray-300" />
            <div className="text-sm">Nu ai evenimente programate</div>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="pt-3 border-t border-gray-200">
        <button className="w-full bg-blue-50 hover:bg-blue-100 text-blue-600 py-2 px-3 rounded-lg text-sm font-medium transition-colors">
          + Adaugă eveniment
        </button>
      </div>
    </div>
  );
}
