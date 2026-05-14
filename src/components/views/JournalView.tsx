'use client';
import React, { useState } from 'react';
import { Plus, BookOpen, Beaker, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { useMindStore, useActiveProjectCaptures, useActiveProjectExperiments } from '@/store/mindStore';
import { EMOTION_CONFIG, ALL_EMOTIONS } from '@/lib/constants';
import { formatDate, formatRelativeTime } from '@/lib/utils';
import type { ThoughtEntityType, EmotionTag } from '@/lib/types';

export default function JournalView() {
  const captures = useActiveProjectCaptures();
  const experiments = useActiveProjectExperiments();
  const deleteCapture = useMindStore(s => s.deleteCapture);
  const promoteCapture = useMindStore(s => s.promoteCapture);
  const addExperiment = useMindStore(s => s.addExperiment);
  const [tab, setTab] = useState<'captures' | 'experiments'>('captures');
  const [showExpForm, setShowExpForm] = useState(false);
  const [expTitle, setExpTitle] = useState('');
  const [expDesc, setExpDesc] = useState('');

  const handleAddExperiment = () => {
    if (!expTitle.trim()) return;
    addExperiment({
      title: expTitle.trim(),
      description: expDesc.trim(),
      startDate: new Date().toISOString(),
      relatedNodeIds: [],
      status: 'active',
    });
    setExpTitle(''); setExpDesc(''); setShowExpForm(false);
  };

  return (
    <div style={{ width: '100%', height: '100%', overflowY: 'auto', padding: '32px 0' }}>
      <div style={{ maxWidth: 720, margin: '0 auto', padding: '0 24px' }}>
        <div style={{ marginBottom: 32 }}>
          <div className="section-label" style={{ marginBottom: 8 }}>RESEARCH JOURNAL</div>
          <h1 style={{ fontSize: 28, fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginBottom: 6 }}>
            Observer Queue & Experiments
          </h1>
          <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>
            Raw captures from Observer Mode and structured self-experiments.
          </p>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 24, background: 'var(--bg-elevated)', borderRadius: 10, padding: 4, width: 'fit-content' }}>
          {(['captures', 'experiments'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                padding: '7px 18px', borderRadius: 7, border: 'none',
                background: tab === t ? 'var(--bg-surface)' : 'transparent',
                color: tab === t ? 'var(--text-primary)' : 'var(--text-muted)',
                fontSize: 13, cursor: 'pointer', fontWeight: tab === t ? 600 : 400,
                transition: 'all 0.15s ease',
                boxShadow: tab === t ? '0 1px 4px rgba(0,0,0,0.3)' : 'none',
              }}
            >
              {t === 'captures' ? `Observer Queue (${captures.length})` : `Experiments (${experiments.length})`}
            </button>
          ))}
        </div>

        {/* CAPTURES TAB */}
        {tab === 'captures' && (
          <div>
            {captures.length === 0 ? (
              <EmptyState
                icon={<BookOpen size={32} color="var(--text-muted)" />}
                title="No captures yet"
                desc="Press O to open Observer Mode and capture a thought instantly."
              />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {captures.map(cap => (
                  <div
                    key={cap.id}
                    style={{
                      padding: '14px 16px', borderRadius: 10,
                      background: cap.converted ? 'var(--bg-elevated)' : 'rgba(0,212,255,0.04)',
                      border: `1px solid ${cap.converted ? 'var(--border-dim)' : 'var(--border-visible)'}`,
                      opacity: cap.converted ? 0.6 : 1,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, color: 'var(--text-primary)', lineHeight: 1.6, marginBottom: 6 }}>
                          {cap.content}
                        </div>
                        <div style={{ display: 'flex', gap: 8, fontSize: 11, color: 'var(--text-muted)', alignItems: 'center' }}>
                          <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--cyan-neural)' }}>{cap.type}</span>
                          <span>·</span>
                          <span>{formatRelativeTime(cap.timestamp)}</span>
                          {cap.converted && <span style={{ color: '#06d6a0' }}>· promoted ✓</span>}
                        </div>
                      </div>
                      {!cap.converted && (
                        <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                          <button
                            onClick={() => promoteCapture(cap.id)}
                            style={{
                              padding: '5px 10px', borderRadius: 6, border: '1px solid var(--border-visible)',
                              background: 'transparent', color: 'var(--cyan-neural)', fontSize: 11,
                              cursor: 'pointer', fontFamily: 'var(--font-mono)',
                            }}
                          >
                            Promote →
                          </button>
                          <button onClick={() => deleteCapture(cap.id)} className="btn-icon" style={{ color: '#ef233c' }}>
                            <Trash2 size={12} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* EXPERIMENTS TAB */}
        {tab === 'experiments' && (
          <div>
            <button
              onClick={() => setShowExpForm(!showExpForm)}
              className="btn-primary"
              style={{ marginBottom: 20, fontSize: 12 }}
            >
              <Plus size={14} />
              New Experiment
            </button>

            {showExpForm && (
              <div style={{ padding: '16px', borderRadius: 10, background: 'var(--bg-elevated)', border: '1px solid var(--border-visible)', marginBottom: 20 }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginBottom: 12, letterSpacing: '0.06em' }}>NEW EXPERIMENT</div>
                <input
                  value={expTitle}
                  onChange={e => setExpTitle(e.target.value)}
                  placeholder="Experiment title (e.g. 7-day dopamine fast)"
                  className="input-neural"
                  style={{ marginBottom: 8 }}
                />
                <textarea
                  value={expDesc}
                  onChange={e => setExpDesc(e.target.value)}
                  placeholder="Describe the experiment, its hypothesis, and what you'll track..."
                  className="input-neural"
                  rows={4}
                  style={{ resize: 'vertical', marginBottom: 10 }}
                />
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn-primary" onClick={handleAddExperiment} style={{ fontSize: 12 }}>Create</button>
                  <button className="btn-ghost" onClick={() => setShowExpForm(false)} style={{ fontSize: 12 }}>Cancel</button>
                </div>
              </div>
            )}

            {experiments.length === 0 ? (
              <EmptyState
                icon={<Beaker size={32} color="var(--text-muted)" />}
                title="No experiments yet"
                desc="Create a structured self-experiment to track consciousness research."
              />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {experiments.map(exp => (
                  <div
                    key={exp.id}
                    style={{
                      padding: '16px', borderRadius: 10,
                      background: 'var(--bg-elevated)',
                      border: '1px solid var(--border-dim)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                      <Beaker size={14} color="#06d6a0" />
                      <span style={{ fontSize: 14, fontWeight: 600, fontFamily: 'var(--font-display)', color: 'var(--text-primary)', flex: 1 }}>{exp.title}</span>
                      <span style={{
                        fontSize: 10, padding: '2px 8px', borderRadius: 99, fontFamily: 'var(--font-mono)',
                        background: exp.status === 'active' ? 'rgba(6,214,160,0.1)' : 'var(--bg-surface)',
                        border: `1px solid ${exp.status === 'active' ? 'rgba(6,214,160,0.3)' : 'var(--border-dim)'}`,
                        color: exp.status === 'active' ? '#06d6a0' : 'var(--text-muted)',
                      }}>
                        {exp.status}
                      </span>
                    </div>
                    {exp.description && (
                      <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 8 }}>{exp.description}</p>
                    )}
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      Started {formatDate(exp.startDate)} · {exp.observations.length} observations
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function EmptyState({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div style={{ textAlign: 'center', padding: '48px 24px', border: '1px dashed var(--border-dim)', borderRadius: 12 }}>
      <div style={{ marginBottom: 12, opacity: 0.5 }}>{icon}</div>
      <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>{title}</div>
      <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{desc}</div>
    </div>
  );
}
