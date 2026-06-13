'use client';

import React, { useState, useEffect } from 'react';
import { BarChart3, CheckCircle, Eye, MousePointer2, Loader, AlertTriangle, Play } from 'lucide-react';
import { apiFetch } from '../lib/api';

interface CampaignStatsProps {
  campaignId: string;
}

const CampaignStats = ({ campaignId }: CampaignStatsProps) => {
  const [stats, setStats] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!campaignId) return;
    
    const fetchStats = async () => {
      try {
        const data = await apiFetch(`/campaigns/${campaignId}/stats`);
        setStats(data);
      } catch (err) {
        console.error('Stats fetch failed:', err);
      } finally {
        setLoading(false);
      }
    };

    // Initial fetch
    fetchStats();

    // Poll every 2 seconds
    const interval = setInterval(fetchStats, 2000);
    return () => clearInterval(interval);
  }, [campaignId]);

  if (!campaignId) return null;

  const metrics = [
    { label: 'Sent', key: 'SENT', icon: CheckCircle, color: 'var(--text-secondary)' },
    { label: 'Delivered', key: 'DELIVERED', icon: CheckCircle, color: 'var(--text-primary)' },
    { label: 'Opened', key: 'OPENED', icon: Eye, color: 'var(--text-secondary)' },
    { label: 'Read', key: 'READ', icon: Eye, color: 'var(--text-primary)' },
    { label: 'Clicked', key: 'CLICKED', icon: MousePointer2, color: 'var(--text-primary)' },
    { label: 'Failed', key: 'FAILED', icon: AlertTriangle, color: 'var(--text-secondary)' },
  ];

  const sent = stats.SENT || 0;
  const delivered = stats.DELIVERED || 0;
  const failed = stats.FAILED || 0;
  const clicked = stats.CLICKED || 0;

  const deliveryRate = sent > 0 ? Math.round((delivered / sent) * 100) : 0;
  const clickRate = delivered > 0 ? Math.round((clicked / delivered) * 100) : 0;
  const failureRate = sent > 0 ? Math.round((failed / sent) * 100) : 0;

  return (
    <div 
      className="p-5 rounded-2xl border relative overflow-hidden animate-fade-up"
      style={{
        background: 'var(--bg-surface)',
        borderColor: 'var(--border-default)',
      }}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4.5 h-4.5" style={{ color: 'var(--accent-primary)' }} />
          <h3 className="text-xs font-black uppercase tracking-widest" style={{ color: 'var(--text-primary)' }}>
            Live Performance
          </h3>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse-ring" />
          <span className="text-[10px] font-black uppercase tracking-widest" style={{ color: 'var(--text-primary)' }}>
            Auto-updating
          </span>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-3 gap-2.5 mb-5">
        {metrics.map((m) => {
          const value = stats[m.key] || 0;
          return (
            <div 
              key={m.label} 
              className="p-3 rounded-xl border flex flex-col justify-between"
              style={{
                background: 'var(--bg-raised)',
                borderColor: 'var(--border-default)',
              }}
            >
              <div className="flex items-center gap-1 text-[9px] font-black uppercase tracking-widest mb-1" style={{ color: 'var(--text-tertiary)' }}>
                <m.icon className="w-3 h-3" style={{ color: m.color }} />
                {m.label}
              </div>
              <div className="text-xl font-black mono mt-1" style={{ color: 'var(--text-primary)' }}>
                {value}
              </div>
            </div>
          );
        })}
      </div>

      {/* Funnel Progress Bars */}
      <div className="space-y-4 pt-3 border-t" style={{ borderColor: 'var(--border-default)' }}>
        {/* Delivery Rate */}
        <div>
          <div className="flex justify-between text-[11px] font-black uppercase tracking-widest mb-1.5" style={{ color: 'var(--text-secondary)' }}>
            <span>Delivery Success Rate</span>
            <span className="mono">{deliveryRate}%</span>
          </div>
          <div className="w-full rounded-full h-1.5 overflow-hidden" style={{ background: 'var(--bg-muted)' }}>
            <div 
              className="h-full rounded-full transition-all duration-700 ease-out" 
              style={{ 
                width: `${deliveryRate}%`,
                background: 'var(--text-primary)'
              }}
            />
          </div>
        </div>

        {/* Click Through Rate */}
        <div>
          <div className="flex justify-between text-[11px] font-black uppercase tracking-widest mb-1.5" style={{ color: 'var(--text-secondary)' }}>
            <span>Click-Through Rate (CTR)</span>
            <span className="mono">{clickRate}%</span>
          </div>
          <div className="w-full rounded-full h-1.5 overflow-hidden" style={{ background: 'var(--bg-muted)' }}>
            <div 
              className="h-full rounded-full transition-all duration-700 ease-out" 
              style={{ 
                width: `${clickRate}%`,
                background: 'var(--text-secondary)'
              }}
            />
          </div>
        </div>

        {/* Failure Rate */}
        {failureRate > 0 && (
          <div>
            <div className="flex justify-between text-[11px] font-bold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              <span>Failure Rate</span>
              <span className="mono">{failureRate}%</span>
            </div>
            <div className="w-full rounded-full h-1.5 overflow-hidden" style={{ background: 'var(--bg-muted)' }}>
              <div 
                className="h-full rounded-full transition-all duration-700 ease-out" 
                style={{ 
                  width: `${failureRate}%`,
                  background: 'var(--danger)'
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CampaignStats;
