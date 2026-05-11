'use client';
import React, { memo, useState } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { Pin, Eye, Link } from 'lucide-react';
import type { ThoughtEntity } from '@/lib/types';
import { NODE_TYPE_CONFIG } from '@/lib/constants';
import { truncate } from '@/lib/utils';
import { useMindStore } from '@/store/mindStore';

interface ThoughtNodeData {
  entity: ThoughtEntity;
}

const ThoughtNode = memo(({ data, selected }: NodeProps) => {
  const nodeData = data as unknown as ThoughtNodeData;
  const { entity } = nodeData;
  const [hovered, setHovered] = useState(false);
  const openDetailPanel = useMindStore(s => s.openDetailPanel);

  const config = NODE_TYPE_CONFIG[entity.type];

  const borderColor = selected
    ? 'rgba(0, 212, 255, 0.7)'
    : hovered
    ? config.borderColor.replace('0.35', '0.6')
    : config.borderColor;

  const shadowStyle = selected
    ? `0 0 0 2px rgba(0,212,255,0.3), 0 0 40px rgba(0,212,255,0.15), 0 8px 32px rgba(0,0,0,0.6)`
    : hovered
    ? `0 0 30px ${config.color}25, 0 8px 32px rgba(0,0,0,0.5)`
    : `0 4px 20px rgba(0,0,0,0.4)`;

  return (
    <>
      <Handle
        type="target"
        position={Position.Left}
        style={{ opacity: hovered || selected ? 1 : 0.3, transition: 'opacity 0.2s' }}
      />

      <div
        className="node-card"
        style={{
          background: config.bgColor,
          border: `1px solid ${borderColor}`,
          boxShadow: shadowStyle,
          transition: 'all 0.25s cubic-bezier(0.4,0,0.2,1)',
          minWidth: 200,
          maxWidth: 280,
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onDoubleClick={() => openDetailPanel(entity.id)}
      >
        {/* Pinned indicator */}
        {entity.pinned && (
          <div style={{ position: 'absolute', top: 8, right: 8 }}>
            <Pin size={10} color={config.color} fill={config.color} />
          </div>
        )}

        {/* Node type badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
          <span
            className="node-type-badge"
            style={{
              background: `${config.color}18`,
              color: config.color,
              border: `1px solid ${config.color}30`,
            }}
          >
            {config.icon} {config.label}
          </span>
        </div>

        {/* Title */}
        <div
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-display)',
            lineHeight: 1.35,
            marginBottom: entity.content ? 6 : 0,
          }}
        >
          {truncate(entity.title, 70)}
        </div>

        {/* Content preview */}
        {entity.content && (
          <div
            style={{
              fontSize: 11,
              color: 'var(--text-secondary)',
              lineHeight: 1.5,
              marginBottom: 8,
            }}
          >
            {truncate(entity.content, 90)}
          </div>
        )}

        {/* Tags */}
        {entity.tags.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 6 }}>
            {entity.tags.slice(0, 3).map(tag => (
              <span key={tag} className="tag-pill" style={{ fontSize: 9, padding: '1px 7px' }}>
                {tag}
              </span>
            ))}
            {entity.tags.length > 3 && (
              <span style={{ fontSize: 9, color: 'var(--text-muted)' }}>+{entity.tags.length - 3}</span>
            )}
          </div>
        )}

        {/* Footer meta */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            borderTop: `1px solid ${config.borderColor}`,
            paddingTop: 6,
            marginTop: 4,
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 10, color: 'var(--text-muted)' }}>
            <Link size={9} />
            {entity.connectionCount}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 10, color: 'var(--text-muted)' }}>
            <Eye size={9} />
            {entity.viewCount}
          </span>
          <span
            style={{
              fontSize: 9,
              color: 'var(--text-muted)',
              fontFamily: 'var(--font-mono)',
              marginLeft: 'auto',
            }}
          >
            {entity.layer}
          </span>
        </div>

        {/* Glow pulse on selected */}
        {selected && (
          <div
            style={{
              position: 'absolute',
              inset: -1,
              borderRadius: 10,
              border: `1px solid ${config.color}`,
              opacity: 0.5,
              pointerEvents: 'none',
              animation: 'neural-pulse 2s ease-in-out infinite',
            }}
          />
        )}
      </div>

      <Handle
        type="source"
        position={Position.Right}
        style={{ opacity: hovered || selected ? 1 : 0.3, transition: 'opacity 0.2s' }}
      />
    </>
  );
});

ThoughtNode.displayName = 'ThoughtNode';
export default ThoughtNode;
