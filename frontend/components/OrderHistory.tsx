'use client';

import React, { useState, useEffect } from 'react';
import { ShoppingBag, Calendar, DollarSign, Package, X, Loader } from 'lucide-react';
import { apiFetch } from '../lib/api';

interface OrderHistoryProps {
  customer: any;
  onClose: () => void;
}

const OrderHistory = ({ customer, onClose }: OrderHistoryProps) => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, avgOrderValue: 0, orderCount: 0 });

  useEffect(() => {
    if (!customer?.id) return;

    const fetchOrders = async () => {
      setLoading(true);
      try {
        const data = await apiFetch(`/customers/${customer.id}/orders`);
        setOrders(data);

        const orderCount = data.length;
        const total = data.reduce((sum: number, o: any) => sum + o.amount, 0);
        setStats({
          total,
          avgOrderValue: orderCount > 0 ? total / orderCount : 0,
          orderCount,
        });
      } catch (err) {
        console.error('Failed to fetch orders:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [customer?.id]);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

  const getCategoryColor = (category: string) => {
    const t = (category || '').toLowerCase();
    if (t === 'clothing') return 'badge-success';
    if (t === 'electronics') return 'badge-warning';
    if (t === 'food') return 'badge-neutral';
    if (t === 'home') return 'badge-danger';
    if (t === 'beauty') return 'badge-accent';
    return 'badge-neutral';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/70 backdrop-blur-md transition-all duration-300 animate-fade-in" 
        onClick={onClose} 
      />

      {/* Panel */}
      <div 
        className="relative rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden animate-fade-up"
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-default)',
        }}
      >
        {/* Header */}
        <div 
          className="px-6 py-5 border-b flex items-center justify-between"
          style={{
            background: 'var(--bg-subtle)',
            borderColor: 'var(--border-default)',
          }}
        >
          <div className="flex items-center gap-3">
            <div 
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{
                background: 'var(--text-primary)',
                border: '1px solid var(--border-strong)',
              }}
            >
              <ShoppingBag className="w-5 h-5" style={{ color: 'var(--text-inverted)' }} />
            </div>
            <div>
              <h2 className="font-black text-base" style={{ color: 'var(--text-primary)' }}>
                {customer.name}
              </h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-tertiary)' }}>
                {customer.email} • {customer.phone}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg transition-colors hover:bg-white/5"
          >
            <X className="w-5 h-5" style={{ color: 'var(--text-tertiary)' }} />
          </button>
        </div>

        {/* Stats Bar */}
        {!loading && orders.length > 0 && (
          <div 
            className="px-6 py-4 border-b grid grid-cols-3 gap-4"
            style={{
              background: 'var(--bg-raised)',
              borderColor: 'var(--border-default)',
            }}
          >
            <div className="text-center">
              <div className="text-[10px] font-black uppercase tracking-widest mb-1" style={{ color: 'var(--text-tertiary)' }}>
                Total Spent
              </div>
              <div className="text-base font-black mono" style={{ color: 'var(--text-primary)' }}>
                {formatCurrency(stats.total)}
              </div>
            </div>
            <div className="text-center border-x" style={{ borderColor: 'var(--border-default)' }}>
              <div className="text-[10px] font-black uppercase tracking-widest mb-1" style={{ color: 'var(--text-tertiary)' }}>
                Total Orders
              </div>
              <div className="text-base font-black mono" style={{ color: 'var(--text-primary)' }}>
                {stats.orderCount}
              </div>
            </div>
            <div className="text-center">
              <div className="text-[10px] font-black uppercase tracking-widest mb-1" style={{ color: 'var(--text-tertiary)' }}>
                Avg. Order Value
              </div>
              <div className="text-base font-black mono" style={{ color: 'var(--text-primary)' }}>
                {formatCurrency(stats.avgOrderValue)}
              </div>
            </div>
          </div>
        )}

        {/* Orders List */}
        <div className="overflow-y-auto max-h-[50vh] p-6 space-y-3">
          {loading && (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <span className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" />
              <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>Fetching purchase details...</span>
            </div>
          )}

          {!loading && orders.length === 0 && (
            <div className="text-center py-16">
              <Package className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--text-tertiary)' }} />
              <p className="font-semibold text-sm" style={{ color: 'var(--text-secondary)' }}>No orders found</p>
              <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>This shopper hasn&apos;t placed any orders yet.</p>
            </div>
          )}

          {!loading && orders.length > 0 && (
            <div className="space-y-2.5">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-xl p-4 transition-all duration-200 group"
                  style={{
                    background: 'var(--bg-raised)',
                    border: '1px solid var(--border-default)',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--border-strong)'}
                  onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border-default)'}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5" style={{ color: 'var(--text-tertiary)' }} />
                      <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                        {formatDate(order.created_at)}
                      </span>
                    </div>
                    <div className="text-sm font-black mono" style={{ color: 'var(--text-primary)' }}>
                      {formatCurrency(order.amount)}
                    </div>
                  </div>

                  {order.items && Object.keys(order.items).length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2.5">
                      {Object.entries(order.items).map(([key, val]) => (
                        <span
                          key={key}
                          className={`badge ${
                            key === 'category' ? getCategoryColor(String(val)) : 'badge-neutral'
                          }`}
                        >
                          {key === 'category' ? String(val) : `${key}: ${val}`}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-3 text-[9px] font-mono" style={{ color: 'var(--text-tertiary)' }}>
                    ID: {order.id}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderHistory;
