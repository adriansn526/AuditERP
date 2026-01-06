'use client';

interface PipelineData {
  stage: string;
  count: number;
  value: number;
}

interface PipelineChartProps {
  data: PipelineData[];
}

export default function PipelineChart({ data }: PipelineChartProps) {
  const maxCount = Math.max(...data.map(d => d.count));
  const totalValue = data.reduce((sum, d) => sum + d.value, 0);

  return (
    <div className="space-y-4">
      {data.map((stage, index) => {
        const percentage = (stage.count / maxCount) * 100;
        const valuePercentage = (stage.value / totalValue) * 100;
        
        return (
          <div key={stage.stage} className="relative">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-medium text-gray-900">{stage.stage}</h4>
              <div className="text-right">
                <span className="text-sm font-semibold text-gray-900">{stage.count} lead-uri</span>
                <span className="text-xs text-gray-500 ml-2">
                  {(stage.value / 1000).toFixed(0)}k RON
                </span>
              </div>
            </div>
            
            <div className="relative">
              {/* Background bar */}
              <div className="w-full bg-gray-200 rounded-full h-6">
                {/* Count bar */}
                <div
                  className="bg-blue-600 h-6 rounded-full flex items-center justify-between px-3 transition-all duration-300"
                  style={{ width: `${Math.max(percentage, 10)}%` }}
                >
                  <span className="text-white text-xs font-medium">
                    {stage.count}
                  </span>
                  {percentage > 30 && (
                    <span className="text-white text-xs">
                      {valuePercentage.toFixed(1)}%
                    </span>
                  )}
                </div>
              </div>
              
              {/* Value indicator */}
              <div className="absolute top-0 right-0 h-6 flex items-center">
                <div
                  className="bg-green-500 h-2 rounded-full"
                  style={{ width: `${Math.max(valuePercentage * 2, 4)}px` }}
                ></div>
              </div>
            </div>
            
            {/* Conversion rate */}
            {index < data.length - 1 && (
              <div className="flex justify-center mt-2">
                <div className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                  {((data[index + 1].count / stage.count) * 100).toFixed(1)}% conversie
                </div>
              </div>
            )}
          </div>
        );
      })}
      
      {/* Legend */}
      <div className="flex items-center justify-center space-x-6 mt-6 pt-4 border-t border-gray-200">
        <div className="flex items-center">
          <div className="w-3 h-3 bg-blue-600 rounded mr-2"></div>
          <span className="text-xs text-gray-600">Numărul de lead-uri</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-3 bg-green-500 rounded mr-2"></div>
          <span className="text-xs text-gray-600">Valoarea relativă</span>
        </div>
      </div>
    </div>
  );
}
