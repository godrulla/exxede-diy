// Stripe Integration Service
// This is a client-side wrapper for Stripe operations

import { 
  updateSubscription, 
  addInvoice, 
  type Subscription, 
  type Invoice, 
  type PlanType, 
  type BillingInterval 
} from '~/lib/stores/subscription';
import { toast } from 'react-toastify';

// Stripe configuration
const STRIPE_CONFIG = {
  publishableKey: typeof window !== 'undefined' 
    ? process.env.STRIPE_PUBLISHABLE_KEY || 'pk_test_...' // Replace with your Stripe publishable key
    : '',
  apiVersion: '2023-10-16' as const,
};

// Price IDs for different plans (these would come from your Stripe dashboard)
const STRIPE_PRICE_IDS = {
  pro: {
    monthly: 'price_pro_monthly_...',  // Replace with actual Stripe price ID
    yearly: 'price_pro_yearly_...',    // Replace with actual Stripe price ID
  },
  enterprise: {
    monthly: 'price_enterprise_monthly_...',  // Replace with actual Stripe price ID
    yearly: 'price_enterprise_yearly_...',    // Replace with actual Stripe price ID
  },
};

// Mock Stripe client for development
class MockStripe {
  async redirectToCheckout(options: any) {
    console.log('Mock Stripe checkout:', options);
    // Simulate successful checkout
    await new Promise(resolve => setTimeout(resolve, 2000));
    return { error: null };
  }

  async createPaymentMethod(options: any) {
    console.log('Mock payment method creation:', options);
    return {
      paymentMethod: {
        id: `pm_mock_${Date.now()}`,
        type: 'card',
        card: { last4: '4242' }
      }
    };
  }

  async confirmPayment(options: any) {
    console.log('Mock payment confirmation:', options);
    return { error: null, paymentIntent: { id: `pi_mock_${Date.now()}`, status: 'succeeded' } };
  }
}

// Stripe service class
export class StripeService {
  private stripe: any = null;
  private isInitialized = false;

  async initialize() {
    if (this.isInitialized) return;

    try {
      if (typeof window !== 'undefined') {
        // In development, use mock Stripe
        if (process.env.NODE_ENV === 'development' || !STRIPE_CONFIG.publishableKey.startsWith('pk_live_')) {
          this.stripe = new MockStripe();
          console.log('Using mock Stripe for development');
        } else {
          // Load Stripe.js in production
          try {
            const { loadStripe } = await import('@stripe/stripe-js');
            this.stripe = await loadStripe(STRIPE_CONFIG.publishableKey);
          } catch (error) {
            console.warn('Stripe.js not available, falling back to mock implementation');
            this.stripe = new MockStripe();
          }
        }
        
        this.isInitialized = true;
      }
    } catch (error) {
      console.error('Failed to initialize Stripe:', error);
      // Fall back to mock for development
      this.stripe = new MockStripe();
      this.isInitialized = true;
    }
  }

  async createCheckoutSession(plan: PlanType, interval: BillingInterval) {
    await this.initialize();

    if (plan === 'free') {
      throw new Error('Cannot create checkout session for free plan');
    }

    const priceId = STRIPE_PRICE_IDS[plan as keyof typeof STRIPE_PRICE_IDS]?.[interval];
    if (!priceId) {
      throw new Error(`Price ID not found for ${plan} ${interval}`);
    }

    try {
      // Create checkout session via your backend API
      const response = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          priceId,
          plan,
          interval,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create checkout session');
      }

      const { sessionId } = await response.json();

      // Redirect to Stripe checkout
      const result = await this.stripe.redirectToCheckout({
        sessionId,
      });

      if (result.error) {
        throw new Error(result.error.message);
      }

      return result;
    } catch (error) {
      console.error('Checkout error:', error);
      
      // Mock successful upgrade for development
      if (process.env.NODE_ENV === 'development') {
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Simulate successful subscription creation
        const mockSubscription: Partial<Subscription> = {
          planType: plan,
          status: plan === 'pro' ? 'trialing' : 'active',
          billingInterval: interval,
          stripeCustomerId: `cus_mock_${Date.now()}`,
          stripeSubscriptionId: `sub_mock_${Date.now()}`,
          stripePriceId: priceId,
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + (interval === 'yearly' ? 365 : 30) * 24 * 60 * 60 * 1000),
          trialStart: plan === 'pro' ? new Date() : undefined,
          trialEnd: plan === 'pro' ? new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) : undefined,
        };

        updateSubscription(mockSubscription);
        toast.success(`Successfully upgraded to ${plan} plan!`);
        
        return { error: null };
      }
      
      throw error;
    }
  }

  async createPortalSession() {
    try {
      const response = await fetch('/api/stripe/create-portal-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to create portal session');
      }

      const { url } = await response.json();
      window.location.href = url;
      
    } catch (error) {
      console.error('Portal error:', error);
      
      // Mock for development
      if (process.env.NODE_ENV === 'development') {
        toast.info('Billing portal would open here in production');
        return;
      }
      
      throw error;
    }
  }

  async cancelSubscription(subscriptionId: string) {
    try {
      const response = await fetch('/api/stripe/cancel-subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ subscriptionId }),
      });

      if (!response.ok) {
        throw new Error('Failed to cancel subscription');
      }

      const { subscription } = await response.json();
      
      updateSubscription({
        status: 'canceled',
        canceledAt: new Date(),
      });

      toast.success('Subscription canceled successfully');
      return subscription;
      
    } catch (error) {
      console.error('Cancellation error:', error);
      
      // Mock for development
      if (process.env.NODE_ENV === 'development') {
        updateSubscription({
          status: 'canceled',
          canceledAt: new Date(),
        });
        toast.success('Subscription canceled (mock)');
        return;
      }
      
      throw error;
    }
  }

  async updatePaymentMethod(paymentMethodId: string) {
    try {
      const response = await fetch('/api/stripe/update-payment-method', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ paymentMethodId }),
      });

      if (!response.ok) {
        throw new Error('Failed to update payment method');
      }

      toast.success('Payment method updated successfully');
      
    } catch (error) {
      console.error('Payment method update error:', error);
      
      // Mock for development
      if (process.env.NODE_ENV === 'development') {
        toast.success('Payment method updated (mock)');
        return;
      }
      
      throw error;
    }
  }

  async fetchInvoices() {
    try {
      const response = await fetch('/api/stripe/invoices');
      
      if (!response.ok) {
        throw new Error('Failed to fetch invoices');
      }

      const { invoices } = await response.json();
      return invoices;
      
    } catch (error) {
      console.error('Invoice fetch error:', error);
      
      // Mock invoices for development
      if (process.env.NODE_ENV === 'development') {
        const mockInvoices: Invoice[] = [
          {
            id: '1',
            subscriptionId: 'sub_mock_123',
            stripeInvoiceId: 'in_mock_123',
            amount: 2000, // $20.00
            currency: 'USD',
            status: 'paid',
            periodStart: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
            periodEnd: new Date(),
            paidAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
            dueDate: new Date(),
            description: 'Pro Plan - Monthly',
            lineItems: [
              {
                description: 'Pro Plan Subscription',
                amount: 2000,
                quantity: 1,
              },
            ],
          },
          {
            id: '2',
            subscriptionId: 'sub_mock_123',
            stripeInvoiceId: 'in_mock_124',
            amount: 2000,
            currency: 'USD',
            status: 'paid',
            periodStart: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
            periodEnd: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
            paidAt: new Date(Date.now() - 55 * 24 * 60 * 60 * 1000),
            dueDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
            description: 'Pro Plan - Monthly',
            lineItems: [
              {
                description: 'Pro Plan Subscription',
                amount: 2000,
                quantity: 1,
              },
            ],
          },
        ];
        
        return mockInvoices;
      }
      
      throw error;
    }
  }

  async downloadInvoice(invoiceId: string) {
    try {
      const response = await fetch(`/api/stripe/invoices/${invoiceId}/pdf`);
      
      if (!response.ok) {
        throw new Error('Failed to download invoice');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice-${invoiceId}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
    } catch (error) {
      console.error('Invoice download error:', error);
      
      // Mock for development
      if (process.env.NODE_ENV === 'development') {
        toast.info('Invoice download would start here in production');
        return;
      }
      
      throw error;
    }
  }
}

// Create singleton instance
export const stripeService = new StripeService();

// Convenience functions
export const upgradeToProPlan = (interval: BillingInterval = 'monthly') => {
  return stripeService.createCheckoutSession('pro', interval);
};

export const upgradeToEnterprisePlan = (interval: BillingInterval = 'monthly') => {
  return stripeService.createCheckoutSession('enterprise', interval);
};

export const openBillingPortal = () => {
  return stripeService.createPortalSession();
};

export const cancelCurrentSubscription = (subscriptionId: string) => {
  return stripeService.cancelSubscription(subscriptionId);
};

export const fetchBillingHistory = () => {
  return stripeService.fetchInvoices();
};

export const downloadInvoicePDF = (invoiceId: string) => {
  return stripeService.downloadInvoice(invoiceId);
};