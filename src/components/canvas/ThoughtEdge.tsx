'use client';
import React, { memo } from 'react';
import { EdgeProps, getBezierPath, EdgeLabelRenderer } from '@xyflow/react';
import { RELATIONSHIP_CONFIG } from '@/lib/constants';
import type { RelationshipType } from '@/lib/types';

interface ThoughtEdgeData {
  relationship: RelationshipType;
  label?: string;
  strength: number;
  animated: boolean;
}

const ThoughtEdge = memo(({
  id,
  sourceX, sourceY, targetX, targetY,
  sourcePosition, targetPosition,
  data, selected,
}: EdgeProps) => {
  const edgeData = data as unknown as ThoughtEdgeData;
  const config = RELATIONSHIP_CONFIG[edgeData?.relationship ?? 'related_to'];
  const strength = edgeData?.strength ?? 1;

  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX, sourceY, targetX, targetY,
    sourcePosition, targetPosition,
    curvature: 0.3,
  });

  const strokeWidth = 0.8 + (strength / 10) * 2;
  const opacity = selected ? 1 : 0.5 + (strength / 10) * 0.4;
  const color = config?.color ?? '#4361ee';

  return (
    <>
      {/* Glow layer */}
      <path
        id={`${id}-glow`}
        style={{
          stroke: color,
          strokeWidth: strokeWidth + 4,
          fill: 'none',
          opacity: selected ? 0.15 : 0.05,
          filter: `blur(3px)`,
        }}
        d={edgePath}
      />

      {/* Main edge */}
      <path
        id={id}
        style={{
          stroke: color,
          strokeWidth,
          fill: 'none',
          opacity,
          strokeDasharray: edgeData?.animated ? '6 3' : undefined,
          animation: edgeData?.animated ? 'dash 2s linear infinite' : undefined,
        }}
        d={edgePath}
        markerEnd={`url(#arrow-${id})`}
      />

      {/* Arrow head */}
      <defs>
        <marker
          id={`arrow-${id}`}
          markerWidth="6"
          markerHeight="6"
          refX="5"
          refY="3"
          orient="auto"
        >
          <path d="M0,0 L0,6 L6,3 z" fill={color} opacity={opacity} />
        </marker>
        {edgeData?.animated && (
          <style>{`
            @keyframes dash {
              to { stroke-dashoffset: -18; }
            }
          `}</style>
        )}
      </defs>

      {/* Label */}
      {(selected || strength >= 6) && edgeData?.label && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
              pointerEvents: 'all',
              zIndex: 1000,
            }}
          >
            <div
              style={{
                background: 'rgba(8,11,16,0.9)',
                border: `1px solid ${color}40`,
                borderRadius: 4,
                padding: '2px 8px',
                fontSize: 10,
                color: color,
                fontFamily: 'var(--font-mono)',
                fontWeight: 500,
                whiteSpace: 'nowrap',
                backdropFilter: 'blur(8px)',
              }}
            >
              {edgeData.label}
            </div>
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
});

ThoughtEdge.displayName = 'ThoughtEdge';
export default ThoughtEdge;
