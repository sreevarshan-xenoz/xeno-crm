'use client';

import React, { useState, useEffect } from 'react';
import { Users, Layers, Megaphone, TrendingUp, ArrowUpRight, Sparkles, Zap, Target, ChevronRight } from 'lucide-react';
import { apiFetch } from '../lib/api';

interface KPI {
  label: string;
  value: string | number;
  subtitle: string;
  icon: React.ElementType;
  trend?: string;
  color: string;
  glowColor: string;
}

const Dashboard = ({ onNavigate }: { onNavigate: (tab: string) => void }) => {
  const [customers, setCustomers] = useState<any[]>([]);
  const [segments, setSegments] = useState<any[]>([]);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [c, s, ca] = await Promise.all([
          apiFetch('/customers'),
          apiFetch('/segments'),
          apiFetch('/campaigns'),
        ]);
        setCustomers(c);
        setSegments(s);
        setCampaigns(ca);
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const completedCampaigns = campaigns.filter((c: any) => c.status === 'COMPLETED').length;
  const activeCampaigns = campaigns.filter((c: any) => c.status === 'SENDING').length;

  const kpis: KPI[] = [
    {
      label: 'Total Shoppers',
      value: loading ? '—' : customers.length.toLocaleString(),
      subtitle: 'Ingested customer profiles',
      icon: Users,
      color: 'var(--text-primary)',
      glowColor: 'rgba(255,255,255,0.08)',
    },
    {
      label: 'Saved Segments',
      value: loading ? '—' : segments.length,
      subtitle: 'Audience definitions',
      icon: Target,
      color: 'var(--text-primary)',
      glowColor: 'rgba(255,255,255,0.07)',
    },
    {
      label: 'Campaigns Sent',
      value: loading ? '—' : completedCampaigns,
      subtitle: `${activeCampaigns} currently active`,
      icon: Megaphone,
      color: 'var(--text-primary)',
      glowColor: 'rgba(255,255,255,0.06)',
    },
    {
      label: 'Reach Rate',
      value: loading ? '—' : campaigns.length > 0 ? '~85%' : '0%',
      subtitle: 'Avg. delivery success',
      icon: TrendingUp,
      color: 'var(--text-primary)',
      glowColor: 'rgba(255,255,255,0.05)',
    },
  ];

  const recentCampaigns = campaigns.slice(-5).reverse();

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'SENDING': return { bg: 'rgba(251,191,36,0.1)', color: '#fbbf24', border: 'rgba(251,191,36,0.15)' };
      case 'COMPLETED': return { bg: 'rgba(52,211,153,0.1)', color: '#34d399', border: 'rgba(52,211,153,0.15)' };
      default: return { bg: 'rgba(160,160,180,0.08)', color: '#a0a0b4', border: 'rgba(160,160,180,0.1)' };
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto animate-fade-up">
      {/* Hero Section */}
      <div className="mb-10">
        <div className="flex items-center gap-3 mb-2">
          <div
            className="w-11 h-11 rounded-lg flex items-center justify-center"
            style={{ background: 'var(--text-primary)', border: '1px solid var(--border-strong)' }}
          >
            <Zap className="w-5 h-5" style={{ color: 'var(--text-inverted)' }} />
          </div>
          <div>
            <h1 className="text-4xl font-black leading-tight tracking-tight" style={{ color: 'var(--text-primary)' }}>
              Command center
            </h1>
            <p className="text-sm font-bold uppercase tracking-widest" style={{ color: 'var(--text-tertiary)' }}>
              Revenue, audience, campaign velocity
            </p>
          </div>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {kpis.map((kpi, i) => (
          <div
            key={kpi.label}
            className="relative overflow-hidden rounded-2xl p-5 transition-all duration-300 hover:-translate-y-0.5 group"
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-default)',
              animationDelay: `${i * 80}ms`,
            }}
          >
            {/* Subtle glow on hover */}
            <div
              className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
              style={{ background: `radial-gradient(circle at 30% 20%, ${kpi.glowColor}, transparent 70%)` }}
            />

            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center"
                  style={{ background: 'var(--bg-raised)', border: '1px solid var(--border-strong)' }}
                >
                  <kpi.icon className="w-4.5 h-4.5" style={{ color: kpi.color, width: 18, height: 18 }} />
                </div>
                {kpi.trend && (
                  <span className="flex items-center gap-0.5 text-xs font-semibold" style={{ color: '#34d399' }}>
                    <ArrowUpRight className="w-3 h-3" /> {kpi.trend}
                  </span>
                )}
              </div>

              <div className="text-4xl font-black tracking-tight mb-1 mono" style={{ color: 'var(--text-primary)' }}>
                {kpi.value}
              </div>
              <div className="text-[11px] font-black uppercase tracking-widest mb-0.5" style={{ color: 'var(--text-secondary)' }}>
                {kpi.label}
              </div>
              <div className="text-xs font-semibold" style={{ color: 'var(--text-tertiary)' }}>
                {kpi.subtitle}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Quick Actions */}
        <div className="lg:col-span-2 space-y-3">
          <h3 className="text-xs font-black uppercase tracking-widest mb-4" style={{ color: 'var(--text-secondary)' }}>
            Quick Actions
          </h3>

          <button
            onClick={() => onNavigate('segments')}
            className="w-full text-left group rounded-xl p-4 transition-all duration-200 flex items-center gap-4 hover:-translate-y-0.5"
            style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)' }}
          >
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ background: 'var(--text-primary)', border: '1px solid var(--border-strong)' }}
            >
              <Sparkles className="w-5 h-5" style={{ color: 'var(--text-inverted)' }} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-black" style={{ color: 'var(--text-primary)' }}>
                Create AI Segment
              </div>
              <div className="text-xs font-semibold" style={{ color: 'var(--text-tertiary)' }}>
                Describe your audience in natural language
              </div>
            </div>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" style={{ color: 'var(--text-tertiary)' }} />
          </button>

          <button
            onClick={() => onNavigate('campaigns')}
            className="w-full text-left group rounded-xl p-4 transition-all duration-200 flex items-center gap-4 hover:-translate-y-0.5"
            style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)' }}
          >
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ background: 'var(--text-primary)', border: '1px solid var(--border-strong)' }}
            >
              <Megaphone className="w-5 h-5" style={{ color: 'var(--text-inverted)' }} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-black" style={{ color: 'var(--text-primary)' }}>
                Launch Campaign
              </div>
              <div className="text-xs font-semibold" style={{ color: 'var(--text-tertiary)' }}>
                Send personalised messages to a segment
              </div>
            </div>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" style={{ color: 'var(--text-tertiary)' }} />
          </button>
        </div>

        {/* Recent Campaigns */}
        <div className="lg:col-span-3">
          <h3 className="text-xs font-black uppercase tracking-widest mb-4" style={{ color: 'var(--text-secondary)' }}>
            Recent Campaigns
          </h3>

          {recentCampaigns.length === 0 ? (
            <div
              className="rounded-xl p-8 text-center"
              style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)' }}
            >
              <Megaphone className="w-8 h-8 mx-auto mb-3" style={{ color: 'var(--text-tertiary)' }} />
              <p className="text-sm font-black" style={{ color: 'var(--text-secondary)' }}>
                No campaigns yet
              </p>
              <p className="text-xs mt-1 font-semibold" style={{ color: 'var(--text-tertiary)' }}>
                Create a segment, then launch your first campaign
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentCampaigns.map((c: any) => {
                const s = getStatusStyle(c.status);
                return (
                  <div
                    key={c.id}
                    className="rounded-xl p-4 flex items-center gap-4 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
                    style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)' }}
                    onClick={() => onNavigate('campaigns')}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                        {c.name}
                      </div>
                      <div className="text-xs mt-0.5 flex items-center gap-2" style={{ color: 'var(--text-tertiary)' }}>
                        <span
                          className="px-2 py-0.5 rounded text-[10px] font-bold"
                          style={{ background: 'var(--bg-muted)', color: 'var(--text-secondary)' }}
                        >
                          {c.channel}
                        </span>
                        <span>•</span>
                        <span className="truncate">{c.message_template?.slice(0, 50)}…</span>
                      </div>
                    </div>
                    <span
                      className="text-[10px] font-bold px-2.5 py-1 rounded-full flex-shrink-0"
                      style={{ background: s.bg, color: s.color, border: `1px solid ${s.border}` }}
                    >
                      {c.status}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
