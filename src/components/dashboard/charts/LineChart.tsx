'use client';

interface ChartData {
  name: string;
  value: number;
}

interface LineChartProps {
  data: ChartData[];
}

export default function LineChart({ data }: LineChartProps) {
  // Simple SVG chart implementation
  const maxValue = Math.max(...data.map(d => d.value));
  const minValue = Math.min(...data.map(d => d.value));
  const range = maxValue - minValue;
  
  const width = 400;
  const height = 200;
  const padding = 40;
  
  const points = data.map((point, index) => {
    const x = padding + (index * (width - 2 * padding)) / (data.length - 1);
    const y = height - padding - ((point.value - minValue) / range) * (height - 2 * padding);
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="w-full">
      <svg width="100%" height="200" viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
        {/* Grid lines */}
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#f3f4f6" strokeWidth="1"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
        
        {/* Chart line */}
        <polyline
          fill="none"
          stroke="#3b82f6"
          strokeWidth="3"
          points={points}
          className="drop-shadow-sm"
        />
        
        {/* Data points */}
        {data.map((point, index) => {
          const x = padding + (index * (width - 2 * padding)) / (data.length - 1);
          const y = height - padding - ((point.value - minValue) / range) * (height - 2 * padding);
          return (
            <g key={index}>
              <circle
                cx={x}
                cy={y}
                r="4"
                fill="#3b82f6"
                stroke="#ffffff"
                strokeWidth="2"
                className="hover:r-6 transition-all cursor-pointer"
              />
              <text
                x={x}
                y={height - 10}
                textAnchor="middle"
                className="text-xs fill-gray-600"
              >
                {point.name}
              </text>
            </g>
          );
        })}
        
        {/* Y-axis labels */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => {
          const value = minValue + (range * ratio);
          const y = height - padding - (ratio * (height - 2 * padding));
          return (
            <text
              key={index}
              x={padding - 10}
              y={y + 4}
              textAnchor="end"
              className="text-xs fill-gray-600"
            >
              {Math.round(value).toLocaleString()}
            </text>
          );
        })}
      </svg>
      
      {/* Legend */}
      <div className="mt-4 text-center">
        <span className="text-sm text-gray-600">Venituri (RON)</span>
      </div>
    </div>
  );
}
