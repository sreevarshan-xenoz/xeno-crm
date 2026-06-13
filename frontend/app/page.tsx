"use client";

import React, { useState } from "react";
import {
  Users,
  Megaphone,
  Sparkles,
  Zap,
  LayoutDashboard,
} from "lucide-react";
import Dashboard from "../components/Dashboard";
import SegmentBuilder from "../components/SegmentBuilder";
import CampaignManager from "../components/CampaignManager";

const TABS = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    description: "Overview & metrics",
  },
  {
    id: "segments",
    label: "Audience",
    icon: Users,
    description: "AI-powered segments",
  },
  {
    id: "campaigns",
    label: "Campaigns",
    icon: Megaphone,
    description: "Orchestrate & track",
  },
];

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState("dashboard");

  return (
    <div className="min-h-screen flex">
      {/* ── Sidebar ─────────────────────────────────────────────────── */}
      <aside className="w-[272px] min-h-screen border-r flex flex-col flex-shrink-0"
        style={{
          background: "var(--bg-subtle)",
          borderColor: "var(--border-default)",
        }}
      >
        {/* Logo */}
        <div className="px-6 py-6 border-b" style={{ borderColor: "var(--border-default)" }}>
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center accent-glow"
              style={{
                background: "var(--text-primary)",
              }}
            >
              <Zap className="w-5 h-5" style={{ color: "var(--text-inverted)" }} />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight" style={{ color: "var(--text-primary)" }}>
                Xeno<span style={{ color: "var(--text-secondary)" }}>CRM</span>
              </h1>
              <p className="text-[10px] font-black tracking-widest uppercase" style={{ color: "var(--text-tertiary)" }}>
                AI Campaign Engine
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1">
          <p className="text-[10px] font-black uppercase tracking-widest px-3 mb-3" style={{ color: "var(--text-tertiary)" }}>
            Workspace
          </p>
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-bold transition-all duration-200 group relative"
                style={{
                  color: isActive ? "var(--text-primary)" : "var(--text-secondary)",
                  background: isActive ? "var(--bg-raised)" : "transparent",
                  border: isActive ? "1px solid var(--border-strong)" : "1px solid transparent",
                }}
              >
                {isActive && (
                  <div
                    className="absolute left-1 top-2 bottom-2 w-1 rounded-full"
                    style={{ background: "var(--accent-primary)" }}
                  />
                )}
                <tab.icon
                  className="w-4.5 h-4.5 transition-colors"
                  style={{
                    width: "18px",
                    height: "18px",
                    color: isActive ? "var(--accent-primary)" : "var(--text-tertiary)",
                  }}
                />
                <div className="text-left">
                  <div className="leading-tight font-semibold">{tab.label}</div>
                  <div className="text-[10px] font-semibold" style={{ color: "var(--text-tertiary)" }}>
                    {tab.description}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t" style={{ borderColor: "var(--border-default)" }}>
          <div
            className="rounded-xl p-4"
            style={{
              background: "var(--bg-raised)",
              border: "1px solid var(--border-default)",
            }}
          >
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4" style={{ color: "var(--accent-primary)" }} />
              <span className="text-xs font-black uppercase tracking-wider" style={{ color: "var(--accent-primary)" }}>
                Precision AI
              </span>
            </div>
            <p className="text-[11px] leading-relaxed font-semibold" style={{ color: "var(--text-secondary)" }}>
              Describe your audience in natural language and write personalized templates with co-pilot.
            </p>
          </div>
        </div>
      </aside>

      {/* ── Main Content ────────────────────────────────────────────── */}
      <main className="flex-1 min-h-screen overflow-y-auto" style={{ background: "var(--bg-base)" }}>
        {/* Top Bar */}
        <header
          className="sticky top-0 z-30 px-8 py-4 border-b flex items-center justify-between"
          style={{
            background: "rgba(9, 9, 11, 0.8)",
            backdropFilter: "blur(12px)",
            borderColor: "var(--border-default)",
          }}
        >
          <div className="flex items-center gap-4">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center"
              style={{ background: "var(--text-primary)", border: "1px solid var(--border-strong)" }}
            >
              {(() => {
                const ActiveIcon = TABS.find((t) => t.id === activeTab)?.icon || Zap;
                return <ActiveIcon className="w-4 h-4" style={{ color: "var(--text-inverted)" }} />;
              })()}
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight" style={{ color: "var(--text-primary)" }}>
                {activeTab === "dashboard" && "Performance Dashboard"}
                {activeTab === "segments" && "Audience Segmentation"}
                {activeTab === "campaigns" && "Campaign Orchestrator"}
              </h2>
              <p className="text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                {activeTab === "dashboard" && "Live tracking and quick actions"}
                {activeTab === "segments" && "Define and save customer segments with AI assistance"}
                {activeTab === "campaigns" && "Create, launch, and monitor campaign performance live"}
              </p>
            </div>
          </div>

          {/* Quick stats pills */}
          <div className="flex items-center gap-2">
            <div
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold"
              style={{
                background: "var(--bg-raised)",
                color: "var(--text-primary)",
                border: "1px solid var(--border-strong)",
              }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse-ring" />
              System Online
            </div>
          </div>
        </header>

        {/* Tab Content */}
        <div className="animate-fade-in">
          {activeTab === "dashboard" && <Dashboard onNavigate={setActiveTab} />}
          {activeTab === "segments" && <SegmentBuilder />}
          {activeTab === "campaigns" && <CampaignManager />}
        </div>
      </main>
    </div>
  );
}
