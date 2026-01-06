'use client';

import { motion } from 'framer-motion';
import { cn, fadeInUp, staggerContainer } from '@/lib/utils';

interface Metric {
  label: string;
  value: string;
  change: string;
  trend?: 'up' | 'down' | 'stable';
  color?: 'green' | 'red' | 'blue' | 'gray';
}

interface KPIWidgetProps {
  title: string;
  metrics: Metric[];
  icon?: React.ReactNode;
}

export default function ModernKPIWidget({ title, metrics, icon }: KPIWidgetProps) {
  const getTrendColor = (trend: string, change: string) => {
    if (trend === 'up' || change.startsWith('+')) return 'text-green-600 bg-green-50';
    if (trend === 'down' || change.startsWith('-')) return 'text-red-600 bg-red-50';
    return 'text-gray-600 bg-gray-50';
  };

  return (
    <motion.div
      variants={fadeInUp}
      className="bg-white/80 backdrop-blur-xl overflow-hidden shadow-lg hover:shadow-xl rounded-2xl border border-gray-200/50 transition-all duration-300"
      whileHover={{ y: -4 }}
    >
      <div className="p-6">
        <motion.div 
          className="flex items-center space-x-3 mb-6"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
        >
          {icon && (
            <div className="p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-lg shadow-blue-500/25">
              <div className="text-white w-5 h-5">{icon}</div>
            </div>
          )}
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="initial"
          animate="animate"
          className="space-y-4"
        >
          {metrics.map((metric, index) => (
            <motion.div
              key={index}
              variants={fadeInUp}
              className="flex items-center justify-between p-4 rounded-xl bg-gray-50/50 hover:bg-gray-100/50 transition-all duration-200"
              whileHover={{ x: 4 }}
            >
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600 mb-1">{metric.label}</p>
                <motion.p 
                  className="text-xl font-bold text-gray-900"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2 + index * 0.1 }}
                >
                  {metric.value}
                </motion.p>
              </div>
              
              <motion.div
                className={cn(
                  "px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200",
                  getTrendColor(metric.trend || '', metric.change)
                )}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 + index * 0.1 }}
                whileHover={{ scale: 1.05 }}
              >
                {metric.change}
              </motion.div>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Animated gradient border */}
      <motion.div
        className="h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-blue-500 bg-size-200 animate-gradient-x"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.8, delay: 0.5 }}
        style={{ transformOrigin: "left" }}
      />
    </motion.div>
  );
}
