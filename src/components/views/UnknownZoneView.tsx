'use client';
import React, { useState } from 'react';
import { HelpCircle, Plus, Zap, GitBranch } from 'lucide-react';
import { useMindStore, useActiveProjectEntities, useActiveProjectConnections } from '@/store/mindStore';
import { NODE_TYPE_CONFIG, RELATIONSHIP_CONFIG } from '@/lib/constants';
import { formatRelativeTime } from '@/lib/utils';

export default function UnknownZoneView() {
  const entities = useActiveProjectEntities();
  const connections = useActiveProjectConnections();
  const openDetailPanel = useMindStore(s => s.openDetailPanel);

  const unknowns = entities.filter(e => e.type === 'question' || e.type === 'contradiction');
  const contradictions = connections.filter(
    c => c.relationship === 'contradiction_of' || c.relationship === 'opposes'
  );

  return (
    <div style={{ width: '100%', height: '100%', overflowY: 'auto', padding: '32px 0' }}>
      <div style={{ maxWidth: 760, margin: '0 auto', padding: '0 24px' }}>
        <div style={{ marginBottom: 40 }}>
          <div className="section-label" style={{ marginBottom: 8 }}>MYSTERY ARCHIVE</div>
          <h1 style={{ fontSize: 28, fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginBottom: 6 }}>
            The Unknown Zone
          </h1>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.6 }}>
            Unanswered questions, paradoxes, and contradictions. Uncertainty is sacred here.
          </p>
        </div>

        {/* Open Questions */}
        <Section title="OPEN QUESTIONS" count={unknowns.filter(e => e.type === 'question').length} color="var(--gold-muted)">
          {unknowns.filter(e => e.type === 'question').map(e => {
            const cfg = NODE_TYPE_CONFIG[e.type];
            return (
              <div
                key={e.id}
                onClick={() => openDetailPanel(e.id)}
                style={{
                  padding: '16px', borderRadius: 10,
                  background: 'rgba(201,168,76,0.05)',
                  border: '1px solid rgba(201,168,76,0.2)',
                  cursor: 'pointer', marginBottom: 10,
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={ev => { (ev.currentTarget as HTMLElement).style.borderColor = 'rgba(201,168,76,0.5)'; }}
                onMouseLeave={ev => { (ev.currentTarget as HTMLElement).style.borderColor = 'rgba(201,168,76,0.2)'; }}
              >
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <span style={{ fontSize: 18, color: '#c9a84c', flexShrink: 0, marginTop: 2 }}>?</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4, fontFamily: 'var(--font-display)' }}>
                      {e.title}
                    </div>
                    {e.content && (
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 6 }}>
                        {e.content.slice(0, 150)}{e.content.length > 150 ? '…' : ''}
                      </div>
                    )}
                    <div style={{ display: 'flex', gap: 8, fontSize: 11, color: 'var(--text-muted)' }}>
                      <span>{e.layer}</span>
                      <span>·</span>
                      <span>{formatRelativeTime(e.createdAt)}</span>
                      <span>·</span>
                      <span>{e.connectionCount} connections</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          {unknowns.filter(e => e.type === 'question').length === 0 && (
            <EmptyState icon="?" label="No open questions. Add one with type 'Question'." />
          )}
        </Section>

        {/* Contradictions */}
        <Section title="CONTRADICTIONS & PARADOXES" count={unknowns.filter(e => e.type === 'contradiction').length} color="#ef233c">
          {unknowns.filter(e => e.type === 'contradiction').map(e => {
            return (
              <div
                key={e.id}
                onClick={() => openDetailPanel(e.id)}
                style={{
                  padding: '16px', borderRadius: 10,
                  background: 'rgba(239,35,60,0.05)',
                  border: '1px solid rgba(239,35,60,0.2)',
                  cursor: 'pointer', marginBottom: 10,
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={ev => { (ev.currentTarget as HTMLElement).style.borderColor = 'rgba(239,35,60,0.5)'; }}
                onMouseLeave={ev => { (ev.currentTarget as HTMLElement).style.borderColor = 'rgba(239,35,60,0.2)'; }}
              >
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <span style={{ fontSize: 18, color: '#ef233c', flexShrink: 0, marginTop: 2 }}>⚡</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4, fontFamily: 'var(--font-display)' }}>
                      {e.title}
                    </div>
                    {e.content && (
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 6 }}>
                        {e.content.slice(0, 150)}{e.content.length > 150 ? '…' : ''}
                      </div>
                    )}
                    <div style={{ display: 'flex', gap: 8, fontSize: 11, color: 'var(--text-muted)' }}>
                      <span>{e.layer}</span>
                      <span>·</span>
                      <span>{formatRelativeTime(e.createdAt)}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          {unknowns.filter(e => e.type === 'contradiction').length === 0 && (
            <EmptyState icon="⚡" label="No contradictions logged. Embrace paradox." />
          )}
        </Section>

        {/* Opposing Connections */}
        {contradictions.length > 0 && (
          <Section title="CONFLICTING CONNECTIONS" count={contradictions.length} color="#ff6b35">
            {contradictions.map(conn => {
              const src = entities.find(e => e.id === conn.sourceId);
              const tgt = entities.find(e => e.id === conn.targetId);
              if (!src || !tgt) return null;
              const relCfg = RELATIONSHIP_CONFIG[conn.relationship];
              return (
                <div
                  key={conn.id}
                  style={{
                    padding: '14px 16px', borderRadius: 10,
                    background: 'rgba(255,107,53,0.04)',
                    border: '1px solid rgba(255,107,53,0.2)',
                    marginBottom: 10,
                    display: 'flex', alignItems: 'center', gap: 12,
                  }}
                >
                  <div
                    onClick={() => openDetailPanel(src.id)}
                    style={{ flex: 1, cursor: 'pointer', fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 }}
                  >
                    {src.title}
                  </div>
                  <div style={{
                    padding: '3px 10px', borderRadius: 99, fontSize: 10,
                    border: `1px solid ${relCfg.color}50`,
                    color: relCfg.color, background: `${relCfg.color}10`,
                    fontFamily: 'var(--font-mono)', flexShrink: 0,
                  }}>
                    {conn.relationship.replace(/_/g, ' ')}
                  </div>
                  <div
                    onClick={() => openDetailPanel(tgt.id)}
                    style={{ flex: 1, cursor: 'pointer', fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500, textAlign: 'right' }}
                  >
                    {tgt.title}
                  </div>
                </div>
              );
            })}
          </Section>
        )}
      </div>
    </div>
  );
}

function Section({ title, count, color, children }: { title: string; count: number; color: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 36 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
        <span className="section-label" style={{ color }}>{title}</span>
        <span style={{ fontSize: 11, color, fontFamily: 'var(--font-mono)', background: `${color}15`, padding: '1px 8px', borderRadius: 99, border: `1px solid ${color}30` }}>{count}</span>
      </div>
      {children}
    </div>
  );
}

function EmptyState({ icon, label }: { icon: string; label: string }) {
  return (
    <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13, border: '1px dashed var(--border-dim)', borderRadius: 10 }}>
      <div style={{ fontSize: 24, marginBottom: 8 }}>{icon}</div>
      {label}
    </div>
  );
}
