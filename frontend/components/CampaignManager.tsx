'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Send, MessageSquare, Users, ChevronRight, Sparkles, Loader, CheckCircle, Mail, Smartphone, Zap } from 'lucide-react';
import CampaignStats from './CampaignStats';
import { apiFetch } from '../lib/api';

const CHANNELS = [
  { id: 'WHATSAPP', label: 'WhatsApp', icon: MessageSquare, desc: 'Deliver instant rich chat alerts' },
  { id: 'SMS', label: 'SMS Text', icon: Smartphone, desc: 'Traditional standard mobile texts' },
  { id: 'EMAIL', label: 'Email', icon: Mail, desc: 'Detailed messages & newsletters' },
  { id: 'RCS', label: 'RCS chat', icon: Zap, desc: 'Next-gen interactive rich media' },
];

const CampaignManager = () => {
  const [segments, setSegments] = useState<any[]>([]);
  const [selectedSegment, setSelectedSegment] = useState('');
  const [channel, setChannel] = useState('WHATSAPP');
  const [template, setTemplate] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [drafting, setDrafting] = useState(false);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [activeCampaignId, setActiveCampaignId] = useState<string | null>(null);
  const [showStats, setShowStats] = useState(false);

  const fetchSegments = useCallback(async () => {
    try {
      const data = await apiFetch('/segments');
      setSegments(data);
    } catch (err) {
      console.error('Failed to fetch segments:', err);
    }
  }, []);

  const fetchCampaigns = useCallback(async () => {
    try {
      const data = await apiFetch('/campaigns');
      setCampaigns(data);
    } catch (err) {
      console.error('Failed to fetch campaigns:', err);
    }
  }, []);

  useEffect(() => {
    fetchSegments();
    fetchCampaigns();
  }, [fetchSegments, fetchCampaigns]);

  const handleAIDraft = async () => {
    if (!selectedSegment || !name) return;
    setDrafting(true);
    try {
      const result = await apiFetch(`/ai/generate-message?segment_id=${encodeURIComponent(selectedSegment)}&channel=${encodeURIComponent(channel)}`, {
        method: 'POST'
      });
      setTemplate(result.suggested_message || result.message || '');
    } catch (err) {
      console.error('AI draft failed:', err);
      setTemplate(`Hi {name}, we have an exclusive offer just for you! Check out our latest collection.`);
    } finally {
      setDrafting(false);
    }
  };

  const handleLaunch = async () => {
    setLoading(true);
    try {
      const campaign = await apiFetch('/campaigns/', {
        method: 'POST',
        body: JSON.stringify({
          name,
          segment_id: selectedSegment,
          channel,
          message_template: template || `Hi {name}, check out our latest offers!`,
          status: 'DRAFT'
        })
      });

      await apiFetch(`/campaigns/${campaign.id}/send`, { method: 'POST' });
      
      setActiveCampaignId(campaign.id);
      setShowStats(true);
      await fetchCampaigns();
      setName('');
      setSelectedSegment('');
      setTemplate('');
    } catch (err) {
      console.error('Launch failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const viewStats = (campaignId: string) => {
    setActiveCampaignId(campaignId);
    setShowStats(true);
  };

  return (
    <div className="p-8 max-w-6xl mx-auto animate-fade-up">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Campaign Composer Form (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div 
            className="rounded-2xl p-6 relative overflow-hidden"
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-default)',
            }}
          >
            <div className="flex items-center gap-2 mb-6">
              <MessageSquare className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
              <h2 className="text-sm font-black uppercase tracking-widest" style={{ color: 'var(--text-primary)' }}>
                Campaign Composer
              </h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-black uppercase tracking-widest mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  Campaign Name
                </label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2.5 text-sm"
                  style={{
                    background: 'var(--bg-raised)',
                    border: '1px solid var(--border-default)',
                    color: 'var(--text-primary)',
                  }}
                  value={name} 
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. VIP Summer Rewards"
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-widest mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  Target Audience Segment
                </label>
                <select 
                  className="w-full px-4 py-2.5 text-sm"
                  style={{
                    background: 'var(--bg-raised)',
                    border: '1px solid var(--border-default)',
                    color: 'var(--text-primary)',
                  }}
                  value={selectedSegment} 
                  onChange={e => { setSelectedSegment(e.target.value); setTemplate(''); }}
                >
                  <option value="">Select segment...</option>
                  {segments.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
                {segments.length === 0 && (
                  <p className="text-[11px] mt-1.5 font-medium" style={{ color: 'var(--warning)' }}>
                    No segments saved. Go to Segmentation to create one first.
                  </p>
                )}
              </div>

              {/* Channels Grid */}
              <div>
                <label className="block text-xs font-black uppercase tracking-widest mb-2" style={{ color: 'var(--text-secondary)' }}>
                  Delivery Channel
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {CHANNELS.map(ch => {
                    const Icon = ch.icon;
                    const isActive = channel === ch.id;
                    return (
                      <button 
                        key={ch.id}
                        onClick={() => setChannel(ch.id)}
                        type="button"
                        className="p-3 text-left rounded-xl border transition-all duration-200 flex flex-col justify-between h-20"
                        style={{ 
                          background: isActive ? 'var(--text-primary)' : 'var(--bg-raised)',
                          borderColor: isActive ? 'var(--text-primary)' : 'var(--border-default)',
                        }}
                      >
                        <div className="flex items-center justify-between w-full">
                          <Icon className="w-4 h-4" style={{ color: isActive ? 'var(--text-inverted)' : 'var(--text-tertiary)' }} />
                          {isActive && <CheckCircle className="w-3.5 h-3.5" style={{ color: 'var(--text-inverted)' }} />}
                        </div>
                        <div>
                          <div className="text-xs font-black" style={{ color: isActive ? 'var(--text-inverted)' : 'var(--text-secondary)' }}>
                            {ch.label}
                          </div>
                          <div className="text-[9px] font-semibold truncate" style={{ color: isActive ? 'rgba(0,0,0,0.62)' : 'var(--text-tertiary)' }}>
                            {ch.desc}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Message Template editor */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-black uppercase tracking-widest" style={{ color: 'var(--text-secondary)' }}>
                    Message Content Template
                  </label>
                  <button
                    onClick={handleAIDraft}
                    disabled={drafting || !selectedSegment || !name}
                    className="text-[11px] font-black flex items-center gap-1 transition-colors"
                    style={{
                      color: (!selectedSegment || !name) ? 'var(--text-tertiary)' : 'var(--accent-primary)',
                    }}
                  >
                    {drafting ? (
                      <><Loader className="w-3.5 h-3.5 animate-spin" /> Generating Draft...</>
                    ) : (
                      <><Sparkles className="w-3.5 h-3.5" /> Autocomplete with AI</>
                    )}
                  </button>
                </div>
                <textarea 
                  className="w-full p-3 text-sm h-28 resize-none font-sans"
                  style={{
                    background: 'var(--bg-raised)',
                    border: '1px solid var(--border-default)',
                    color: 'var(--text-primary)',
                  }}
                  value={template} 
                  onChange={e => setTemplate(e.target.value)}
                  placeholder="e.g. Hi {name}, enjoy 20% off our coffee range today! Use code COFFEE20 at checkout."
                />
                <p className="text-[10px] mt-1" style={{ color: 'var(--text-tertiary)' }}>
                  Use <code className="mono bg-white/5 px-1 rounded">{`{name}`}</code> to dynamically insert shopper name.
                </p>
              </div>

              <button 
                onClick={handleLaunch}
                disabled={loading || !selectedSegment || !name}
                className="w-full py-3 rounded-xl font-black transition-all duration-200 flex items-center justify-center gap-2 hover:-translate-y-0.5"
                style={{
                  background: 'var(--text-primary)',
                  color: 'var(--text-inverted)',
                  boxShadow: '0 16px 36px rgba(0,0,0,0.38)',
                }}
              >
                {loading ? <Loader className="w-4.5 h-4.5 animate-spin" /> : <Send className="w-4 h-4" />}
                {loading ? 'Executing Campaign...' : 'Dispatch Campaign Now'}
              </button>
            </div>
          </div>
        </div>

        {/* Right: History & Performance (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Users className="w-4.5 h-4.5" style={{ color: 'var(--text-tertiary)' }} />
              <h2 className="text-xs font-black uppercase tracking-widest" style={{ color: 'var(--text-secondary)' }}>
                Recent Campaigns
              </h2>
            </div>
            
            <div className="max-h-[350px] overflow-y-auto space-y-2 pr-1">
              {campaigns.map(c => {
                const isActive = activeCampaignId === c.id;
                let badgeClass = 'badge-neutral';
                if (c.status === 'SENDING') badgeClass = 'badge-warning';
                if (c.status === 'COMPLETED') badgeClass = 'badge-success';

                return (
                  <div 
                    key={c.id} 
                    onClick={() => viewStats(c.id)}
                    className="p-4 rounded-xl border transition-all duration-200 cursor-pointer relative"
                    style={{
                      background: isActive ? 'var(--bg-raised)' : 'var(--bg-surface)',
                      borderColor: isActive ? 'var(--border-strong)' : 'var(--border-default)',
                    }}
                  >
                    {isActive && (
                      <div 
                        className="absolute left-1 top-2 bottom-2 w-1 rounded-full"
                        style={{ background: 'var(--accent-primary)' }}
                      />
                    )}
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-black text-xs truncate max-w-[180px]" style={{ color: 'var(--text-primary)' }}>
                        {c.name}
                      </h3>
                      <span className={`badge ${badgeClass}`}>
                        {c.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[11px]" style={{ color: 'var(--text-tertiary)' }}>
                      <span className="bg-white/5 px-2 py-0.5 rounded text-[10px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                        {c.channel}
                      </span>
                      <span>•</span>
                      <span className="truncate flex-1">{c.message_template?.slice(0, 30)}...</span>
                      <ChevronRight className="w-3.5 h-3.5 flex-shrink-0" />
                    </div>
                  </div>
                );
              })}

              {campaigns.length === 0 && (
                <div 
                  className="text-center py-10 rounded-xl border"
                  style={{
                    background: 'var(--bg-surface)',
                    borderColor: 'var(--border-default)',
                    color: 'var(--text-tertiary)',
                  }}
                >
                  No campaigns have been launched yet.
                </div>
              )}
            </div>
          </div>

          {/* Live Campaign Stats panel */}
          {showStats && activeCampaignId && (
            <div className="animate-fade-up">
              <CampaignStats campaignId={activeCampaignId} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CampaignManager;
