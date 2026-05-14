'use client';
import React, { useState } from 'react';
import {
  Network, Clock, BarChart2, BookOpen, HelpCircle, FolderOpen,
  Plus, Search, Eye, Moon, Layers
} from 'lucide-react';
import { useMindStore } from '@/store/mindStore';
import type { AppView } from '@/lib/types';
import NewEntityModal from '@/components/modals/NewEntityModal';

const NAV = [
  { view: 'canvas' as AppView,   icon: Network,    label: 'Canvas',   key: '1' },
  { view: 'timeline' as AppView, icon: Clock,      label: 'Timeline', key: '2' },
  { view: 'patterns' as AppView, icon: BarChart2,  label: 'Patterns', key: '3' },
  { view: 'journal' as AppView,  icon: BookOpen,   label: 'Journal',  key: '4' },
  { view: 'projects' as AppView, icon: FolderOpen, label: 'Projects', key: '5' },
  { view: 'unknown' as AppView,  icon: HelpCircle, label: 'Unknown',  key: '6' },
];

export default function CommanderBar() {
  const ui = useMindStore(s => s.ui);
  const setView = useMindStore(s => s.setView);
  const toggleSearch = useMindStore(s => s.toggleSearch);
  const toggleObserverMode = useMindStore(s => s.toggleObserverMode);
  const toggleDeepWorkMode = useMindStore(s => s.toggleDeepWorkMode);
  const [showNewModal, setShowNewModal] = useState(false);

  const sidebarW = ui.sidebarOpen ? 240 : 56;

  return (
    <>
      <div
        className="commander-bar"
        style={{ left: `calc(50% + ${sidebarW / 2}px)` }}
      >
        {/* Nav items */}
        {NAV.map(item => {
          const Icon = item.icon;
          const active = ui.activeView === item.view;
          return (
            <button
              key={item.view}
              onClick={() => setView(item.view)}
              className={`btn-icon ${active ? 'active' : ''}`}
              style={{
                width: 40, height: 40, borderRadius: 10,
                position: 'relative',
              }}
              title={`${item.label} (${item.key})`}
            >
              <Icon size={16} />
              {active && (
                <div style={{
                  position: 'absolute', bottom: 2, left: '50%',
                  transform: 'translateX(-50%)',
                  width: 4, height: 4, borderRadius: '50%',
                  background: 'var(--cyan-neural)',
                }} />
              )}
            </button>
          );
        })}

        {/* Divider */}
        <div style={{ width: 1, height: 24, background: 'var(--border-dim)', margin: '0 4px' }} />

        {/* Quick actions */}
        <button
          onClick={() => setShowNewModal(true)}
          className="btn-icon"
          title="New Thought (N)"
          style={{ width: 40, height: 40, borderRadius: 10 }}
        >
          <Plus size={16} />
        </button>

        <button
          onClick={toggleSearch}
          className="btn-icon"
          title="Search (/)"
          style={{ width: 40, height: 40, borderRadius: 10 }}
        >
          <Search size={16} />
        </button>

        <button
          onClick={toggleObserverMode}
          className={`btn-icon ${ui.observerMode ? 'active' : ''}`}
          title="Observer Mode (O)"
          style={{ width: 40, height: 40, borderRadius: 10 }}
        >
          <Eye size={16} />
        </button>

        <button
          onClick={toggleDeepWorkMode}
          className={`btn-icon ${ui.deepWorkMode ? 'active' : ''}`}
          title="Deep Work (D)"
          style={{ width: 40, height: 40, borderRadius: 10 }}
        >
          <Moon size={16} />
        </button>
      </div>

      {showNewModal && <NewEntityModal onClose={() => setShowNewModal(false)} />}
    </>
  );
}
