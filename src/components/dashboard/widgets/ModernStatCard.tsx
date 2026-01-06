'use client';

import { motion } from 'framer-motion';
import { ArrowUpIcon, ArrowDownIcon } from '@heroicons/react/24/outline';
import { cn, fadeInUp, scaleOnHover } from '@/lib/utils';

interface StatCardProps {
  name: string;
  value: string;
  change: string;
  changeType: 'positive' | 'negative';
  icon: React.ReactNode;
  trend?: number[];
  color?: 'blue' | 'green' | 'purple' | 'orange' | 'red';
}

export default function ModernStatCard({ 
  name, 
  value, 
  change, 
  changeType, 
  icon,
  trend = [],
  color = 'blue'
}: StatCardProps) {
  const colorClasses = {
    blue: {
      gradient: 'from-blue-500 to-blue-600',
      bg: 'bg-blue-50',
      text: 'text-blue-600',
      shadow: 'shadow-blue-500/25'
    },
    green: {
      gradient: 'from-green-500 to-green-600',
      bg: 'bg-green-50',
      text: 'text-green-600',
      shadow: 'shadow-green-500/25'
    },
    purple: {
      gradient: 'from-purple-500 to-purple-600',
      bg: 'bg-purple-50',
      text: 'text-purple-600',
      shadow: 'shadow-purple-500/25'
    },
    orange: {
      gradient: 'from-orange-500 to-orange-600',
      bg: 'bg-orange-50',
      text: 'text-orange-600',
      shadow: 'shadow-orange-500/25'
    },
    red: {
      gradient: 'from-red-500 to-red-600',
      bg: 'bg-red-50',
      text: 'text-red-600',
      shadow: 'shadow-red-500/25'
    }
  };

  const colors = colorClasses[color];

  return (
    <motion.div
      variants={fadeInUp}
      {...scaleOnHover}
      className="bg-white/80 backdrop-blur-xl overflow-hidden shadow-lg hover:shadow-xl rounded-2xl border border-gray-200/50 transition-all duration-300"
    >
      <div className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <motion.div 
              className={cn(
                "p-3 rounded-xl bg-gradient-to-br shadow-lg",
                colors.gradient,
                colors.shadow
              )}
              whileHover={{ rotate: 5, scale: 1.1 }}
              transition={{ type: "spring", stiffness: 400, damping: 10 }}
            >
              <div className="text-white w-6 h-6">
                {icon}
              </div>
            </motion.div>
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">{name}</p>
              <motion.p 
                className="text-2xl font-bold text-gray-900"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 300 }}
              >
                {value}
              </motion.p>
            </div>
          </div>

          {/* Mini trend chart */}
          {trend.length > 0 && (
            <div className="hidden sm:block">
              <svg width="60" height="30" className="overflow-visible">
                <motion.polyline
                  fill="none"
                  stroke={changeType === 'positive' ? '#10b981' : '#ef4444'}
                  strokeWidth="2"
                  points={trend.map((value, index) => 
                    `${(index / (trend.length - 1)) * 50},${30 - (value / Math.max(...trend)) * 25}`
                  ).join(' ')}
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1, delay: 0.5 }}
                />
              </svg>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-between">
          <motion.div
            className={cn(
              "flex items-center space-x-1 px-3 py-1.5 rounded-full text-sm font-medium",
              changeType === 'positive' 
                ? 'bg-green-100 text-green-700' 
                : 'bg-red-100 text-red-700'
            )}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <motion.div
              animate={{ 
                y: changeType === 'positive' ? [-1, 1, -1] : [1, -1, 1] 
              }}
              transition={{ 
                duration: 2, 
                repeat: Infinity, 
                ease: "easeInOut" 
              }}
            >
              {changeType === 'positive' ? (
                <ArrowUpIcon className="w-4 h-4" />
              ) : (
                <ArrowDownIcon className="w-4 h-4" />
              )}
            </motion.div>
            <span>{change}</span>
          </motion.div>
          
          <p className="text-xs text-gray-500">vs luna trecută</p>
        </div>
      </div>

      {/* Animated bottom border */}
      <motion.div
        className={cn("h-1 bg-gradient-to-r", colors.gradient)}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.8, delay: 0.4 }}
        style={{ transformOrigin: "left" }}
      />
    </motion.div>
  );
}
