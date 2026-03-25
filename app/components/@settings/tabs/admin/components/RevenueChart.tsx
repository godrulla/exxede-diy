import { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/Card';
import { classNames } from '~/utils/classNames';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

interface RevenueData {
  month: string;
  mrr: number;
  newRevenue: number;
  churnRevenue: number;
}

interface RevenueChartProps {
  data: RevenueData[];
  className?: string;
}

export function RevenueChart({ data, className }: RevenueChartProps) {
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
    grid: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
    text: getThemeColor('--exxede-elements-textPrimary'),
    border: getThemeColor('--exxede-elements-borderColor'),
  };

  const chartData = {
    labels: data.map(item => item.month),
    datasets: [
      {
        label: 'Monthly Recurring Revenue',
        data: data.map(item => item.mrr),
        borderColor: isDarkMode ? 'rgb(99, 102, 241)' : 'rgb(79, 70, 229)',
        backgroundColor: isDarkMode ? 'rgba(99, 102, 241, 0.1)' : 'rgba(79, 70, 229, 0.1)',
        tension: 0.4,
        fill: true,
        pointBackgroundColor: isDarkMode ? 'rgb(99, 102, 241)' : 'rgb(79, 70, 229)',
        pointBorderColor: isDarkMode ? 'rgb(99, 102, 241)' : 'rgb(79, 70, 229)',
        pointHoverBackgroundColor: isDarkMode ? 'rgb(129, 140, 248)' : 'rgb(99, 102, 241)',
      },
      {
        label: 'New Revenue',
        data: data.map(item => item.newRevenue),
        borderColor: isDarkMode ? 'rgb(34, 197, 94)' : 'rgb(22, 163, 74)',
        backgroundColor: isDarkMode ? 'rgba(34, 197, 94, 0.1)' : 'rgba(22, 163, 74, 0.1)',
        tension: 0.4,
        fill: false,
        pointBackgroundColor: isDarkMode ? 'rgb(34, 197, 94)' : 'rgb(22, 163, 74)',
        pointBorderColor: isDarkMode ? 'rgb(34, 197, 94)' : 'rgb(22, 163, 74)',
      },
      {
        label: 'Churned Revenue',
        data: data.map(item => item.churnRevenue),
        borderColor: isDarkMode ? 'rgb(239, 68, 68)' : 'rgb(220, 38, 38)',
        backgroundColor: isDarkMode ? 'rgba(239, 68, 68, 0.1)' : 'rgba(220, 38, 38, 0.1)',
        tension: 0.4,
        fill: false,
        pointBackgroundColor: isDarkMode ? 'rgb(239, 68, 68)' : 'rgb(220, 38, 38)',
        pointBorderColor: isDarkMode ? 'rgb(239, 68, 68)' : 'rgb(220, 38, 38)',
      },
    ],
  };

  const options = {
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
          padding: 20,
          usePointStyle: true,
        },
      },
      title: {
        display: false,
      },
      tooltip: {
        backgroundColor: isDarkMode ? 'rgba(23, 23, 23, 0.9)' : 'rgba(255, 255, 255, 0.9)',
        titleColor: chartColors.text,
        bodyColor: chartColors.text,
        borderColor: chartColors.border,
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          label: function(context: any) {
            const label = context.dataset.label || '';
            const value = context.parsed.y;
            return `${label}: $${value.toLocaleString()}`;
          },
        },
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
          callback: function(value: any) {
            return '$' + value.toLocaleString();
          },
        },
      },
    },
    interaction: {
      intersect: false,
      mode: 'index' as const,
    },
  };

  return (
    <Card className={classNames('h-full', className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <div className="i-ph-chart-line w-5 h-5 text-indigo-500" />
          Revenue Analytics
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          <Line data={chartData} options={options} />
        </div>
      </CardContent>
    </Card>
  );
}