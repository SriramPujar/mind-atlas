'use client';
import React, { useMemo } from 'react';
import { useMindStore, useActiveProjectEntities, useActiveProjectConnections } from '@/store/mindStore';
import { NODE_TYPE_CONFIG, LAYER_COLORS, EMOTION_CONFIG, RELATIONSHIP_CONFIG } from '@/lib/constants';
import { computePatterns } from '@/lib/utils';

export default function PatternsView() {
  const entities = useActiveProjectEntities();
  const connections = useActiveProjectConnections();

  const { typeCounts, layerCounts, emotionCounts, tagCounts } = useMemo(
    () => computePatterns(entities), [entities]
  );

  const relationshipCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const c of connections) counts[c.relationship] = (counts[c.relationship] ?? 0) + 1;
    return counts;
  }, [connections]);

  const topTags = Object.entries(tagCounts).sort((a, b) => b[1] - a[1]).slice(0, 16);
  const total = entities.length;
  const totalConns = connections.length;

  return (
    <div style={{ width: '100%', height: '100%', overflowY: 'auto', padding: '32px 0' }}>
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 24px' }}>
        <div style={{ marginBottom: 40 }}>
          <div className="section-label" style={{ marginBottom: 8 }}>ANALYTICAL ENGINE</div>
          <h1 style={{ fontSize: 28, fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginBottom: 6 }}>
            Pattern Discovery
          </h1>
          <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>Emergent patterns in your research. Connections reveal themselves through repetition.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 32 }}>
          {[
            { label: 'Entities', value: total, color: 'var(--cyan-neural)' },
            { label: 'Connections', value: totalConns, color: 'var(--violet-soft)' },
            { label: 'Unique Tags', value: Object.keys(tagCounts).length, color: 'var(--gold-muted)' },
            { label: 'Avg Links', value: total > 0 ? (totalConns * 2 / total).toFixed(1) : '0', color: '#06d6a0' },
          ].map(s => (
            <div key={s.label} style={{ padding: '16px', borderRadius: 10, background: 'var(--bg-elevated)', border: '1px solid var(--border-dim)', textAlign: 'center' }}>
              <div style={{ fontSize: 28, fontWeight: 700, fontFamily: 'var(--font-display)', color: s.color, marginBottom: 4 }}>{s.value}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.label}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <ChartCard title="THOUGHT TYPES" subtitle="Distribution of entity types">
            {Object.entries(typeCounts).sort((a, b) => b[1] - a[1]).map(([type, count]) => {
              const cfg = NODE_TYPE_CONFIG[type as keyof typeof NODE_TYPE_CONFIG];
              return <BarRow key={type} icon={cfg?.icon} label={cfg?.label ?? type} value={count} pct={Math.round(count / total * 100)} color={cfg?.color ?? '#4361ee'} />;
            })}
          </ChartCard>
          <ChartCard title="MIND LAYERS" subtitle="Research depth by layer">
            {Object.entries(layerCounts).sort((a, b) => b[1] - a[1]).map(([layer, count]) => {
              const color = LAYER_COLORS[layer] ?? '#4361ee';
              return <BarRow key={layer} label={layer.charAt(0).toUpperCase() + layer.slice(1)} value={count} pct={Math.round(count / total * 100)} color={color} />;
            })}
          </ChartCard>
          <ChartCard title="EMOTIONAL FIELD" subtitle="Emotional states in research">
            {Object.entries(emotionCounts).sort((a, b) => b[1] - a[1]).map(([em, count]) => {
              const cfg = EMOTION_CONFIG[em as keyof typeof EMOTION_CONFIG];
              return <BarRow key={em} icon={cfg?.emoji} label={em} value={count} pct={Math.round(count / total * 100)} color={cfg?.color ?? '#4361ee'} />;
            })}
          </ChartCard>
          <ChartCard title="RELATIONSHIPS" subtitle="How ideas connect">
            {Object.entries(relationshipCounts).sort((a, b) => b[1] - a[1]).map(([rel, count]) => {
              const cfg = RELATIONSHIP_CONFIG[rel as keyof typeof RELATIONSHIP_CONFIG];
              return <BarRow key={rel} label={rel.replace(/_/g, ' ')} value={count} pct={totalConns > 0 ? Math.round(count / totalConns * 100) : 0} color={cfg?.color ?? '#4361ee'} />;
            })}
          </ChartCard>
        </div>

        {topTags.length > 0 && (
          <div style={{ marginTop: 20 }}>
            <ChartCard title="CONCEPT FREQUENCY" subtitle="Most researched ideas">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {topTags.map(([tag, count]) => (
                  <div key={tag} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '5px 12px', borderRadius: 99, background: 'var(--bg-surface)', border: '1px solid var(--border-visible)', fontSize: 12 }}>
                    <span style={{ color: 'var(--text-secondary)' }}>#{tag}</span>
                    <span style={{ fontSize: 10, color: 'var(--cyan-neural)', fontFamily: 'var(--font-mono)', background: 'rgba(0,212,255,0.1)', padding: '1px 6px', borderRadius: 4 }}>{count}</span>
                  </div>
                ))}
              </div>
            </ChartCard>
          </div>
        )}
      </div>
    </div>
  );
}

function ChartCard({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div style={{ padding: '20px', borderRadius: 12, background: 'var(--bg-elevated)', border: '1px solid var(--border-dim)' }}>
      <div className="section-label" style={{ marginBottom: 2 }}>{title}</div>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 14 }}>{subtitle}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>{children}</div>
    </div>
  );
}

function BarRow({ icon, label, value, pct, color }: { icon?: string; label: string; value: number; pct: number; color: string }) {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
        {icon && <span style={{ fontSize: 12 }}>{icon}</span>}
        <span style={{ fontSize: 12, color: 'var(--text-secondary)', flex: 1 }}>{label}</span>
        <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color }}>{value}</span>
      </div>
      <div style={{ height: 4, borderRadius: 2, background: 'var(--bg-surface)', overflow: 'hidden' }}>
        <div style={{ height: '100%', borderRadius: 2, width: `${pct}%`, background: `linear-gradient(90deg, ${color}, ${color}88)`, boxShadow: `0 0 6px ${color}60` }} />
      </div>
    </div>
  );
}
