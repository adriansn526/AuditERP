'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import { cn, fadeInUp } from '@/lib/utils';

interface ChartData {
  name: string;
  value: number;
  date?: string;
}

interface LineChartProps {
  data: ChartData[];
  title?: string;
  height?: number;
  showGrid?: boolean;
  animated?: boolean;
  color?: string;
}

export default function ModernLineChart({ 
  data, 
  title,
  height = 300,
  showGrid = true,
  animated = true,
  color = '#3b82f6'
}: LineChartProps) {
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null);
  const maxValue = Math.max(...data.map(d => d.value));
  const minValue = Math.min(...data.map(d => d.value));
  const range = maxValue - minValue || 1;
  
  const width = 600;
  const padding = { top: 20, right: 20, bottom: 60, left: 60 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  
  const points = data.map((point, index) => {
    const x = padding.left + (index * chartWidth) / (data.length - 1);
    const y = padding.top + chartHeight - ((point.value - minValue) / range) * chartHeight;
    return { x, y, ...point };
  });

  const pathData = points.map((point, index) => 
    `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`
  ).join(' ');

  return (
    <motion.div
      variants={fadeInUp}
      className="bg-white/80 backdrop-blur-xl rounded-2xl border border-gray-200/50 shadow-lg p-6"
    >
      {title && (
        <motion.h3 
          className="text-lg font-semibold text-gray-900 mb-6"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {title}
        </motion.h3>
      )}
      
      <div className="w-full overflow-x-auto">
        <svg width={width} height={height} className="overflow-visible">
          <defs>
            {/* Gradient for line */}
            <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={color} stopOpacity="0.8" />
              <stop offset="100%" stopColor={color} stopOpacity="0.4" />
            </linearGradient>
            
            {/* Gradient for area under curve */}
            <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={color} stopOpacity="0.2" />
              <stop offset="100%" stopColor={color} stopOpacity="0.05" />
            </linearGradient>
            
            {/* Grid pattern */}
            {showGrid && (
              <pattern id="lineGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#f1f5f9" strokeWidth="1"/>
              </pattern>
            )}
            
            {/* Drop shadow filter */}
            <filter id="lineShadow" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="2" stdDeviation="2" floodOpacity="0.1"/>
            </filter>
          </defs>

          {/* Background grid */}
          {showGrid && (
            <rect 
              x={padding.left} 
              y={padding.top} 
              width={chartWidth} 
              height={chartHeight} 
              fill="url(#lineGrid)" 
            />
          )}
          
          {/* Y-axis labels and grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => {
            const value = minValue + (range * ratio);
            const y = padding.top + chartHeight - (ratio * chartHeight);
            return (
              <g key={index}>
                <line
                  x1={padding.left}
                  y1={y}
                  x2={padding.left + chartWidth}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeWidth="1"
                  strokeDasharray="2,2"
                />
                <text
                  x={padding.left - 10}
                  y={y + 4}
                  textAnchor="end"
                  className="text-xs fill-gray-500 font-medium"
                >
                  {Math.round(value).toLocaleString()}
                </text>
              </g>
            );
          })}
          
          {/* Area under curve */}
          <motion.path
            d={`${pathData} L ${points[points.length - 1].x} ${padding.top + chartHeight} L ${padding.left} ${padding.top + chartHeight} Z`}
            fill="url(#areaGradient)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.5 }}
          />
          
          {/* Main line */}
          <motion.path
            d={pathData}
            fill="none"
            stroke="url(#lineGradient)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#lineShadow)"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: animated ? 1 : 1 }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
          />
          
          {/* Data points */}
          {points.map((point, index) => (
            <motion.g
              key={index}
              onHoverStart={() => setHoveredPoint(index)}
              onHoverEnd={() => setHoveredPoint(null)}
            >
              <motion.circle
                cx={point.x}
                cy={point.y}
                r={hoveredPoint === index ? 8 : 5}
                fill="white"
                stroke={color}
                strokeWidth="3"
                filter="url(#lineShadow)"
                className="cursor-pointer"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ 
                  duration: 0.3, 
                  delay: animated ? 1 + index * 0.1 : 0,
                  type: "spring",
                  stiffness: 400,
                  damping: 10
                }}
                whileHover={{ scale: 1.2 }}
              />
              
              {/* Hover tooltip */}
              {hoveredPoint === index && (
                <motion.g
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                >
                  <rect
                    x={point.x - 30}
                    y={point.y - 40}
                    width="60"
                    height="25"
                    fill="rgba(0,0,0,0.8)"
                    rx="4"
                    ry="4"
                  />
                  <text
                    x={point.x}
                    y={point.y - 22}
                    textAnchor="middle"
                    className="text-xs fill-white font-medium"
                  >
                    {point.value.toLocaleString()}
                  </text>
                </motion.g>
              )}
              
              {/* X-axis labels */}
              <motion.text
                x={point.x}
                y={padding.top + chartHeight + 20}
                textAnchor="middle"
                className={cn(
                  "text-sm font-medium transition-all duration-200",
                  hoveredPoint === index ? "fill-gray-900" : "fill-gray-600"
                )}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: animated ? 1.5 + index * 0.1 : 0 }}
              >
                {point.name}
              </motion.text>
            </motion.g>
          ))}
        </svg>
      </div>
      
      {/* Legend */}
      <motion.div 
        className="mt-4 flex items-center justify-center space-x-2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
      >
        <div 
          className="w-3 h-3 rounded-full" 
          style={{ backgroundColor: color }}
        />
        <span className="text-sm text-gray-600 font-medium">Trend</span>
      </motion.div>
    </motion.div>
  );
}
