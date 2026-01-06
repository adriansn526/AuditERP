'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import { cn, fadeInUp, staggerContainer } from '@/lib/utils';

interface ChartData {
  name: string;
  value: number;
  color?: string;
}

interface BarChartProps {
  data: ChartData[];
  title?: string;
  height?: number;
  showGrid?: boolean;
  animated?: boolean;
}

export default function ModernBarChart({ 
  data, 
  title,
  height = 300,
  showGrid = true,
  animated = true 
}: BarChartProps) {
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);
  const maxValue = Math.max(...data.map(d => d.value));
  
  const width = 600;
  const padding = { top: 20, right: 20, bottom: 60, left: 60 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const barWidth = chartWidth / data.length * 0.7;
  const barSpacing = chartWidth / data.length * 0.3;

  const colors = [
    '#3b82f6', '#10b981', '#f59e0b', '#ef4444', 
    '#8b5cf6', '#06b6d4', '#84cc16', '#f97316'
  ];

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
            {/* Gradient definitions */}
            {colors.map((color, index) => (
              <linearGradient key={index} id={`gradient-${index}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={color} stopOpacity="0.8" />
                <stop offset="100%" stopColor={color} stopOpacity="0.4" />
              </linearGradient>
            ))}
            
            {/* Grid pattern */}
            {showGrid && (
              <pattern id="modernGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#f1f5f9" strokeWidth="1"/>
              </pattern>
            )}
            
            {/* Drop shadow filter */}
            <filter id="dropshadow" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="4" stdDeviation="3" floodOpacity="0.1"/>
            </filter>
          </defs>

          {/* Background grid */}
          {showGrid && (
            <rect 
              x={padding.left} 
              y={padding.top} 
              width={chartWidth} 
              height={chartHeight} 
              fill="url(#modernGrid)" 
            />
          )}
          
          {/* Y-axis labels and grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => {
            const value = maxValue * ratio;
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
          
          {/* Bars */}
          <motion.g variants={staggerContainer} initial="initial" animate="animate">
            {data.map((item, index) => {
              const barHeight = (item.value / maxValue) * chartHeight;
              const x = padding.left + index * (chartWidth / data.length) + barSpacing / 2;
              const y = padding.top + chartHeight - barHeight;
              const color = item.color || colors[index % colors.length];
              
              return (
                <motion.g
                  key={index}
                  variants={fadeInUp}
                  onHoverStart={() => setHoveredBar(index)}
                  onHoverEnd={() => setHoveredBar(null)}
                >
                  {/* Bar */}
                  <motion.rect
                    x={x}
                    y={animated ? padding.top + chartHeight : y}
                    width={barWidth}
                    height={animated ? 0 : barHeight}
                    fill={`url(#gradient-${index % colors.length})`}
                    rx="6"
                    ry="6"
                    filter="url(#dropshadow)"
                    className="cursor-pointer"
                    animate={{
                      y: y,
                      height: barHeight,
                    }}
                    transition={{
                      duration: 0.8,
                      delay: index * 0.1,
                      ease: "easeOut"
                    }}
                    whileHover={{
                      scale: 1.05,
                      filter: "url(#dropshadow) brightness(1.1)"
                    }}
                  />
                  
                  {/* Value label */}
                  <motion.text
                    x={x + barWidth / 2}
                    y={y - 8}
                    textAnchor="middle"
                    className={cn(
                      "text-sm font-semibold transition-all duration-200",
                      hoveredBar === index ? "fill-gray-900" : "fill-gray-700"
                    )}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                  >
                    {item.value.toLocaleString()}
                  </motion.text>
                  
                  {/* Category label */}
                  <motion.text
                    x={x + barWidth / 2}
                    y={padding.top + chartHeight + 20}
                    textAnchor="middle"
                    className={cn(
                      "text-sm font-medium transition-all duration-200",
                      hoveredBar === index ? "fill-gray-900" : "fill-gray-600"
                    )}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.7 + index * 0.1 }}
                  >
                    {item.name}
                  </motion.text>

                  {/* Hover effect */}
                  {hoveredBar === index && (
                    <motion.rect
                      x={x - 5}
                      y={y - 5}
                      width={barWidth + 10}
                      height={barHeight + 10}
                      fill="none"
                      stroke={color}
                      strokeWidth="2"
                      rx="8"
                      ry="8"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                    />
                  )}
                </motion.g>
              );
            })}
          </motion.g>
        </svg>
      </div>
    </motion.div>
  );
}
