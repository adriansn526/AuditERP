'use client';

interface Metric {
  label: string;
  value: string;
  change: string;
}

interface KPIWidgetProps {
  title: string;
  metrics: Metric[];
}

export default function KPIWidget({ title, metrics }: KPIWidgetProps) {
  return (
    <div className="bg-white overflow-hidden shadow rounded-lg">
      <div className="p-6">
        <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
          {title}
        </h3>
        <div className="space-y-4">
          {metrics.map((metric, index) => (
            <div key={index} className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">{metric.label}</p>
                <p className="text-lg font-semibold text-gray-900">{metric.value}</p>
              </div>
              <div className="text-right">
                <span
                  className={`inline-flex items-center text-sm font-medium ${
                    metric.change.startsWith('+') || metric.change.startsWith('-') && !metric.change.includes('-')
                      ? 'text-green-600'
                      : 'text-red-600'
                  }`}
                >
                  {metric.change}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
