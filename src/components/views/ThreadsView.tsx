'use client';
import React from 'react';
import { GitBranch, ArrowRight } from 'lucide-react';
import { useMindStore, useActiveProjectEntities, useActiveProjectConnections } from '@/store/mindStore';
import { NODE_TYPE_CONFIG, RELATIONSHIP_CONFIG, LAYER_COLORS } from '@/lib/constants';

export default function ThreadsView() {
  const entities = useActiveProjectEntities();
  const connections = useActiveProjectConnections();
  const openDetailPanel = useMindStore(s => s.openDetailPanel);

  const threads = Object.entries(
    connections.reduce((acc, conn) => {
      if (!acc[conn.relationship]) acc[conn.relationship] = [];
      acc[conn.relationship].push(conn);
      return acc;
    }, {} as Record<string, typeof connections>)
  ).sort((a, b) => b[1].length - a[1].length);

  return (
    <div style={{ width: '100%', height: '100%', overflowY: 'auto', padding: '32px 0' }}>
      <div style={{ maxWidth: 780, margin: '0 auto', padding: '0 24px' }}>
        <div style={{ marginBottom: 40 }}>
          <div className="section-label" style={{ marginBottom: 8 }}>INVESTIGATION BOARD</div>
          <h1 style={{ fontSize: 28, fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginBottom: 6 }}>
            Detective Threads
          </h1>
          <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>
            Follow causal chains, symbolic links, and transformations between ideas.
          </p>
        </div>

        {threads.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 24px', border: '1px dashed var(--border-dim)', borderRadius: 12 }}>
            <GitBranch size={32} color="var(--text-muted)" style={{ margin: '0 auto 12px', display: 'block', opacity: 0.5 }} />
            <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>No threads yet</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Connect thought entities in the canvas to build investigation threads.</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {threads.map(([rel, conns]) => {
              const relCfg = RELATIONSHIP_CONFIG[rel as keyof typeof RELATIONSHIP_CONFIG];
              return (
                <div key={rel} style={{ padding: '20px', borderRadius: 12, background: 'var(--bg-elevated)', border: `1px solid ${relCfg?.color ?? '#4361ee'}25` }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: relCfg?.color ?? '#4361ee', boxShadow: `0 0 8px ${relCfg?.color ?? '#4361ee'}60` }} />
                    <span style={{ fontSize: 12, fontWeight: 700, fontFamily: 'var(--font-mono)', color: relCfg?.color ?? '#4361ee', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                      {rel.replace(/_/g, ' ')}
                    </span>
                    <span style={{ fontSize: 11, color: relCfg?.color ?? '#4361ee', background: `${relCfg?.color ?? '#4361ee'}15`, padding: '2px 8px', borderRadius: 99, fontFamily: 'var(--font-mono)' }}>
                      {conns.length}
                    </span>
                    {relCfg?.description && <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>— {relCfg.description}</span>}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {conns.map(conn => {
                      const src = entities.find(e => e.id === conn.sourceId);
                      const tgt = entities.find(e => e.id === conn.targetId);
                      if (!src || !tgt) return null;
                      const srcCfg = NODE_TYPE_CONFIG[src.type];
                      const tgtCfg = NODE_TYPE_CONFIG[tgt.type];
                      return (
                        <div key={conn.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 8, background: 'var(--bg-surface)', border: '1px solid var(--border-dim)' }}>
                          <button onClick={() => openDetailPanel(src.id)} style={{ flex: 1, padding: '6px 10px', borderRadius: 6, background: srcCfg.bgColor, border: `1px solid ${srcCfg.borderColor}`, cursor: 'pointer', textAlign: 'left' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <span style={{ color: srcCfg.color, fontSize: 12 }}>{srcCfg.icon}</span>
                              <span style={{ fontSize: 12, color: 'var(--text-primary)', fontWeight: 500 }}>{src.title.slice(0, 36)}{src.title.length > 36 ? '…' : ''}</span>
                            </div>
                            <div style={{ fontSize: 10, color: LAYER_COLORS[src.layer] ?? 'var(--text-muted)', marginTop: 2, paddingLeft: 18 }}>{src.layer}</div>
                          </button>
                          <ArrowRight size={14} color={relCfg?.color ?? '#4361ee'} style={{ flexShrink: 0 }} />
                          <button onClick={() => openDetailPanel(tgt.id)} style={{ flex: 1, padding: '6px 10px', borderRadius: 6, background: tgtCfg.bgColor, border: `1px solid ${tgtCfg.borderColor}`, cursor: 'pointer', textAlign: 'left' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <span style={{ color: tgtCfg.color, fontSize: 12 }}>{tgtCfg.icon}</span>
                              <span style={{ fontSize: 12, color: 'var(--text-primary)', fontWeight: 500 }}>{tgt.title.slice(0, 36)}{tgt.title.length > 36 ? '…' : ''}</span>
                            </div>
                            <div style={{ fontSize: 10, color: LAYER_COLORS[tgt.layer] ?? 'var(--text-muted)', marginTop: 2, paddingLeft: 18 }}>{tgt.layer}</div>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
