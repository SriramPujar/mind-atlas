'use client';
import React, { useState, useEffect, useRef } from 'react';
import { X, Send, Zap } from 'lucide-react';
import { useMindStore } from '@/store/mindStore';
import { NODE_TYPE_CONFIG, ALL_TYPES } from '@/lib/constants';
import type { ThoughtEntityType } from '@/lib/types';

export default function ObserverMode() {
  const [text, setText] = useState('');
  const [type, setType] = useState<ThoughtEntityType>('observation');
  const [saved, setSaved] = useState(false);
  const toggleObserverMode = useMindStore(s => s.toggleObserverMode);
  const addCapture = useMindStore(s => s.addCapture);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') toggleObserverMode();
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') handleSave();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [text, type]);

  const handleSave = () => {
    if (!text.trim()) return;
    addCapture(text.trim(), type);
    setText('');
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      textareaRef.current?.focus();
    }, 1200);
  };

  const cfg = NODE_TYPE_CONFIG[type];

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 300,
      background: 'rgba(5,6,8,0.95)',
      backdropFilter: 'blur(12px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      {/* Ambient glow */}
      <div style={{
        position: 'absolute', width: 400, height: 400,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(0,212,255,0.04) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div
        className="animate-scale-in"
        style={{
          width: '100%', maxWidth: 560,
          margin: '0 24px',
        }}
      >
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          marginBottom: 20,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 8, height: 8, borderRadius: '50%',
              background: 'var(--cyan-neural)',
              animation: 'neural-pulse 1.5s ease-in-out infinite',
            }} />
            <span style={{
              fontSize: 11, fontFamily: 'var(--font-mono)',
              color: 'var(--cyan-neural)', letterSpacing: '0.12em',
              textTransform: 'uppercase',
            }}>
              Observer Mode — Quick Capture
            </span>
          </div>
          <button onClick={toggleObserverMode} className="btn-icon">
            <X size={16} />
          </button>
        </div>

        {/* Type selector */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
          {(['observation', 'realization', 'question', 'dream', 'emotion', 'insight'] as ThoughtEntityType[]).map(t => {
            const c = NODE_TYPE_CONFIG[t];
            return (
              <button
                key={t}
                onClick={() => setType(t)}
                style={{
                  padding: '5px 12px', borderRadius: 99,
                  border: `1px solid ${type === t ? c.color : 'var(--border-dim)'}`,
                  background: type === t ? c.bgColor : 'transparent',
                  color: type === t ? c.color : 'var(--text-muted)',
                  fontSize: 12, cursor: 'pointer',
                  fontFamily: 'var(--font-mono)',
                  transition: 'all 0.15s ease',
                }}
              >
                {c.icon} {c.label}
              </button>
            );
          })}
        </div>

        {/* Main input */}
        <div style={{
          background: 'rgba(13,17,23,0.98)',
          border: `1px solid ${cfg.borderColor}`,
          borderRadius: 12,
          overflow: 'hidden',
          boxShadow: `0 0 40px ${cfg.color}08, 0 24px 60px rgba(0,0,0,0.8)`,
          transition: 'border-color 0.2s ease',
        }}>
          <textarea
            ref={textareaRef}
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder={`Capture a ${cfg.label.toLowerCase()}... what are you observing right now?`}
            style={{
              width: '100%', background: 'transparent',
              border: 'none', outline: 'none',
              padding: '20px 20px 12px',
              fontSize: 16, color: 'var(--text-primary)',
              fontFamily: 'var(--font-body)',
              lineHeight: 1.7, resize: 'none',
              minHeight: 140,
            }}
            rows={6}
          />

          {/* Footer */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '10px 16px',
            borderTop: '1px solid var(--border-dim)',
          }}>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              {text.length} chars · ⌘↵ to save · ESC to close
            </span>

            <button
              onClick={handleSave}
              disabled={!text.trim()}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '7px 16px', borderRadius: 8, border: 'none',
                background: saved
                  ? 'rgba(6,214,160,0.15)'
                  : text.trim()
                  ? `linear-gradient(135deg, ${cfg.color}cc, ${cfg.color}88)`
                  : 'var(--bg-elevated)',
                color: saved ? '#06d6a0' : text.trim() ? 'white' : 'var(--text-muted)',
                fontSize: 12, fontWeight: 600, cursor: text.trim() ? 'pointer' : 'not-allowed',
                transition: 'all 0.2s ease',
              }}
            >
              {saved ? '✓ Captured' : <><Send size={12} /> Capture</>}
            </button>
          </div>
        </div>

        <div style={{ marginTop: 12, fontSize: 11, color: 'var(--text-muted)', textAlign: 'center' }}>
          Captures are saved to your Observer Queue and can be promoted to full Thought Entities.
        </div>
      </div>
    </div>
  );
}
