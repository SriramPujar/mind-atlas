'use client'; // force refresh
import React, { useState } from 'react';
import {
  Network, Clock, BarChart2, BookOpen, HelpCircle,
  Layers, ChevronRight, Plus, Settings, Pin,
  Zap, Eye, FolderOpen
} from 'lucide-react';
import { useMindStore, useActiveProjectEntities, useActiveProjectLayers } from '@/store/mindStore';
import type { AppView, SidebarSection } from '@/lib/types';
import { NODE_TYPE_CONFIG, LAYER_COLORS } from '@/lib/constants';
import { formatRelativeTime, truncate } from '@/lib/utils';

const NAV_ITEMS: { view: AppView; icon: React.ElementType; label: string; shortcut: string }[] = [
  { view: 'canvas',   icon: Network,    label: 'Mind Canvas',  shortcut: '1' },
  { view: 'timeline', icon: Clock,      label: 'Timeline',     shortcut: '2' },
  { view: 'patterns', icon: BarChart2,  label: 'Patterns',     shortcut: '3' },
  { view: 'journal',  icon: BookOpen,   label: 'Journal',      shortcut: '4' },
  { view: 'projects', icon: FolderOpen, label: 'Projects',     shortcut: '5' },
  { view: 'unknown',  icon: HelpCircle, label: 'Unknown Zone', shortcut: '6' },
];

export default function Sidebar() {
  const ui = useMindStore(s => s.ui);
  const setView = useMindStore(s => s.setView);
  const toggleSidebar = useMindStore(s => s.toggleSidebar);
  const layers = useActiveProjectLayers();
  const entities = useActiveProjectEntities();
  const openDetailPanel = useMindStore(s => s.openDetailPanel);
  const setActiveLayer = useMindStore(s => s.setActiveLayer);

  const pinnedEntities = entities.filter(e => e.pinned);
  const recentEntities = [...entities]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);

  const w = ui.sidebarOpen ? 240 : 56;

  return (
    <aside
      className="sidebar"
      style={{ width: w, overflowX: 'hidden' }}
    >
      {/* Logo */}
      <div
        style={{
          height: 56,
          display: 'flex',
          alignItems: 'center',
          padding: ui.sidebarOpen ? '0 16px' : '0 10px',
          borderBottom: '1px solid var(--border-dim)',
          gap: 10,
          flexShrink: 0,
          cursor: 'pointer',
        }}
        onClick={toggleSidebar}
      >
        <div
          style={{
            width: 32, height: 32,
            borderRadius: 8,
            background: 'linear-gradient(135deg, #4361ee, #00d4ff)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
            boxShadow: '0 0 16px rgba(0,212,255,0.25)',
          }}
        >
          <span style={{ fontSize: 14, color: 'white', fontWeight: 700 }}>M</span>
        </div>
        {ui.sidebarOpen && (
          <div>
            <div style={{
              fontSize: 14, fontWeight: 700,
              fontFamily: 'var(--font-display)',
              color: 'var(--text-primary)',
              letterSpacing: '0.02em',
            }}>
              Mind Atlas
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.06em' }}>
              CONSCIOUSNESS OS
            </div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav style={{ padding: '8px 6px', flexShrink: 0 }}>
        {NAV_ITEMS.map(item => {
          const Icon = item.icon;
          const active = ui.activeView === item.view;
          return (
            <button
              key={item.view}
              onClick={() => setView(item.view)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                width: '100%',
                padding: ui.sidebarOpen ? '9px 10px' : '9px',
                borderRadius: 8,
                border: 'none',
                background: active
                  ? 'rgba(0,212,255,0.08)'
                  : 'transparent',
                color: active ? 'var(--cyan-neural)' : 'var(--text-secondary)',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                marginBottom: 2,
                justifyContent: ui.sidebarOpen ? 'flex-start' : 'center',
                borderLeft: active ? '2px solid var(--cyan-neural)' : '2px solid transparent',
              }}
            >
              <Icon size={16} style={{ flexShrink: 0 }} />
              {ui.sidebarOpen && (
                <>
                  <span style={{ fontSize: 13, fontWeight: active ? 600 : 400, flex: 1, textAlign: 'left' }}>
                    {item.label}
                  </span>
                  <span style={{
                    fontSize: 10, color: 'var(--text-muted)',
                    fontFamily: 'var(--font-mono)',
                    background: 'var(--bg-elevated)',
                    padding: '1px 5px', borderRadius: 3,
                  }}>
                    {item.shortcut}
                  </span>
                </>
              )}
            </button>
          );
        })}
      </nav>

      {ui.sidebarOpen && (
        <div style={{ flex: 1, overflowY: 'auto', padding: '0 6px 80px' }}>
          {/* Layers */}
          <SidebarSection label="LAYERS">
            <button
              onClick={() => setActiveLayer('all')}
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                width: '100%', padding: '6px 8px', borderRadius: 6,
                border: 'none', background: ui.activeLayer === 'all' ? 'var(--bg-elevated)' : 'transparent',
                color: ui.activeLayer === 'all' ? 'var(--text-primary)' : 'var(--text-secondary)',
                cursor: 'pointer', marginBottom: 2, fontSize: 12,
              }}
            >
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--text-muted)' }} />
              All Layers
              <span style={{ marginLeft: 'auto', fontSize: 10, color: 'var(--text-muted)' }}>
                {entities.length}
              </span>
            </button>
            {layers.map(layer => {
              const count = entities.filter(e => e.layer === layer.id).length;
              return (
                <button
                  key={layer.id}
                  onClick={() => setActiveLayer(layer.id)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    width: '100%', padding: '6px 8px', borderRadius: 6,
                    border: 'none',
                    background: ui.activeLayer === layer.id ? `${layer.color}12` : 'transparent',
                    color: ui.activeLayer === layer.id ? layer.color : 'var(--text-secondary)',
                    cursor: 'pointer', marginBottom: 2, fontSize: 12,
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: layer.color, flexShrink: 0 }} />
                  <span style={{ flex: 1, textAlign: 'left' }}>{layer.name}</span>
                  <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{count}</span>
                </button>
              );
            })}
          </SidebarSection>

          {/* Pinned */}
          {pinnedEntities.length > 0 && (
            <SidebarSection label="PINNED" icon={<Pin size={10} />}>
              {pinnedEntities.map(e => {
                const cfg = NODE_TYPE_CONFIG[e.type];
                return (
                  <button
                    key={e.id}
                    onClick={() => openDetailPanel(e.id)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 8,
                      width: '100%', padding: '6px 8px', borderRadius: 6,
                      border: 'none', background: 'transparent',
                      color: 'var(--text-secondary)', cursor: 'pointer',
                      marginBottom: 2, fontSize: 12, textAlign: 'left',
                      transition: 'all 0.15s ease',
                    }}
                    onMouseEnter={ev => { (ev.currentTarget as HTMLElement).style.background = 'var(--bg-elevated)'; (ev.currentTarget as HTMLElement).style.color = 'var(--text-primary)'; }}
                    onMouseLeave={ev => { (ev.currentTarget as HTMLElement).style.background = 'transparent'; (ev.currentTarget as HTMLElement).style.color = 'var(--text-secondary)'; }}
                  >
                    <span style={{ color: cfg.color, fontSize: 12, flexShrink: 0 }}>{cfg.icon}</span>
                    <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {truncate(e.title, 26)}
                    </span>
                  </button>
                );
              })}
            </SidebarSection>
          )}

          {/* Recent */}
          <SidebarSection label="RECENT">
            {recentEntities.map(e => {
              const cfg = NODE_TYPE_CONFIG[e.type];
              return (
                <button
                  key={e.id}
                  onClick={() => openDetailPanel(e.id)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    width: '100%', padding: '6px 8px', borderRadius: 6,
                    border: 'none', background: 'transparent',
                    color: 'var(--text-secondary)', cursor: 'pointer',
                    marginBottom: 2, textAlign: 'left',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={ev => { (ev.currentTarget as HTMLElement).style.background = 'var(--bg-elevated)'; (ev.currentTarget as HTMLElement).style.color = 'var(--text-primary)'; }}
                  onMouseLeave={ev => { (ev.currentTarget as HTMLElement).style.background = 'transparent'; (ev.currentTarget as HTMLElement).style.color = 'var(--text-secondary)'; }}
                >
                  <span style={{ color: cfg.color, fontSize: 11, flexShrink: 0 }}>{cfg.icon}</span>
                  <div style={{ flex: 1, overflow: 'hidden' }}>
                    <div style={{ fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {truncate(e.title, 24)}
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                      {formatRelativeTime(e.updatedAt)}
                    </div>
                  </div>
                </button>
              );
            })}
          </SidebarSection>
        </div>
      )}

      {/* Stats footer */}
      {ui.sidebarOpen && (
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          padding: '10px 16px',
          borderTop: '1px solid var(--border-dim)',
          background: 'rgba(8,11,16,0.98)',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)' }}>
            <span>{entities.length} entities</span>
            <span style={{ color: 'var(--cyan-neural)', fontSize: 10, fontFamily: 'var(--font-mono)' }}>
              RESEARCH ACTIVE
            </span>
          </div>
        </div>
      )}
    </aside>
  );
}

function SidebarSection({ label, icon, children }: {
  label: string; icon?: React.ReactNode; children: React.ReactNode;
}) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 4,
        padding: '10px 8px 4px',
      }}>
        {icon}
        <span className="section-label">{label}</span>
      </div>
      {children}
    </div>
  );
}
