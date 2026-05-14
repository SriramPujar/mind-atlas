'use client';
import React, { useState, useEffect, useRef } from 'react';
import { Search, X, Hash, Layers, Zap } from 'lucide-react';
import { useMindStore, useActiveProjectEntities } from '@/store/mindStore';
import { NODE_TYPE_CONFIG, LAYER_COLORS } from '@/lib/constants';
import { truncate } from '@/lib/utils';

export default function SearchOverlay() {
  const [query, setQuery] = useState('');
  const toggleSearch = useMindStore(s => s.toggleSearch);
  const openDetailPanel = useMindStore(s => s.openDetailPanel);
  const entities = useActiveProjectEntities();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') toggleSearch();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [toggleSearch]);

  const results = query.trim().length > 0
    ? entities.filter(e => {
        const q = query.toLowerCase();
        return (
          e.title.toLowerCase().includes(q) ||
          e.content.toLowerCase().includes(q) ||
          e.tags.some(t => t.toLowerCase().includes(q)) ||
          e.type.toLowerCase().includes(q) ||
          e.layer.toLowerCase().includes(q)
        );
      }).slice(0, 12)
    : entities.slice(0, 8);

  const handleSelect = (id: string) => {
    openDetailPanel(id);
    toggleSearch();
  };

  return (
    <div
      className="search-overlay"
      onClick={(e) => { if (e.target === e.currentTarget) toggleSearch(); }}
    >
      <div
        className="animate-scale-in"
        style={{
          width: '100%',
          maxWidth: 620,
          margin: '0 16px',
        }}
      >
        {/* Search Input */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12,
          background: 'rgba(13,17,23,0.98)',
          border: '1px solid var(--border-active)',
          borderRadius: 12,
          padding: '14px 18px',
          boxShadow: '0 0 0 1px rgba(0,212,255,0.1), 0 24px 80px rgba(0,0,0,0.8)',
        }}>
          <Search size={18} color="var(--cyan-neural)" />
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search thoughts, concepts, layers, tags..."
            style={{
              flex: 1, background: 'transparent', border: 'none',
              outline: 'none', fontSize: 16,
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-body)',
            }}
          />
          {query && (
            <button onClick={() => setQuery('')} className="btn-icon">
              <X size={14} />
            </button>
          )}
          <div style={{
            fontSize: 11, color: 'var(--text-muted)',
            fontFamily: 'var(--font-mono)',
            background: 'var(--bg-elevated)',
            padding: '3px 8px', borderRadius: 4,
          }}>
            ESC
          </div>
        </div>

        {/* Results */}
        {results.length > 0 && (
          <div style={{
            background: 'rgba(8,11,16,0.98)',
            border: '1px solid var(--border-dim)',
            borderTop: 'none',
            borderRadius: '0 0 12px 12px',
            overflow: 'hidden',
            boxShadow: '0 24px 60px rgba(0,0,0,0.8)',
          }}>
            {!query && (
              <div style={{ padding: '8px 18px 4px', fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.08em' }}>
                RECENT ENTITIES
              </div>
            )}
            {results.map((e, i) => {
              const cfg = NODE_TYPE_CONFIG[e.type];
              const layerColor = LAYER_COLORS[e.layer] ?? '#4361ee';
              return (
                <button
                  key={e.id}
                  onClick={() => handleSelect(e.id)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    width: '100%', padding: '12px 18px',
                    border: 'none', background: 'transparent',
                    color: 'var(--text-primary)', cursor: 'pointer',
                    borderBottom: i < results.length - 1 ? '1px solid var(--border-dim)' : 'none',
                    textAlign: 'left', transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={ev => (ev.currentTarget as HTMLElement).style.background = 'var(--bg-elevated)'}
                  onMouseLeave={ev => (ev.currentTarget as HTMLElement).style.background = 'transparent'}
                >
                  {/* Type icon */}
                  <div style={{
                    width: 32, height: 32, borderRadius: 8,
                    background: cfg.bgColor,
                    border: `1px solid ${cfg.borderColor}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 14, color: cfg.color, flexShrink: 0,
                  }}>
                    {cfg.icon}
                  </div>

                  <div style={{ flex: 1, overflow: 'hidden' }}>
                    <div style={{ fontSize: 14, fontWeight: 500, fontFamily: 'var(--font-display)', marginBottom: 2 }}>
                      {e.title}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 11, color: cfg.color, fontFamily: 'var(--font-mono)' }}>
                        {cfg.label}
                      </span>
                      <span style={{ width: 3, height: 3, borderRadius: '50%', background: 'var(--text-muted)', display: 'inline-block' }} />
                      <span style={{ fontSize: 11, color: layerColor }}>
                        {e.layer}
                      </span>
                      {e.tags.slice(0, 2).map(t => (
                        <span key={t} style={{ fontSize: 10, color: 'var(--text-muted)' }}>#{t}</span>
                      ))}
                    </div>
                  </div>

                  <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', flexShrink: 0 }}>
                    {e.connectionCount} links
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {query && results.length === 0 && (
          <div style={{
            background: 'rgba(8,11,16,0.98)',
            border: '1px solid var(--border-dim)',
            borderTop: 'none',
            borderRadius: '0 0 12px 12px',
            padding: '24px 18px',
            textAlign: 'center',
            color: 'var(--text-muted)',
            fontSize: 13,
          }}>
            No thought entities found for "{query}"
          </div>
        )}

        {/* Hints */}
        <div style={{
          display: 'flex', gap: 16, marginTop: 8, padding: '0 4px',
          fontSize: 11, color: 'var(--text-muted)',
        }}>
          <span>↵ open</span>
          <span>↑↓ navigate</span>
          <span>ESC close</span>
        </div>
      </div>
    </div>
  );
}
