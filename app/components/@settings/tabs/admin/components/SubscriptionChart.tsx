import { useState, useEffect } from 'react';
import { Pie, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/Card';
import { classNames } from '~/utils/classNames';

ChartJS.register(ArcElement, Tooltip, Legend);

interface SubscriptionData {
  plan: string;
  count: number;
  revenue: number;
  percentage: number;
}

interface SubscriptionChartProps {
  data: SubscriptionData[];
  type?: 'pie' | 'doughnut';
  showRevenue?: boolean;
  className?: string;
}

export function SubscriptionChart({ 
  data, 
  type = 'doughnut', 
  showRevenue = false, 
  className 
}: SubscriptionChartProps) {
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    const isDark = document.documentElement.classList.contains('dark');
    setIsDarkMode(isDark);

    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'class') {
          setIsDarkMode(document.documentElement.classList.contains('dark'));
        }
      });
    });

    observer.observe(document.documentElement, { attributes: true });
    return () => observer.disconnect();
  }, []);

  const getThemeColor = (varName: string): string => {
    if (typeof document !== 'undefined') {
      return getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
    }
    return isDarkMode ? '#FFFFFF' : '#000000';
  };

  const chartColors = {
    text: getThemeColor('--exxede-elements-textPrimary'),
    border: getThemeColor('--exxede-elements-borderColor'),
  };

  const getPlanColor = (plan: string, alpha: number = 1) => {
    const colors = {
      Free: isDarkMode ? `rgba(156, 163, 175, ${alpha})` : `rgba(107, 114, 128, ${alpha})`,
      Pro: isDarkMode ? `rgba(99, 102, 241, ${alpha})` : `rgba(79, 70, 229, ${alpha})`,
      Enterprise: isDarkMode ? `rgba(245, 158, 11, ${alpha})` : `rgba(217, 119, 6, ${alpha})`,
    };
    return colors[plan as keyof typeof colors] || colors.Free;
  };

  const chartData = {
    labels: data.map(item => item.plan),
    datasets: [
      {
        label: showRevenue ? 'Revenue' : 'Subscribers',
        data: data.map(item => showRevenue ? item.revenue : item.count),
        backgroundColor: data.map(item => getPlanColor(item.plan, 0.8)),
        borderColor: data.map(item => getPlanColor(item.plan, 1)),
        borderWidth: 2,
        hoverBackgroundColor: data.map(item => getPlanColor(item.plan, 0.9)),
        hoverBorderColor: data.map(item => getPlanColor(item.plan, 1)),
        hoverBorderWidth: 3,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          color: chartColors.text,
          font: {
            weight: 'bold' as const,
            size: 12,
          },
          padding: 20,
          usePointStyle: true,
          generateLabels: (chart: any) => {
            const original = ChartJS.defaults.plugins.legend.labels.generateLabels;
            const labels = original.call(this, chart);
            
            labels.forEach((label: any, index: number) => {
              const dataItem = data[index];
              if (dataItem) {
                label.text = `${dataItem.plan} (${dataItem.percentage.toFixed(1)}%)`;
              }
            });
            
            return labels;
          },
        },
      },
      tooltip: {
        backgroundColor: isDarkMode ? 'rgba(23, 23, 23, 0.9)' : 'rgba(255, 255, 255, 0.9)',
        titleColor: chartColors.text,
        bodyColor: chartColors.text,
        borderColor: chartColors.border,
        borderWidth: 1,
        cornerRadius: 8,
        callbacks: {
          label: function(context: any) {
            const dataItem = data[context.dataIndex];
            const value = context.parsed;
            
            if (showRevenue) {
              return `Revenue: $${value.toLocaleString()}`;
            } else {
              return `Subscribers: ${value.toLocaleString()}`;
            }
          },
          afterLabel: function(context: any) {
            const dataItem = data[context.dataIndex];
            if (dataItem) {
              const lines = [`${dataItem.percentage.toFixed(1)}% of total`];
              if (!showRevenue) {
                lines.push(`Revenue: $${dataItem.revenue.toLocaleString()}`);
              }
              return lines;
            }
            return '';
          },
        },
      },
    },
    cutout: type === 'doughnut' ? '60%' : 0,
    animation: {
      animateRotate: true,
      animateScale: true,
    },
  };

  const ChartComponent = type === 'doughnut' ? Doughnut : Pie;

  const totalValue = showRevenue 
    ? data.reduce((sum, item) => sum + item.revenue, 0)
    : data.reduce((sum, item) => sum + item.count, 0);

  return (
    <Card className={classNames('h-full', className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <div className="i-ph-chart-pie w-5 h-5 text-amber-500" />
          {showRevenue ? 'Revenue Distribution' : 'Subscription Distribution'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-80 relative">
          <ChartComponent data={chartData} options={options} />
          {type === 'doughnut' && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-center">
                <div className="text-2xl font-bold text-exxede-elements-textPrimary">
                  {showRevenue ? `$${totalValue.toLocaleString()}` : totalValue.toLocaleString()}
                </div>
                <div className="text-sm text-exxede-elements-textSecondary">
                  {showRevenue ? 'Total Revenue' : 'Total Users'}
                </div>
              </div>
            </div>
          )}
        </div>
        
        <div className="mt-6 space-y-3">
          {data.map((item, index) => (
            <div key={item.plan} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div 
                  className="w-4 h-4 rounded-full" 
                  style={{ backgroundColor: getPlanColor(item.plan, 0.8) }}
                />
                <span className="font-medium text-exxede-elements-textPrimary">
                  {item.plan}
                </span>
              </div>
              <div className="text-right">
                <div className="font-semibold text-exxede-elements-textPrimary">
                  {showRevenue ? `$${item.revenue.toLocaleString()}` : `${item.count.toLocaleString()}`}
                </div>
                <div className="text-sm text-exxede-elements-textSecondary">
                  {item.percentage.toFixed(1)}%
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}