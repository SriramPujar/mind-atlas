'use client';
import React, { useMemo } from 'react';
import { useMindStore, useActiveProjectEntities } from '@/store/mindStore';
import { NODE_TYPE_CONFIG, LAYER_COLORS, EMOTION_CONFIG } from '@/lib/constants';
import { formatDate, formatRelativeTime } from '@/lib/utils';
import { Clock, GitCommit } from 'lucide-react';

export default function TimelineView() {
  const entities = useActiveProjectEntities();
  const openDetailPanel = useMindStore(s => s.openDetailPanel);

  const sorted = useMemo(() =>
    [...entities].sort((a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ), [entities]
  );

  // Group by date
  const grouped = useMemo(() => {
    const map = new Map<string, typeof sorted>();
    for (const e of sorted) {
      const day = formatDate(e.createdAt);
      if (!map.has(day)) map.set(day, []);
      map.get(day)!.push(e);
    }
    return map;
  }, [sorted]);

  return (
    <div style={{
      width: '100%', height: '100%', overflowY: 'auto',
      padding: '32px 0',
    }}>
      <div style={{ maxWidth: 680, margin: '0 auto', padding: '0 24px' }}>
        {/* Header */}
        <div style={{ marginBottom: 40 }}>
          <div className="section-label" style={{ marginBottom: 8 }}>TEMPORAL MAP</div>
          <h1 style={{
            fontSize: 28, fontWeight: 700, fontFamily: 'var(--font-display)',
            color: 'var(--text-primary)', marginBottom: 6,
          }}>
            Thought Timeline
          </h1>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.6 }}>
            Your intellectual evolution, chronologically. Watch beliefs transform.
          </p>
        </div>

        {/* Timeline */}
        <div style={{ position: 'relative' }}>
          {/* Vertical line */}
          <div style={{
            position: 'absolute', left: 16, top: 0, bottom: 0, width: 1,
            background: 'linear-gradient(to bottom, var(--cyan-neural), var(--violet-soft), transparent)',
            opacity: 0.3,
          }} />

          {Array.from(grouped.entries()).map(([date, items]) => (
            <div key={date} style={{ marginBottom: 36 }}>
              {/* Date marker */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: 12,
                marginBottom: 16,
              }}>
                <div style={{
                  width: 32, height: 32, borderRadius: '50%',
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border-visible)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0, zIndex: 1,
                }}>
                  <Clock size={12} color="var(--cyan-neural)" />
                </div>
                <div style={{
                  fontSize: 12, fontFamily: 'var(--font-mono)',
                  color: 'var(--cyan-neural)', fontWeight: 600,
                  letterSpacing: '0.06em',
                }}>
                  {date}
                </div>
                <div style={{
                  flex: 1, height: 1,
                  background: 'var(--border-dim)',
                }} />
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  {items.length} thought{items.length !== 1 ? 's' : ''}
                </span>
              </div>

              {/* Items */}
              <div style={{ paddingLeft: 48, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {items.map(e => {
                  const cfg = NODE_TYPE_CONFIG[e.type];
                  const layerColor = LAYER_COLORS[e.layer] ?? '#4361ee';
                  return (
                    <div
                      key={e.id}
                      onClick={() => openDetailPanel(e.id)}
                      style={{
                        padding: '14px 16px', borderRadius: 10,
                        background: cfg.bgColor,
                        border: `1px solid ${cfg.borderColor}`,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        position: 'relative',
                      }}
                      onMouseEnter={ev => {
                        (ev.currentTarget as HTMLElement).style.transform = 'translateX(4px)';
                        (ev.currentTarget as HTMLElement).style.boxShadow = `0 4px 24px ${cfg.color}18`;
                      }}
                      onMouseLeave={ev => {
                        (ev.currentTarget as HTMLElement).style.transform = 'translateX(0)';
                        (ev.currentTarget as HTMLElement).style.boxShadow = 'none';
                      }}
                    >
                      {/* Connector dot */}
                      <div style={{
                        position: 'absolute', left: -24, top: '50%',
                        transform: 'translateY(-50%)',
                        width: 8, height: 8, borderRadius: '50%',
                        background: cfg.color,
                        boxShadow: `0 0 8px ${cfg.color}60`,
                      }} />

                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                        <span style={{ fontSize: 16, color: cfg.color, flexShrink: 0 }}>{cfg.icon}</span>
                        <div style={{ flex: 1 }}>
                          <div style={{
                            fontSize: 14, fontWeight: 600, fontFamily: 'var(--font-display)',
                            color: 'var(--text-primary)', marginBottom: 4,
                          }}>
                            {e.title}
                          </div>
                          {e.content && (
                            <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 6 }}>
                              {e.content.slice(0, 120)}{e.content.length > 120 ? '…' : ''}
                            </div>
                          )}
                          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                            <span style={{
                              fontSize: 10, color: cfg.color,
                              fontFamily: 'var(--font-mono)', fontWeight: 600,
                            }}>
                              {cfg.label}
                            </span>
                            <span style={{ fontSize: 10, color: layerColor }}>
                              {e.layer}
                            </span>
                            {e.emotions.slice(0, 2).map(em => {
                              const emCfg = EMOTION_CONFIG[em];
                              return (
                                <span key={em} style={{ fontSize: 10, color: emCfg.color }}>
                                  {emCfg.emoji} {em}
                                </span>
                              );
                            })}
                            <span style={{
                              marginLeft: 'auto', fontSize: 11,
                              color: 'var(--text-muted)', fontFamily: 'var(--font-mono)',
                            }}>
                              {formatRelativeTime(e.createdAt)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Version evolution indicator */}
                      {e.versions.length > 0 && (
                        <div style={{
                          marginTop: 8, paddingTop: 8,
                          borderTop: '1px solid var(--border-dim)',
                          display: 'flex', alignItems: 'center', gap: 6,
                          fontSize: 11, color: 'var(--text-muted)',
                        }}>
                          <GitCommit size={10} />
                          {e.versions.length} evolution{e.versions.length !== 1 ? 's' : ''} recorded
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
