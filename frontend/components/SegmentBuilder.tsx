'use client';

import React, { useState, useEffect } from 'react';
import { Sparkles, Save, Check, ShoppingBag, Trash2, HelpCircle, Users, Sliders, ChevronRight } from 'lucide-react';
import { apiFetch } from '../lib/api';
import OrderHistory from './OrderHistory';

const SUGGESTED_PROMPTS = [
  { label: 'High Spenders', prompt: 'Show me shoppers with minimum spend of 5000' },
  { label: 'Inactive Customers', prompt: 'Customers whose last order was more than 30 days ago' },
  { label: 'Frequent Shoppers', prompt: 'Shoppers with at least 3 orders' },
  { label: 'Recent Buyers', prompt: 'Shoppers who bought in the last 14 days' },
];

const SegmentBuilder = () => {
  const [customers, setCustomers] = useState<any[]>([]);
  const [prompt, setPrompt] = useState('');
  const [filters, setFilters] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [segmentName, setSegmentName] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showSave, setShowSave] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);

  const fetchCustomers = async (activeFilters = {}) => {
    setLoading(true);
    try {
      const data = await apiFetch('/segments/execute', {
        method: 'POST',
        body: JSON.stringify(activeFilters)
      });
      setCustomers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAISuggest = async (customPrompt?: string) => {
    const activePrompt = customPrompt || prompt;
    if (!activePrompt) return;
    setLoading(true);
    try {
      const data = await apiFetch(`/segments/ai-suggest?prompt=${encodeURIComponent(activePrompt)}`, {
        method: 'POST'
      });
      const newFilters = typeof data === 'string' ? JSON.parse(data) : (data.suggested_filters || data);
      setFilters(newFilters);
      setShowSave(true);
      setSegmentName(activePrompt.length > 40 ? activePrompt.slice(0, 40) + '...' : activePrompt);
      fetchCustomers(newFilters);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSegment = async () => {
    if (!segmentName || Object.keys(filters).length === 0) return;
    setSaving(true);
    try {
      await apiFetch('/segments', {
        method: 'POST',
        body: JSON.stringify({
          name: segmentName,
          filters: filters
        })
      });
      setSaved(true);
      setTimeout(() => {
        setSaved(false);
        setShowSave(false);
        setSegmentName('');
      }, 2000);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveFilter = (key: string) => {
    const n = {...filters};
    delete n[key];
    setFilters(n);
    if (Object.keys(n).length === 0) {
      setShowSave(false);
    }
    fetchCustomers(n);
  };

  const handleViewOrders = (customer: any, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedCustomer(customer);
  };

  const getInitials = (name: string) => {
    if (!name) return '??';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const getLoyaltyBadgeClass = (tier: string) => {
    const t = (tier || 'Basic').toLowerCase();
    if (t === 'platinum') return 'badge-success';
    if (t === 'gold') return 'badge-warning';
    if (t === 'silver') return 'badge-accent';
    return 'badge-neutral';
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  return (
    <div className="p-8 max-w-6xl mx-auto animate-fade-up">
      {/* AI Copilot Input Card */}
      <div 
        className="rounded-2xl p-6 mb-8 relative overflow-hidden"
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-default)',
        }}
      >
        <div 
          className="absolute inset-0 pointer-events-none opacity-[0.05]"
          style={{
            background: 'linear-gradient(135deg, var(--accent-primary), transparent 55%)'
          }}
        />

        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
          <h2 className="text-sm font-black uppercase tracking-widest" style={{ color: 'var(--text-primary)' }}>
            AI Audience Copilot
          </h2>
        </div>

        <div className="flex flex-col md:flex-row gap-3 items-stretch mb-4">
          <div className="relative flex-1">
            <input 
              type="text" 
              placeholder="e.g. Customers with at least 3 orders who spent more than 5000 INR"
              className="w-full pl-4 pr-4 py-3 text-sm focus:outline-none"
              style={{
                background: 'var(--bg-raised)',
                border: '1px solid var(--border-default)',
                color: 'var(--text-primary)',
              }}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAISuggest()}
            />
          </div>
          <button 
            onClick={() => handleAISuggest()}
            disabled={loading || !prompt}
            className="px-6 py-3 rounded-xl font-black disabled:opacity-50 transition-all duration-200 flex items-center justify-center gap-2 flex-shrink-0 hover:-translate-y-0.5"
            style={{
              background: 'var(--text-primary)',
              color: 'var(--text-inverted)',
              boxShadow: '0 14px 32px rgba(0,0,0,0.35)',
            }}
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            Build Segment
          </button>
        </div>

        {/* Suggestion Chips */}
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-[11px] font-black uppercase tracking-widest mr-2" style={{ color: 'var(--text-tertiary)' }}>
            Try templates:
          </span>
          {SUGGESTED_PROMPTS.map((item) => (
            <button
              key={item.label}
              onClick={() => {
                setPrompt(item.prompt);
                handleAISuggest(item.prompt);
              }}
              className="text-xs px-3 py-1.5 rounded-lg border font-bold transition-all duration-200"
              style={{
                background: 'var(--bg-raised)',
                borderColor: 'var(--border-default)',
                color: 'var(--text-secondary)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--accent-primary)';
                e.currentTarget.style.color = 'var(--text-primary)';
                e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-default)';
                e.currentTarget.style.color = 'var(--text-secondary)';
                e.currentTarget.style.background = 'var(--bg-raised)';
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Active Filters and Saving Options */}
      <div 
        className="rounded-xl p-5 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-default)',
        }}
      >
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Sliders className="w-4 h-4" style={{ color: 'var(--text-tertiary)' }} />
            <span className="text-[11px] font-black uppercase tracking-widest" style={{ color: 'var(--text-tertiary)' }}>
              Active Filters
            </span>
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            {Object.entries(filters).map(([key, val]) => (
              <span 
                key={key} 
                className="badge badge-accent pr-1.5 py-1 flex items-center gap-2"
              >
                <span className="opacity-70">{key}:</span>
                <span className="font-bold">{String(val)}</span>
                <button 
                  onClick={() => handleRemoveFilter(key)} 
                  className="hover:bg-white/10 rounded-full w-4 h-4 flex items-center justify-center transition-colors"
                >
                  ×
                </button>
              </span>
            ))}
            {Object.keys(filters).length === 0 && (
              <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                No active filters - showcasing all shopper profiles
              </span>
            )}
          </div>
        </div>

        {/* Save Segment */}
        {showSave && Object.keys(filters).length > 0 && (
          <div className="flex items-center gap-2 bg-black/20 p-2 rounded-xl border" style={{ borderColor: 'var(--border-default)' }}>
            <input
              type="text"
              placeholder="Name this segment..."
              className="px-3 py-1.5 text-xs outline-none w-48"
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-primary)',
              }}
              value={segmentName}
              onChange={(e) => setSegmentName(e.target.value)}
            />
            <button
              onClick={handleSaveSegment}
              disabled={saving || !segmentName || saved}
              className="px-4 py-2 rounded-lg font-bold text-xs flex items-center gap-2 transition-all"
              style={{
                background: saved ? 'var(--success-dim)' : 'var(--text-primary)',
                color: saved ? 'var(--success)' : 'var(--bg-base)',
                border: saved ? '1px solid rgba(52, 211, 153, 0.2)' : 'none',
              }}
            >
              {saved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
              {saved ? 'Saved!' : 'Save Segment'}
            </button>
          </div>
        )}
      </div>

      {/* Results Title/Count */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4" style={{ color: 'var(--text-tertiary)' }} />
          <span className="text-xs font-black uppercase tracking-widest" style={{ color: 'var(--text-secondary)' }}>
            Shopper Results ({customers.length})
          </span>
        </div>
        <span className="text-[10px]" style={{ color: 'var(--text-tertiary)' }}>
          Click a shopper or "View Orders" to inspect purchase history
        </span>
      </div>

      {/* Customers Table Container */}
      <div 
        className="rounded-2xl overflow-hidden"
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-default)',
        }}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr>
                <th>Shopper</th>
                <th>Contact Details</th>
                <th>Loyalty Tier</th>
                <th>Orders Summary</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                // Skeletons
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td className="animate-pulse py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-white/5" />
                        <div className="h-4 w-24 bg-white/5 rounded" />
                      </div>
                    </td>
                    <td className="animate-pulse py-4 px-6">
                      <div className="space-y-2">
                        <div className="h-3 w-32 bg-white/5 rounded" />
                        <div className="h-3 w-20 bg-white/5 rounded" />
                      </div>
                    </td>
                    <td className="animate-pulse py-4 px-6">
                      <div className="h-5 w-16 bg-white/5 rounded-full" />
                    </td>
                    <td className="animate-pulse py-4 px-6">
                      <div className="h-8 w-24 bg-white/5 rounded-lg" />
                    </td>
                  </tr>
                ))
              ) : (
                customers.map((c) => (
                  <tr 
                    key={c.id} 
                    className="hover:bg-white/[0.02] cursor-pointer"
                    onClick={(e) => handleViewOrders(c, e)}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold font-mono"
                          style={{
                            background: 'var(--text-primary)',
                            border: '1px solid var(--border-strong)',
                            color: 'var(--text-inverted)',
                          }}
                        >
                          {getInitials(c.name)}
                        </div>
                        <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                          {c.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                        {c.email}
                      </div>
                      <div className="text-[10px] mt-0.5" style={{ color: 'var(--text-tertiary)' }}>
                        {c.phone}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`badge ${getLoyaltyBadgeClass(c.extra?.loyalty_tier)}`}>
                        {c.extra?.loyalty_tier || 'Basic'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={(e) => handleViewOrders(c, e)}
                        className="flex items-center gap-1.5 text-xs font-black px-3 py-1.5 rounded-lg transition-colors border"
                        style={{
                          background: 'rgba(255,255,255,0.08)',
                          color: 'var(--accent-primary)',
                          borderColor: 'var(--border-strong)',
                        }}
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        Inspect Orders
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {customers.length === 0 && !loading && (
          <div className="p-12 text-center text-slate-500">No shoppers found matching these filters.</div>
        )}
      </div>

      {/* Order History Modal */}
      {selectedCustomer && (
        <OrderHistory
          customer={selectedCustomer}
          onClose={() => setSelectedCustomer(null)}
        />
      )}
    </div>
  );
};

export default SegmentBuilder;
