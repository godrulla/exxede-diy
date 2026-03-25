import { useState, useEffect } from 'react';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/Card';
import { classNames } from '~/utils/classNames';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend);

interface UserGrowthData {
  month: string;
  newUsers: number;
  churned: number;
  totalActive: number;
}

interface UserEngagementData {
  category: string;
  value: number;
  color: string;
}

interface UserAnalyticsProps {
  growthData: UserGrowthData[];
  engagementData: UserEngagementData[];
  className?: string;
}

export function UserAnalytics({ growthData, engagementData, className }: UserAnalyticsProps) {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [activeChart, setActiveChart] = useState<'growth' | 'engagement'>('growth');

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
    grid: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
    text: getThemeColor('--exxede-elements-textPrimary'),
    border: getThemeColor('--exxede-elements-borderColor'),
  };

  const growthChartData = {
    labels: growthData.map(item => item.month),
    datasets: [
      {
        label: 'New Users',
        data: growthData.map(item => item.newUsers),
        borderColor: isDarkMode ? 'rgb(34, 197, 94)' : 'rgb(22, 163, 74)',
        backgroundColor: isDarkMode ? 'rgba(34, 197, 94, 0.1)' : 'rgba(22, 163, 74, 0.1)',
        tension: 0.4,
        fill: true,
        pointBackgroundColor: isDarkMode ? 'rgb(34, 197, 94)' : 'rgb(22, 163, 74)',
      },
      {
        label: 'Churned Users',
        data: growthData.map(item => item.churned),
        borderColor: isDarkMode ? 'rgb(239, 68, 68)' : 'rgb(220, 38, 38)',
        backgroundColor: isDarkMode ? 'rgba(239, 68, 68, 0.1)' : 'rgba(220, 38, 38, 0.1)',
        tension: 0.4,
        fill: true,
        pointBackgroundColor: isDarkMode ? 'rgb(239, 68, 68)' : 'rgb(220, 38, 38)',
      },
      {
        label: 'Total Active',
        data: growthData.map(item => item.totalActive),
        borderColor: isDarkMode ? 'rgb(99, 102, 241)' : 'rgb(79, 70, 229)',
        backgroundColor: 'transparent',
        tension: 0.4,
        fill: false,
        pointBackgroundColor: isDarkMode ? 'rgb(99, 102, 241)' : 'rgb(79, 70, 229)',
        borderWidth: 3,
        yAxisID: 'y1',
      },
    ],
  };

  const engagementChartData = {
    labels: engagementData.map(item => item.category),
    datasets: [
      {
        label: 'User Engagement',
        data: engagementData.map(item => item.value),
        backgroundColor: engagementData.map(item => 
          isDarkMode ? item.color.replace('0.8', '0.7') : item.color
        ),
        borderColor: engagementData.map(item => 
          item.color.replace('0.8', '1').replace('0.7', '1')
        ),
        borderWidth: 2,
        borderRadius: 6,
        borderSkipped: false,
      },
    ],
  };

  const baseOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: chartColors.text,
          font: {
            weight: 'bold' as const,
            size: 12,
          },
          padding: 16,
          usePointStyle: true,
        },
      },
      tooltip: {
        backgroundColor: isDarkMode ? 'rgba(23, 23, 23, 0.9)' : 'rgba(255, 255, 255, 0.9)',
        titleColor: chartColors.text,
        bodyColor: chartColors.text,
        borderColor: chartColors.border,
        borderWidth: 1,
        cornerRadius: 8,
      },
    },
    scales: {
      x: {
        grid: {
          color: chartColors.grid,
          drawBorder: false,
        },
        border: {
          display: false,
        },
        ticks: {
          color: chartColors.text,
          font: {
            weight: 500,
          },
        },
      },
      y: {
        type: 'linear' as const,
        display: true,
        position: 'left' as const,
        grid: {
          color: chartColors.grid,
          drawBorder: false,
        },
        border: {
          display: false,
        },
        ticks: {
          color: chartColors.text,
          font: {
            weight: 500,
          },
        },
      },
    },
  };

  const growthOptions = {
    ...baseOptions,
    scales: {
      ...baseOptions.scales,
      y1: {
        type: 'linear' as const,
        display: true,
        position: 'right' as const,
        grid: {
          drawOnChartArea: false,
        },
        ticks: {
          color: chartColors.text,
          font: {
            weight: 500,
          },
        },
      },
    },
  };

  return (
    <Card className={classNames('h-full', className)}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <div className="i-ph-users w-5 h-5 text-blue-500" />
            User Analytics
          </CardTitle>
          <div className="flex gap-2">
            <button
              onClick={() => setActiveChart('growth')}
              className={classNames(
                'px-3 py-2 text-sm font-medium rounded-lg transition-colors',
                activeChart === 'growth'
                  ? 'bg-exxede-elements-button-primary-background text-exxede-elements-button-primary-text'
                  : 'text-exxede-elements-textSecondary hover:text-exxede-elements-textPrimary hover:bg-exxede-elements-bg-depth-2'
              )}
            >
              Growth
            </button>
            <button
              onClick={() => setActiveChart('engagement')}
              className={classNames(
                'px-3 py-2 text-sm font-medium rounded-lg transition-colors',
                activeChart === 'engagement'
                  ? 'bg-exxede-elements-button-primary-background text-exxede-elements-button-primary-text'
                  : 'text-exxede-elements-textSecondary hover:text-exxede-elements-textPrimary hover:bg-exxede-elements-bg-depth-2'
              )}
            >
              Engagement
            </button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          {activeChart === 'growth' ? (
            <Line data={growthChartData} options={growthOptions} />
          ) : (
            <Bar data={engagementChartData} options={baseOptions} />
          )}
        </div>
        
        {activeChart === 'growth' && (
          <div className="mt-6 grid grid-cols-3 gap-4">
            <div className="text-center p-3 bg-exxede-elements-bg-depth-2 rounded-lg">
              <div className="text-lg font-semibold text-green-500">
                +{growthData[growthData.length - 1]?.newUsers || 0}
              </div>
              <div className="text-sm text-exxede-elements-textSecondary">
                New Users (Last Month)
              </div>
            </div>
            <div className="text-center p-3 bg-exxede-elements-bg-depth-2 rounded-lg">
              <div className="text-lg font-semibold text-red-500">
                -{growthData[growthData.length - 1]?.churned || 0}
              </div>
              <div className="text-sm text-exxede-elements-textSecondary">
                Churned Users
              </div>
            </div>
            <div className="text-center p-3 bg-exxede-elements-bg-depth-2 rounded-lg">
              <div className="text-lg font-semibold text-exxede-elements-textPrimary">
                {growthData[growthData.length - 1]?.totalActive || 0}
              </div>
              <div className="text-sm text-exxede-elements-textSecondary">
                Total Active
              </div>
            </div>
          </div>
        )}
        
        {activeChart === 'engagement' && (
          <div className="mt-6 space-y-2">
            {engagementData.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-4 h-4 rounded-full" 
                    style={{ backgroundColor: item.color.replace('0.8', '1').replace('0.7', '1') }}
                  />
                  <span className="text-sm font-medium text-exxede-elements-textPrimary">
                    {item.category}
                  </span>
                </div>
                <span className="text-sm font-semibold text-exxede-elements-textPrimary">
                  {item.value.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}