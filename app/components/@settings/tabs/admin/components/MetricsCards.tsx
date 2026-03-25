import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/Card';
import { classNames } from '~/utils/classNames';

interface MetricData {
  title: string;
  value: string | number;
  change?: number;
  changeType?: 'increase' | 'decrease' | 'neutral';
  icon: string;
  iconColor: string;
  description?: string;
}

interface MetricsCardsProps {
  metrics: MetricData[];
}

export function MetricsCards({ metrics }: MetricsCardsProps) {
  const getChangeColor = (changeType: MetricData['changeType'], change: number) => {
    if (changeType === 'increase' && change > 0) return 'text-green-500 dark:text-green-400';
    if (changeType === 'decrease' && change < 0) return 'text-red-500 dark:text-red-400';
    if (changeType === 'neutral') return 'text-exxede-elements-textSecondary';
    return 'text-exxede-elements-textSecondary';
  };

  const getChangeIcon = (changeType: MetricData['changeType'], change: number) => {
    if (changeType === 'increase' && change > 0) return 'i-ph-trend-up';
    if (changeType === 'decrease' && change < 0) return 'i-ph-trend-down';
    return 'i-ph-minus';
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {metrics.map((metric, index) => (
        <Card key={index} className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-exxede-elements-textSecondary">
              {metric.title}
            </CardTitle>
            <div className={classNames('w-4 h-4', metric.icon, metric.iconColor)} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-exxede-elements-textPrimary mb-1">
              {metric.value}
            </div>
            {metric.change !== undefined && (
              <div className="flex items-center text-xs">
                <div 
                  className={classNames(
                    'w-3 h-3 mr-1',
                    getChangeIcon(metric.changeType, metric.change),
                    getChangeColor(metric.changeType, metric.change)
                  )}
                />
                <span className={getChangeColor(metric.changeType, metric.change)}>
                  {Math.abs(metric.change).toFixed(1)}%
                </span>
                <span className="text-exxede-elements-textSecondary ml-1">
                  from last month
                </span>
              </div>
            )}
            {metric.description && (
              <p className="text-xs text-exxede-elements-textSecondary mt-2">
                {metric.description}
              </p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}