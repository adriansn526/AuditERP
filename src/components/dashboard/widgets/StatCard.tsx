'use client';

import React, { ReactNode } from 'react';

interface StatCardProps {
  name: string;
  value: string | number;
  change?: string;
  changeType?: 'increase' | 'decrease' | 'neutral';
  icon?: ReactNode;
  size?: 'xs' | 'sm' | 'md';
}

export default function StatCard({ name, value, change, changeType = 'neutral', icon, size = 'md' }: StatCardProps) {
  const changeColor = changeType === 'increase' ? 'text-green-600' : changeType === 'decrease' ? 'text-red-600' : 'text-gray-600';
  const containerPad = size === 'xs' ? 'p-2' : size === 'sm' ? 'p-3' : 'p-5';
  const titleText = size === 'xs' ? 'text-[10px]' : size === 'sm' ? 'text-xs' : 'text-sm';
  const valueText = size === 'xs' ? 'text-base' : size === 'sm' ? 'text-lg' : 'text-2xl';
  const iconBox = size === 'xs' ? 'h-6 w-6' : size === 'sm' ? 'h-8 w-8' : 'h-10 w-10';
  const iconSize = size === 'xs' ? 'h-3.5 w-3.5' : size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';

  return (
    <div className={`bg-white rounded-lg shadow-sm border ${containerPad}`}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className={`${titleText} text-gray-600`}>{name}</p>
          <p className={`${valueText} font-semibold text-gray-900`}>{value}</p>
          {change && size !== 'xs' && (
            <p className={`mt-1 text-[11px] ${changeColor}`}>
              {changeType === 'increase' ? '▲' : changeType === 'decrease' ? '▼' : '•'} {change}
            </p>
          )}
        </div>
        {icon && (
          <div className={`${iconBox} rounded-md bg-gray-50 flex items-center justify-center text-gray-600`}>
            <span className={`${iconSize}`}>{icon}</span>
          </div>
        )}
      </div>
    </div>
  );
}

