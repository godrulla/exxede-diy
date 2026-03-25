import { useState, useEffect } from 'react';
import { useStore } from '@nanostores/react';
import { motion, AnimatePresence } from 'framer-motion';
import { classNames } from '~/utils/classNames';
import { subscriptionStore, invoicesStore, type Invoice } from '~/lib/stores/subscription';
import { fetchBillingHistory, downloadInvoicePDF, openBillingPortal } from '~/lib/services/stripe';
import { toast } from 'react-toastify';

export default function BillingHistoryTab() {
  const subscription = useStore(subscriptionStore);
  const invoices = useStore(invoicesStore);
  const [isLoading, setIsLoading] = useState(false);
  const [isDownloading, setIsDownloading] = useState<string | null>(null);

  useEffect(() => {
    loadInvoices();
  }, []);

  const loadInvoices = async () => {
    setIsLoading(true);
    try {
      const fetchedInvoices = await fetchBillingHistory();
      // Update invoices store
      invoicesStore.set(fetchedInvoices);
    } catch (error) {
      toast.error('Failed to load billing history');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadInvoice = async (invoiceId: string) => {
    setIsDownloading(invoiceId);
    try {
      await downloadInvoicePDF(invoiceId);
      toast.success('Invoice downloaded');
    } catch (error) {
      toast.error('Failed to download invoice');
    } finally {
      setIsDownloading(null);
    }
  };

  const handleManageBilling = async () => {
    try {
      await openBillingPortal();
    } catch (error) {
      toast.error('Failed to open billing portal');
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(date));
  };

  const formatAmount = (amount: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(amount / 100);
  };

  const getStatusColor = (status: Invoice['status']) => {
    switch (status) {
      case 'paid':
        return 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30';
      case 'open':
        return 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30';
      case 'draft':
        return 'text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800';
      case 'uncollectible':
      case 'void':
        return 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30';
      default:
        return 'text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800';
    }
  };

  const getStatusIcon = (status: Invoice['status']) => {
    switch (status) {
      case 'paid':
        return 'i-ph:check-circle-fill';
      case 'open':
        return 'i-ph:clock-fill';
      case 'draft':
        return 'i-ph:file-text-fill';
      case 'uncollectible':
      case 'void':
        return 'i-ph:x-circle-fill';
      default:
        return 'i-ph:question-fill';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center gap-3">
          <div className="i-ph:spinner-gap w-6 h-6 animate-spin text-purple-500" />
          <span className="text-gray-600 dark:text-gray-400">Loading billing history...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Billing History</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            View and download your invoices and billing statements
          </p>
        </div>
        
        {subscription.planType !== 'free' && (
          <button
            onClick={handleManageBilling}
            className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors font-medium flex items-center gap-2"
          >
            <div className="i-ph:gear w-4 h-4" />
            Manage Billing
          </button>
        )}
      </div>

      {/* Current Subscription Info */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-xl p-6 border border-purple-200 dark:border-purple-800/50">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white capitalize">
              {subscription.planType} Plan
            </h3>
            <div className="flex items-center gap-4 mt-2 text-sm text-gray-600 dark:text-gray-400">
              <div className="flex items-center gap-1">
                <div className="i-ph:calendar w-4 h-4" />
                <span>
                  {subscription.planType === 'free' 
                    ? 'No billing cycle'
                    : `${subscription.billingInterval === 'yearly' ? 'Annual' : 'Monthly'} billing`
                  }
                </span>
              </div>
              {subscription.planType !== 'free' && (
                <div className="flex items-center gap-1">
                  <div className="i-ph:clock w-4 h-4" />
                  <span>Next billing: {formatDate(subscription.currentPeriodEnd)}</span>
                </div>
              )}
            </div>
          </div>
          
          {subscription.status === 'trialing' && (
            <div className="px-3 py-1 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-full text-sm font-medium">
              Trial until {formatDate(subscription.trialEnd!)}
            </div>
          )}
        </div>
      </div>

      {/* Invoices Table */}
      {invoices.length === 0 ? (
        <div className="text-center py-12">
          <div className="i-ph:receipt w-12 h-12 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No invoices yet</h3>
          <p className="text-gray-600 dark:text-gray-400">
            {subscription.planType === 'free'
              ? 'Upgrade to a paid plan to see your billing history here.'
              : 'Your invoices will appear here after your first billing cycle.'
            }
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-900/50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Invoice
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                <AnimatePresence>
                  {invoices.map((invoice, index) => (
                    <motion.tr
                      key={invoice.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.2, delay: index * 0.05 }}
                      className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {invoice.description}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {formatDate(invoice.periodStart)} - {formatDate(invoice.periodEnd)}
                          </div>
                        </div>
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                        {invoice.paidAt ? formatDate(invoice.paidAt) : formatDate(invoice.dueDate)}
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className={classNames(
                          'inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium',
                          getStatusColor(invoice.status)
                        )}>
                          <div className={classNames(getStatusIcon(invoice.status), 'w-3 h-3')} />
                          {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                        </div>
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                        {formatAmount(invoice.amount, invoice.currency)}
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center gap-2 justify-end">
                          {invoice.invoiceUrl && (
                            <a
                              href={invoice.invoiceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 transition-colors"
                            >
                              <div className="i-ph:eye w-4 h-4" />
                              <span className="sr-only">View invoice</span>
                            </a>
                          )}
                          
                          <button
                            onClick={() => handleDownloadInvoice(invoice.id)}
                            disabled={isDownloading === invoice.id}
                            className={classNames(
                              'text-gray-600 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors',
                              'disabled:opacity-50 disabled:cursor-not-allowed'
                            )}
                          >
                            {isDownloading === invoice.id ? (
                              <div className="i-ph:spinner-gap w-4 h-4 animate-spin" />
                            ) : (
                              <div className="i-ph:download w-4 h-4" />
                            )}
                            <span className="sr-only">Download invoice</span>
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Help Section */}
      <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-800/50">
        <div className="flex items-start gap-4">
          <div className="i-ph:info w-6 h-6 text-blue-500 mt-0.5" />
          <div>
            <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">Need help with billing?</h3>
            <p className="text-blue-800 dark:text-blue-200 text-sm mb-3">
              If you have questions about your invoice or need to update your billing information, 
              you can manage everything through the billing portal.
            </p>
            <div className="space-y-2 text-sm text-blue-700 dark:text-blue-300">
              <div className="flex items-center gap-2">
                <div className="i-ph:check w-4 h-4" />
                <span>Update payment methods</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="i-ph:check w-4 h-4" />
                <span>Change billing address</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="i-ph:check w-4 h-4" />
                <span>Download tax documents</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="i-ph:check w-4 h-4" />
                <span>Cancel or pause subscription</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}