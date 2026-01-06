'use client';

import { ReactNode } from 'react';
import { 
  EllipsisVerticalIcon,
  XMarkIcon,
  Cog6ToothIcon
} from '@heroicons/react/24/outline';

interface WidgetContainerProps {
  title: string;
  children: ReactNode;
  size?: 'small' | 'medium' | 'large' | 'wide';
  onRemove?: () => void;
  onConfigure?: () => void;
  className?: string;
}

export default function WidgetContainer({
  title,
  children,
  size = 'medium',
  onRemove,
  onConfigure,
  className = ''
}: WidgetContainerProps) {
  const sizeClasses = {
    small: 'col-span-1',
    medium: 'col-span-2',
    large: 'col-span-3',
    wide: 'col-span-4'
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm h-full flex flex-col widget-container">
      {/* Widget Header */}
      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between bg-gray-50/50 rounded-t-xl flex-shrink-0">
        <h3 className="text-sm font-semibold text-gray-900 truncate">{title}</h3>
        
        <div className="flex items-center space-x-1 flex-shrink-0">
          {onConfigure && (
            <button
              onClick={onConfigure}
              className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              title="Configure widget"
            >
              <Cog6ToothIcon className="w-4 h-4" />
            </button>
          )}
          
          <button
            onMouseDown={(e) => {
              console.log('X button MOUSE DOWN! Event:', e.type);
            }}
            onClick={(e) => {
              console.log('X button CLICKED! Event:', e.type, 'Target:', e.target, 'CurrentTarget:', e.currentTarget);
              e.preventDefault();
              e.stopPropagation();
              console.log('X button clicked, onRemove exists:', !!onRemove);
              console.log('onRemove function:', onRemove);
              if (onRemove) {
                console.log('Calling onRemove function NOW');
                try {
                  onRemove();
                  console.log('onRemove function called successfully');
                } catch (error) {
                  console.error('Error calling onRemove:', error);
                }
              } else {
                console.log('onRemove is undefined - not in edit mode');
              }
            }}
            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title="Remove widget"
            style={{ 
              display: 'block', 
              pointerEvents: 'auto',
              position: 'relative',
              zIndex: 9999,
              minWidth: '32px',
              minHeight: '32px',
              backgroundColor: 'rgba(255, 0, 0, 0.1)'
            }}
          >
            <XMarkIcon className="w-4 h-4 pointer-events-none" style={{ pointerEvents: 'none' }} />
          </button>
          
          <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
            <EllipsisVerticalIcon className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      {/* Widget Content */}
      <div className="p-4 flex-1 overflow-auto min-h-0 widget-content">
        {children}
      </div>
    </div>
  );
}
