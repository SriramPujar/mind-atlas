'use client';
import React, { useState, Suspense, lazy } from 'react';
import dynamic from 'next/dynamic';
import { useMindStore } from '@/store/mindStore';
import Sidebar from '@/components/layout/Sidebar';
import TopBar from '@/components/layout/TopBar';
import DetailPanel from '@/components/layout/DetailPanel';
import CommanderBar from '@/components/layout/CommanderBar';
import SearchOverlay from '@/components/layout/SearchOverlay';
import ObserverMode from '@/components/observer/ObserverMode';
import TimelineView from '@/components/views/TimelineView';
import PatternsView from '@/components/views/PatternsView';
import JournalView from '@/components/views/JournalView';
import ProjectsView from '@/components/views/ProjectsView';
import UnknownZoneView from '@/components/views/UnknownZoneView';
import NewEntityModal from '@/components/modals/NewEntityModal';
import ParticleBackground from '@/components/canvas/ParticleBackground';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';

// Dynamic import for canvas (React Flow needs browser)
const MindCanvas = dynamic(() => import('@/components/canvas/MindCanvas'), {
  ssr: false,
  loading: () => (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      height: '100%', flexDirection: 'column', gap: 16,
    }}>
      <div style={{
        width: 40, height: 40, borderRadius: '50%',
        border: '2px solid var(--border-dim)',
        borderTop: '2px solid var(--cyan-neural)',
        animation: 'spin 1s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <span style={{ color: 'var(--text-muted)', fontSize: 13, fontFamily: 'var(--font-mono)' }}>
        Initializing canvas...
      </span>
    </div>
  ),
});

export default function MindAtlasApp() {
  const ui = useMindStore(s => s.ui);
  const [showNewModal, setShowNewModal] = useState(false);
  useKeyboardShortcuts(() => setShowNewModal(true));

  const sidebarW = ui.sidebarOpen ? 240 : 56;
  const detailW = ui.detailPanelOpen ? 400 : 0;

  return (
    <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', background: 'var(--bg-void)' }}>
      {/* Ambient particle layer */}
      <ParticleBackground />

      {/* Radial gradient ambience */}
      <div
        className="radial-bg"
        style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 1 }}
      />

      {/* Sidebar */}
      <div style={{ position: 'relative', zIndex: 90 }}>
        <Sidebar />
      </div>

      {/* Top bar */}
      <div style={{ position: 'relative', zIndex: 80 }}>
        <TopBar />
      </div>

      {/* Main content area */}
      <main
        style={{
          position: 'fixed',
          top: 56,
          left: sidebarW,
          right: detailW,
          bottom: 0,
          zIndex: 10,
          transition: 'left 0.3s cubic-bezier(0.4,0,0.2,1), right 0.35s cubic-bezier(0.4,0,0.2,1)',
          overflow: 'hidden',
        }}
      >
        {ui.activeView === 'canvas' && <MindCanvas />}
        {ui.activeView === 'timeline' && <TimelineView />}
        {ui.activeView === 'patterns' && <PatternsView />}
        {ui.activeView === 'journal' && <JournalView />}
        {ui.activeView === 'projects' && <ProjectsView />}
        {ui.activeView === 'unknown' && <UnknownZoneView />}
      </main>

      {/* Commander bar */}
      <div style={{ position: 'relative', zIndex: 100 }}>
        <CommanderBar />
      </div>

      {/* Detail panel drawer */}
      <div style={{ position: 'relative', zIndex: 75 }}>
        <DetailPanel />
      </div>

      {/* Overlays */}
      {ui.searchOpen && <SearchOverlay />}
      {ui.observerMode && <ObserverMode />}
      {showNewModal && <NewEntityModal onClose={() => setShowNewModal(false)} />}

      {/* Deep Work mode vignette */}
      {ui.deepWorkMode && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 5,
            background: 'radial-gradient(ellipse at center, transparent 40%, rgba(5,6,8,0.7) 100%)',
            pointerEvents: 'none',
          }}
        />
      )}
    </div>
  );
}
