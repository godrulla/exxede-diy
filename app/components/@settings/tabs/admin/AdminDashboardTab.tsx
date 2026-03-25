import { useState, useEffect } from 'react';
import { MetricsCards } from './components/MetricsCards';
import { RevenueChart } from './components/RevenueChart';
import { SubscriptionChart } from './components/SubscriptionChart';
import { UserAnalytics } from './components/UserAnalytics';
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/Card';
import { useStore } from '@nanostores/react';
import { authStore } from '~/lib/stores/auth';

interface AdminDashboardData {
  metrics: Array<{
    title: string;
    value: string | number;
    change?: number;
    changeType?: 'increase' | 'decrease' | 'neutral';
    icon: string;
    iconColor: string;
    description?: string;
  }>;
  revenue: Array<{
    month: string;
    mrr: number;
    newRevenue: number;
    churnRevenue: number;
  }>;
  subscriptions: Array<{
    plan: string;
    count: number;
    revenue: number;
    percentage: number;
  }>;
  userGrowth: Array<{
    month: string;
    newUsers: number;
    churned: number;
    totalActive: number;
  }>;
  userEngagement: Array<{
    category: string;
    value: number;
    color: string;
  }>;
}

export function AdminDashboardTab() {
  const auth = useStore(authStore);
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Check if user is admin
  if (!auth.isAuthenticated || auth.user?.role !== 'admin') {
    return (
      <div className="text-center py-8">
        <div className="i-ph-lock w-12 h-12 mx-auto mb-4 text-exxede-elements-textTertiary opacity-50" />
        <h3 className="text-lg font-medium text-exxede-elements-textPrimary mb-2">Access Denied</h3>
        <p className="text-exxede-elements-textSecondary">
          Administrator privileges are required to access this dashboard.
        </p>
      </div>
    );
  }

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        setLoading(true);
        
        // Mock data for demonstration - replace with actual API calls
        const mockData: AdminDashboardData = {
          metrics: [
            {
              title: 'Total Revenue',
              value: '$45,231',
              change: 12.5,
              changeType: 'increase',
              icon: 'i-ph-currency-dollar',
              iconColor: 'text-green-500',
              description: 'Monthly recurring revenue',
            },
            {
              title: 'Active Subscribers',
              value: '2,847',
              change: 8.2,
              changeType: 'increase',
              icon: 'i-ph-users',
              iconColor: 'text-blue-500',
              description: 'Total active subscriptions',
            },
            {
              title: 'Churn Rate',
              value: '3.2%',
              change: -0.8,
              changeType: 'decrease',
              icon: 'i-ph-trend-down',
              iconColor: 'text-red-500',
              description: 'Monthly subscription cancellations',
            },
            {
              title: 'Avg. Revenue Per User',
              value: '$15.89',
              change: 5.4,
              changeType: 'increase',
              icon: 'i-ph-chart-bar',
              iconColor: 'text-purple-500',
              description: 'Average monthly revenue per subscriber',
            },
          ],
          revenue: [
            { month: 'Jan', mrr: 32000, newRevenue: 8500, churnRevenue: 1200 },
            { month: 'Feb', mrr: 35200, newRevenue: 9100, churnRevenue: 900 },
            { month: 'Mar', mrr: 38500, newRevenue: 10200, churnRevenue: 1100 },
            { month: 'Apr', mrr: 41800, newRevenue: 11500, churnRevenue: 1300 },
            { month: 'May', mrr: 44200, newRevenue: 9800, churnRevenue: 1000 },
            { month: 'Jun', mrr: 45231, newRevenue: 10100, churnRevenue: 869 },
          ],
          subscriptions: [
            { plan: 'Free', count: 15420, revenue: 0, percentage: 68.5 },
            { plan: 'Pro', count: 6120, revenue: 122400, percentage: 27.2 },
            { plan: 'Enterprise', count: 967, revenue: 96700, percentage: 4.3 },
          ],
          userGrowth: [
            { month: 'Jan', newUsers: 1250, churned: 180, totalActive: 18500 },
            { month: 'Feb', newUsers: 1420, churned: 160, totalActive: 19760 },
            { month: 'Mar', newUsers: 1680, churned: 200, totalActive: 21240 },
            { month: 'Apr', newUsers: 1850, churned: 220, totalActive: 22870 },
            { month: 'May', newUsers: 1620, churned: 190, totalActive: 24300 },
            { month: 'Jun', newUsers: 1740, churned: 170, totalActive: 25870 },
          ],
          userEngagement: [
            { category: 'Daily Active Users', value: 8420, color: 'rgba(99, 102, 241, 0.8)' },
            { category: 'Projects Created', value: 3250, color: 'rgba(34, 197, 94, 0.8)' },
            { category: 'AI Interactions', value: 12580, color: 'rgba(245, 158, 11, 0.8)' },
            { category: 'File Uploads', value: 5670, color: 'rgba(239, 68, 68, 0.8)' },
            { category: 'Deployments', value: 2180, color: 'rgba(168, 85, 247, 0.8)' },
          ],
        };

        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setData(mockData);
        setError(null);
      } catch (err) {
        setError('Failed to load admin dashboard data');
        console.error('Admin dashboard error:', err);
      } finally {
        setLoading(false);
      }
    };

    // Check if user has admin access
    if (auth.isAuthenticated && auth.user) {
      fetchAdminData();
    } else {
      setError('Admin access required');
      setLoading(false);
    }
  }, [auth]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="i-ph-spinner animate-spin w-8 h-8 mx-auto mb-4 text-exxede-elements-textSecondary" />
          <p className="text-exxede-elements-textSecondary">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="max-w-md mx-auto mt-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-red-500">
            <div className="i-ph-warning w-5 h-5" />
            Access Denied
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-exxede-elements-textSecondary mb-4">
            {error}. This section is only available to administrators.
          </p>
          <div className="text-center">
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-exxede-elements-button-primary-background text-exxede-elements-button-primary-text rounded-lg hover:opacity-90 transition-opacity"
            >
              Retry
            </button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-8">
        <div className="i-ph-database w-12 h-12 mx-auto mb-4 text-exxede-elements-textTertiary opacity-50" />
        <h3 className="text-lg font-medium text-exxede-elements-textPrimary mb-2">No Data Available</h3>
        <p className="text-exxede-elements-textSecondary">
          Unable to load admin dashboard data.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-exxede-elements-textPrimary">Admin Dashboard</h2>
          <p className="text-exxede-elements-textSecondary mt-1">
            Comprehensive analytics and insights for subscription management
          </p>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 text-sm font-medium text-exxede-elements-textSecondary hover:text-exxede-elements-textPrimary hover:bg-exxede-elements-bg-depth-2 rounded-lg transition-colors">
            <div className="i-ph-download-simple w-4 h-4 mr-2 inline-block" />
            Export
          </button>
          <button className="px-4 py-2 text-sm font-medium text-exxede-elements-textSecondary hover:text-exxede-elements-textPrimary hover:bg-exxede-elements-bg-depth-2 rounded-lg transition-colors">
            <div className="i-ph-arrow-clockwise w-4 h-4 mr-2 inline-block" />
            Refresh
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <MetricsCards metrics={data.metrics} />

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RevenueChart data={data.revenue} />
        <SubscriptionChart data={data.subscriptions} type="doughnut" />
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <UserAnalytics 
          growthData={data.userGrowth} 
          engagementData={data.userEngagement}
        />
        <SubscriptionChart 
          data={data.subscriptions} 
          type="doughnut" 
          showRevenue={true}
        />
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Top Performing Plans</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.subscriptions.map((plan, index) => (
                <div key={plan.plan} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${
                      index === 0 ? 'bg-gray-400' : 
                      index === 1 ? 'bg-indigo-500' : 'bg-amber-500'
                    }`} />
                    <span className="text-sm font-medium">{plan.plan}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold">${plan.revenue.toLocaleString()}</div>
                    <div className="text-xs text-exxede-elements-textSecondary">
                      {plan.count.toLocaleString()} users
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Growth Metrics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-exxede-elements-textSecondary">Monthly Growth Rate</span>
                <span className="text-sm font-semibold text-green-500">+12.5%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-exxede-elements-textSecondary">Customer Lifetime Value</span>
                <span className="text-sm font-semibold">$487</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-exxede-elements-textSecondary">Avg. Time to Upgrade</span>
                <span className="text-sm font-semibold">14 days</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">System Health</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-exxede-elements-textSecondary">Payment Success Rate</span>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-500" />
                  <span className="text-sm font-semibold">99.2%</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-exxede-elements-textSecondary">API Uptime</span>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-500" />
                  <span className="text-sm font-semibold">99.9%</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-exxede-elements-textSecondary">Support Ticket Avg. Response</span>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-yellow-500" />
                  <span className="text-sm font-semibold">2.3h</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}