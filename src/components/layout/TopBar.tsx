'use client';
import React from 'react';
import {
  Search, Plus, Eye, Zap, Moon, Sun, Layout,
  Filter, Menu, ChevronDown
} from 'lucide-react';
import { useMindStore, useActiveProjectEntities, useActiveProjectConnections } from '@/store/mindStore';
import { NODE_TYPE_CONFIG } from '@/lib/constants';

export default function TopBar() {
  const ui = useMindStore(s => s.ui);
  const toggleSearch = useMindStore(s => s.toggleSearch);
  const toggleObserverMode = useMindStore(s => s.toggleObserverMode);
  const toggleDeepWorkMode = useMindStore(s => s.toggleDeepWorkMode);
  const toggleSidebar = useMindStore(s => s.toggleSidebar);
  const addEntity = useMindStore(s => s.addEntity);
  const entities = useActiveProjectEntities();
  const connections = useActiveProjectConnections();
  const activeProjectId = useMindStore(s => s.activeProjectId);

  const sidebarW = ui.sidebarOpen ? 240 : 56;

  const handleNewNode = () => {
    addEntity({
      title: 'New Thought',
      type: 'concept',
      layer: 'psychological',
      content: '',
    });
  };

  return (
    <header
      className="top-bar"
      style={{ left: sidebarW, transition: 'left 0.3s cubic-bezier(0.4,0,0.2,1)' }}
    >
      {/* Left */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingLeft: 16 }}>
        <div style={{ display: 'flex', gap: 6 }}>
          <Stat label="entities" value={entities.length} color="var(--cyan-neural)" />
          <Stat label="connections" value={connections.length} color="var(--violet-soft)" />
        </div>

        {ui.activeLayer !== 'all' && (
          <div style={{
            padding: '3px 10px', borderRadius: 99,
            background: 'rgba(0,212,255,0.08)',
            border: '1px solid rgba(0,212,255,0.2)',
            fontSize: 11, color: 'var(--cyan-neural)',
            fontFamily: 'var(--font-mono)',
            display: 'flex', alignItems: 'center', gap: 6,
          }}>
            <Filter size={10} />
            {ui.activeLayer}
          </div>
        )}
      </div>

      {/* Center — breadcrumb / view label */}
      <div style={{
        position: 'absolute', left: '50%', transform: 'translateX(-50%)',
        display: 'flex', alignItems: 'center', gap: 8,
      }}>
        <span style={{
          fontSize: 11, fontFamily: 'var(--font-mono)',
          color: 'var(--text-muted)', letterSpacing: '0.1em',
          textTransform: 'uppercase',
        }}>
          {ui.activeView === 'canvas' ? 'Infinite Mind Canvas' :
           ui.activeView === 'timeline' ? 'Thought Timeline' :
           ui.activeView === 'patterns' ? 'Pattern Discovery' :
           ui.activeView === 'journal' ? 'Research Journal' :
           ui.activeView === 'projects' ? 'Research Projects' :
           'Unknown Zone'}
        </span>
        {ui.activeView === 'canvas' && (
          <div style={{
            width: 6, height: 6, borderRadius: '50%',
            background: 'var(--cyan-neural)',
            animation: 'neural-pulse 2s ease-in-out infinite',
          }} />
        )}
      </div>

      {/* Right actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, paddingRight: 12, marginLeft: 'auto' }}>
        <button
          onClick={toggleSearch}
          className="btn-ghost"
          style={{ fontSize: 12, padding: '6px 12px' }}
          title="Search (Press /)"
        >
          <Search size={14} />
          <span style={{ color: 'var(--text-muted)' }}>Search…</span>
          <span style={{
            fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)',
            background: 'var(--bg-elevated)', padding: '1px 5px', borderRadius: 3,
          }}>/</span>
        </button>

        <button
          onClick={toggleObserverMode}
          className={`btn-icon ${ui.observerMode ? 'active' : ''}`}
          title="Observer Mode (O)"
        >
          <Eye size={16} />
        </button>

        <button
          onClick={toggleDeepWorkMode}
          className={`btn-icon ${ui.deepWorkMode ? 'active' : ''}`}
          title="Deep Work Mode (D)"
        >
          <Moon size={16} />
        </button>

        <div style={{ width: 1, height: 24, background: 'var(--border-dim)', margin: '0 4px' }} />

        <button
          onClick={handleNewNode}
          className="btn-primary"
          style={{ padding: '7px 14px', fontSize: 12, opacity: activeProjectId ? 1 : 0.5, cursor: activeProjectId ? 'pointer' : 'not-allowed' }}
          disabled={!activeProjectId}
          title={activeProjectId ? "New Thought" : "Select a workspace first"}
        >
          <Plus size={14} />
          New Thought
        </button>
      </div>
    </header>
  );
}

function Stat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 5,
      padding: '4px 10px', borderRadius: 6,
      background: 'var(--bg-elevated)',
      border: '1px solid var(--border-dim)',
    }}>
      <span style={{ fontSize: 13, fontWeight: 700, fontFamily: 'var(--font-mono)', color }}>
        {value}
      </span>
      <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{label}</span>
    </div>
  );
}
