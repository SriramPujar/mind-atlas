'use client';
import React, { useState } from 'react';
import {
  X, Pin, Trash2, Link, Clock, Tag, Layers,
  Heart, Globe, ChevronDown, ChevronUp, Plus,
  Edit3, History, GitBranch
} from 'lucide-react';
import { useMindStore } from '@/store/mindStore';
import {
  NODE_TYPE_CONFIG, RELATIONSHIP_CONFIG, EMOTION_CONFIG,
  LAYER_COLORS, ALL_EMOTIONS, ALL_TYPES, ALL_RELATIONSHIPS, DEFAULT_LAYERS,
} from '@/lib/constants';
import { formatDate, formatRelativeTime, getNodeTypeColor } from '@/lib/utils';

export default function DetailPanel() {
  const ui = useMindStore(s => s.ui);
  const closeDetailPanel = useMindStore(s => s.closeDetailPanel);
  const getEntityById = useMindStore(s => s.getEntityById);
  const getEntityConnections = useMindStore(s => s.getEntityConnections);
  const getConnectedEntities = useMindStore(s => s.getConnectedEntities);
  const updateEntity = useMindStore(s => s.updateEntity);
  const deleteEntity = useMindStore(s => s.deleteEntity);
  const pinEntity = useMindStore(s => s.pinEntity);
  const openDetailPanel = useMindStore(s => s.openDetailPanel);
  const layers = useMindStore(s => s.layers);

  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [showVersions, setShowVersions] = useState(false);
  const [tab, setTab] = useState<'info' | 'connections' | 'history'>('info');

  const entity = ui.selectedNodeId ? getEntityById(ui.selectedNodeId) : null;
  const connections = ui.selectedNodeId ? getEntityConnections(ui.selectedNodeId) : [];
  const connectedEntities = ui.selectedNodeId ? getConnectedEntities(ui.selectedNodeId) : [];

  if (!entity) return null;

  const cfg = NODE_TYPE_CONFIG[entity.type];
  const layerColor = LAYER_COLORS[entity.layer] ?? '#4361ee';

  const startEdit = () => {
    setEditTitle(entity.title);
    setEditContent(entity.content);
    setEditing(true);
  };

  const saveEdit = () => {
    updateEntity(entity.id, { title: editTitle, content: editContent });
    setEditing(false);
  };

  const handleDelete = () => {
    if (confirm('Delete this thought entity? This cannot be undone.')) {
      deleteEntity(entity.id);
    }
  };

  return (
    <div
      className={`detail-drawer ${ui.detailPanelOpen ? 'open' : ''}`}
      style={{ right: 0 }}
    >
      {/* Header */}
      <div style={{
        padding: '16px 20px',
        borderBottom: '1px solid var(--border-dim)',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 10 }}>
          {/* Type badge */}
          <div style={{
            width: 36, height: 36, borderRadius: 8, flexShrink: 0,
            background: cfg.bgColor, border: `1px solid ${cfg.borderColor}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16, color: cfg.color,
          }}>
            {cfg.icon}
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            {editing ? (
              <input
                value={editTitle}
                onChange={e => setEditTitle(e.target.value)}
                className="input-neural"
                style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}
                autoFocus
              />
            ) : (
              <div style={{
                fontSize: 14, fontWeight: 700,
                fontFamily: 'var(--font-display)',
                color: 'var(--text-primary)',
                lineHeight: 1.3,
                marginBottom: 4,
              }}>
                {entity.title}
              </div>
            )}
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <span style={{
                fontSize: 10, color: cfg.color, fontFamily: 'var(--font-mono)',
                fontWeight: 700, letterSpacing: '0.06em',
              }}>
                {cfg.label.toUpperCase()}
              </span>
              <span style={{ color: 'var(--text-muted)', fontSize: 10 }}>·</span>
              <span style={{ fontSize: 10, color: layerColor }}>{entity.layer}</span>
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: 2, flexShrink: 0 }}>
            <button
              onClick={() => pinEntity(entity.id)}
              className="btn-icon"
              style={{ color: entity.pinned ? '#c9a84c' : undefined }}
              title={entity.pinned ? 'Unpin' : 'Pin'}
            >
              <Pin size={14} fill={entity.pinned ? '#c9a84c' : 'none'} />
            </button>
            <button onClick={startEdit} className="btn-icon" title="Edit">
              <Edit3 size={14} />
            </button>
            <button onClick={handleDelete} className="btn-icon" style={{ color: '#ef233c' }} title="Delete">
              <Trash2 size={14} />
            </button>
            <button onClick={closeDetailPanel} className="btn-icon" title="Close">
              <X size={14} />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 2 }}>
          {(['info', 'connections', 'history'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                padding: '5px 12px', borderRadius: 6, border: 'none',
                background: tab === t ? 'var(--bg-elevated)' : 'transparent',
                color: tab === t ? 'var(--text-primary)' : 'var(--text-muted)',
                fontSize: 12, cursor: 'pointer',
                fontWeight: tab === t ? 600 : 400,
                transition: 'all 0.15s ease',
              }}
            >
              {t === 'info' ? 'Info' : t === 'connections' ? `Links (${connections.length})` : `History (${entity.versions.length})`}
            </button>
          ))}
        </div>
      </div>

      {/* Body */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px' }}>

        {/* ── INFO TAB ── */}
        {tab === 'info' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Content */}
            <div>
              <div className="section-label" style={{ marginBottom: 8 }}>CONTENT</div>
              {editing ? (
                <textarea
                  value={editContent}
                  onChange={e => setEditContent(e.target.value)}
                  className="input-neural"
                  rows={8}
                  style={{ resize: 'vertical', lineHeight: 1.6 }}
                />
              ) : (
                <div style={{
                  fontSize: 13, color: 'var(--text-secondary)',
                  lineHeight: 1.7, whiteSpace: 'pre-wrap',
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border-dim)',
                  borderRadius: 8, padding: '12px 14px',
                }}>
                  {entity.content || <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>No content yet. Click edit to add.</span>}
                </div>
              )}
              {editing && (
                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  <button className="btn-primary" onClick={saveEdit} style={{ fontSize: 12, padding: '7px 14px' }}>
                    Save
                  </button>
                  <button className="btn-ghost" onClick={() => setEditing(false)} style={{ fontSize: 12 }}>
                    Cancel
                  </button>
                </div>
              )}
            </div>

            {/* Tags */}
            <div>
              <div className="section-label" style={{ marginBottom: 8 }}>TAGS</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {entity.tags.map(tag => (
                  <span key={tag} className="tag-pill">#{tag}</span>
                ))}
                {entity.tags.length === 0 && (
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', fontStyle: 'italic' }}>No tags</span>
                )}
              </div>
            </div>

            {/* Emotions */}
            {entity.emotions.length > 0 && (
              <div>
                <div className="section-label" style={{ marginBottom: 8 }}>EMOTIONAL FIELD</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {entity.emotions.map(em => {
                    const emCfg = EMOTION_CONFIG[em];
                    return (
                      <div
                        key={em}
                        className="emotion-chip"
                        style={{
                          background: `${emCfg.color}15`,
                          border: `1px solid ${emCfg.color}40`,
                          color: emCfg.color,
                        }}
                      >
                        {emCfg.emoji} {em}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Sources */}
            {entity.sourceLinks.length > 0 && (
              <div>
                <div className="section-label" style={{ marginBottom: 8 }}>SOURCE REFERENCES</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {entity.sourceLinks.map((src, i) => (
                    <div
                      key={i}
                      style={{
                        fontSize: 12, color: 'var(--text-secondary)',
                        padding: '6px 10px', borderRadius: 6,
                        background: 'var(--bg-elevated)',
                        border: '1px solid var(--border-dim)',
                        display: 'flex', alignItems: 'center', gap: 6,
                      }}
                    >
                      <Globe size={11} color="var(--text-muted)" />
                      {src}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Meta */}
            <div style={{
              display: 'grid', gridTemplateColumns: '1fr 1fr',
              gap: 8,
            }}>
              <MetaCard label="Created" value={formatDate(entity.createdAt)} icon={<Clock size={11} />} />
              <MetaCard label="Updated" value={formatRelativeTime(entity.updatedAt)} icon={<Clock size={11} />} />
              <MetaCard label="Connections" value={String(entity.connectionCount)} icon={<Link size={11} />} />
              <MetaCard label="Views" value={String(entity.viewCount)} icon={<Heart size={11} />} />
            </div>
          </div>
        )}

        {/* ── CONNECTIONS TAB ── */}
        {tab === 'connections' && (
          <div>
            {connections.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '32px 0', fontSize: 13 }}>
                No connections yet.<br />
                <span style={{ fontSize: 11 }}>Drag from this node to connect in the canvas.</span>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {connections.map(conn => {
                  const isSource = conn.sourceId === entity.id;
                  const otherId = isSource ? conn.targetId : conn.sourceId;
                  const other = connectedEntities.find(e => e.id === otherId);
                  if (!other) return null;
                  const relCfg = RELATIONSHIP_CONFIG[conn.relationship];
                  const otherCfg = NODE_TYPE_CONFIG[other.type];
                  return (
                    <div
                      key={conn.id}
                      style={{
                        padding: '10px 12px', borderRadius: 8,
                        background: 'var(--bg-elevated)',
                        border: '1px solid var(--border-dim)',
                        cursor: 'pointer', transition: 'all 0.15s ease',
                      }}
                      onClick={() => openDetailPanel(other.id)}
                      onMouseEnter={ev => (ev.currentTarget as HTMLElement).style.borderColor = 'var(--border-visible)'}
                      onMouseLeave={ev => (ev.currentTarget as HTMLElement).style.borderColor = 'var(--border-dim)'}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <span style={{ fontSize: 12, color: otherCfg.color }}>{otherCfg.icon}</span>
                        <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>
                          {other.title}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                          {isSource ? 'this' : other.title}
                        </span>
                        <span
                          style={{
                            fontSize: 10, color: relCfg.color,
                            padding: '1px 7px', borderRadius: 99,
                            border: `1px solid ${relCfg.color}40`,
                            background: `${relCfg.color}10`,
                            fontFamily: 'var(--font-mono)',
                          }}
                        >
                          {conn.relationship.replace(/_/g, ' ')}
                        </span>
                        <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                          {isSource ? other.title : 'this'}
                        </span>
                        <span style={{ marginLeft: 'auto', fontSize: 10, color: 'var(--text-muted)' }}>
                          strength {conn.strength}/10
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ── HISTORY TAB ── */}
        {tab === 'history' && (
          <div>
            {entity.versions.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '32px 0', fontSize: 13 }}>
                No versions yet.<br />
                <span style={{ fontSize: 11 }}>Versions are saved automatically when you edit content.</span>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[...entity.versions].reverse().map((ver, i) => (
                  <div
                    key={ver.id}
                    style={{
                      padding: '10px 12px', borderRadius: 8,
                      background: 'var(--bg-elevated)',
                      border: '1px solid var(--border-dim)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                      <div style={{
                        fontSize: 10, fontFamily: 'var(--font-mono)',
                        color: 'var(--cyan-neural)',
                        background: 'rgba(0,212,255,0.1)',
                        padding: '1px 7px', borderRadius: 4,
                      }}>
                        v{entity.versions.length - i}
                      </div>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        {formatRelativeTime(ver.timestamp)}
                      </span>
                      {ver.note && (
                        <span style={{ fontSize: 11, color: 'var(--text-muted)', fontStyle: 'italic' }}>
                          — {ver.note}
                        </span>
                      )}
                    </div>
                    <div style={{
                      fontSize: 12, color: 'var(--text-secondary)',
                      lineHeight: 1.5, whiteSpace: 'pre-wrap',
                      maxHeight: 80, overflow: 'hidden',
                    }}>
                      {ver.content}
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

function MetaCard({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div style={{
      padding: '8px 10px', borderRadius: 6,
      background: 'var(--bg-elevated)',
      border: '1px solid var(--border-dim)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 3, color: 'var(--text-muted)' }}>
        {icon}
        <span className="section-label">{label}</span>
      </div>
      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
        {value}
      </div>
    </div>
  );
}
