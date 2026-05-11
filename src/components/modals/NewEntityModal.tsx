'use client';
import React, { useState, useEffect } from 'react';
import { X, Plus } from 'lucide-react';
import { useMindStore } from '@/store/mindStore';
import { NODE_TYPE_CONFIG, ALL_TYPES, ALL_EMOTIONS, DEFAULT_LAYERS } from '@/lib/constants';
import type { ThoughtEntityType, MindLayer, EmotionTag } from '@/lib/types';

interface Props { onClose: () => void; }

export default function NewEntityModal({ onClose }: Props) {
  const addEntity = useMindStore(s => s.addEntity);
  const layers = useMindStore(s => s.layers);
  const openDetailPanel = useMindStore(s => s.openDetailPanel);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [type, setType] = useState<ThoughtEntityType>('concept');
  const [layer, setLayer] = useState<MindLayer>('psychological');
  const [tags, setTags] = useState('');
  const [emotions, setEmotions] = useState<EmotionTag[]>([]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const handleCreate = () => {
    if (!title.trim()) return;
    const entity = addEntity({
      title: title.trim(),
      content: content.trim(),
      type, layer,
      tags: tags.split(',').map(t => t.trim()).filter(Boolean),
      emotions,
    });
    openDetailPanel(entity.id);
    onClose();
  };

  const toggleEmotion = (em: EmotionTag) => {
    setEmotions(prev => prev.includes(em) ? prev.filter(e => e !== em) : [...prev, em]);
  };

  const cfg = NODE_TYPE_CONFIG[type];

  return (
    <div
      style={{ position: 'fixed', inset: 0, zIndex: 250, background: 'rgba(5,6,8,0.85)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="animate-scale-in" style={{ width: '100%', maxWidth: 560, margin: '0 24px', background: 'rgba(8,11,16,0.99)', border: '1px solid var(--border-visible)', borderRadius: 16, boxShadow: '0 0 80px rgba(0,212,255,0.06), 0 32px 80px rgba(0,0,0,0.9)', overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ padding: '20px 24px 16px', borderBottom: '1px solid var(--border-dim)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div className="section-label" style={{ marginBottom: 4 }}>NEW THOUGHT ENTITY</div>
            <div style={{ fontSize: 18, fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}>
              What have you discovered?
            </div>
          </div>
          <button onClick={onClose} className="btn-icon"><X size={16} /></button>
        </div>

        {/* Body */}
        <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 16, maxHeight: '70vh', overflowY: 'auto' }}>
          {/* Title */}
          <div>
            <label className="section-label" style={{ display: 'block', marginBottom: 6 }}>TITLE</label>
            <input
              autoFocus
              value={title}
              onChange={e => setTitle(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleCreate(); }}
              placeholder="Name this thought entity..."
              className="input-neural"
              style={{ fontSize: 15, fontWeight: 600, fontFamily: 'var(--font-display)' }}
            />
          </div>

          {/* Type selector */}
          <div>
            <label className="section-label" style={{ display: 'block', marginBottom: 8 }}>TYPE</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {ALL_TYPES.map(t => {
                const c = NODE_TYPE_CONFIG[t];
                const active = type === t;
                return (
                  <button
                    key={t}
                    onClick={() => setType(t)}
                    style={{
                      padding: '5px 12px', borderRadius: 99,
                      border: `1px solid ${active ? c.color : 'var(--border-dim)'}`,
                      background: active ? c.bgColor : 'transparent',
                      color: active ? c.color : 'var(--text-muted)',
                      fontSize: 11, cursor: 'pointer', fontFamily: 'var(--font-mono)',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {c.icon} {c.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Layer selector */}
          <div>
            <label className="section-label" style={{ display: 'block', marginBottom: 8 }}>MIND LAYER</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {layers.map(l => {
                const active = layer === l.id;
                return (
                  <button
                    key={l.id}
                    onClick={() => setLayer(l.id)}
                    style={{
                      padding: '5px 12px', borderRadius: 99,
                      border: `1px solid ${active ? l.color : 'var(--border-dim)'}`,
                      background: active ? `${l.color}15` : 'transparent',
                      color: active ? l.color : 'var(--text-muted)',
                      fontSize: 11, cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {l.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Content */}
          <div>
            <label className="section-label" style={{ display: 'block', marginBottom: 6 }}>CONTENT</label>
            <textarea
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="Describe this thought in depth. What have you observed, understood, or questioned?"
              className="input-neural"
              rows={4}
              style={{ resize: 'vertical', lineHeight: 1.6 }}
            />
          </div>

          {/* Tags */}
          <div>
            <label className="section-label" style={{ display: 'block', marginBottom: 6 }}>TAGS <span style={{ color: 'var(--text-muted)', fontWeight: 400, letterSpacing: 0 }}>(comma-separated)</span></label>
            <input
              value={tags}
              onChange={e => setTags(e.target.value)}
              placeholder="consciousness, ego, awareness, fear..."
              className="input-neural"
            />
          </div>

          {/* Emotions */}
          <div>
            <label className="section-label" style={{ display: 'block', marginBottom: 8 }}>EMOTIONAL FIELD</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {(['clarity','confusion','awe','fear','peace','grief','wonder','resistance','acceptance','joy','emptiness','longing'] as EmotionTag[]).map(em => {
                const active = emotions.includes(em);
                return (
                  <button
                    key={em}
                    onClick={() => toggleEmotion(em)}
                    style={{
                      padding: '4px 10px', borderRadius: 99,
                      border: `1px solid ${active ? 'rgba(0,212,255,0.4)' : 'var(--border-dim)'}`,
                      background: active ? 'rgba(0,212,255,0.08)' : 'transparent',
                      color: active ? 'var(--cyan-neural)' : 'var(--text-muted)',
                      fontSize: 11, cursor: 'pointer', transition: 'all 0.15s ease',
                    }}
                  >
                    {em}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{ padding: '14px 24px', borderTop: '1px solid var(--border-dim)', display: 'flex', gap: 8, justifyContent: 'flex-end', background: 'rgba(5,6,8,0.5)' }}>
          <button className="btn-ghost" onClick={onClose} style={{ fontSize: 13 }}>Cancel</button>
          <button
            className="btn-primary"
            onClick={handleCreate}
            disabled={!title.trim()}
            style={{ fontSize: 13, opacity: title.trim() ? 1 : 0.5 }}
          >
            <Plus size={14} />
            Create Entity
          </button>
        </div>
      </div>
    </div>
  );
}
