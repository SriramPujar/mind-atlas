'use client';
import React, { useCallback, useMemo } from 'react';
import {
  ReactFlow, Background, Controls, MiniMap,
  BackgroundVariant, type Connection, type Node, type Edge,
  ReactFlowProvider,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useMindStore, useActiveProjectEntities, useActiveProjectConnections } from '@/store/mindStore';
import ThoughtNode from './ThoughtNode';
import ThoughtEdge from './ThoughtEdge';

const nodeTypes = { thought: ThoughtNode };
const edgeTypes = { thought: ThoughtEdge };

function CanvasInner() {
  const allEntities = useActiveProjectEntities();
  const connections = useActiveProjectConnections();
  const addConnection = useMindStore(s => s.addConnection);
  const updateEntityPosition = useMindStore(s => s.updateEntityPosition);
  const openDetailPanel = useMindStore(s => s.openDetailPanel);
  const selectedNodeId = useMindStore(s => s.ui.selectedNodeId);
  const activeLayer = useMindStore(s => s.ui.activeLayer);

  // Filter entities by active layer only (stable, memoized)
  const entities = useMemo(() => {
    if (activeLayer === 'all') return allEntities;
    return allEntities.filter(e => e.layer === activeLayer);
  }, [allEntities, activeLayer]);

  // Convert entities → RF nodes (uncontrolled default nodes)
  const defaultNodes = useMemo<Node[]>(() =>
    entities.map(entity => ({
      id: entity.id,
      type: 'thought',
      position: entity.position,
      data: { entity },
    })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [] // Only compute once on mount; updates come via onNodeDragStop
  );

  // Live nodes for selected state (just pass fresh on selectedNodeId change via key)
  const nodes = useMemo<Node[]>(() =>
    entities.map(entity => ({
      id: entity.id,
      type: 'thought',
      position: entity.position,
      data: { entity },
      selected: entity.id === selectedNodeId,
    })),
    [entities, selectedNodeId]
  );

  // Convert connections → RF edges
  const edges = useMemo<Edge[]>(() =>
    connections
      .filter(c =>
        entities.some(e => e.id === c.sourceId) &&
        entities.some(e => e.id === c.targetId)
      )
      .map(conn => ({
        id: conn.id,
        source: conn.sourceId,
        target: conn.targetId,
        type: 'thought',
        data: {
          relationship: conn.relationship,
          label: conn.label,
          strength: conn.strength,
          animated: conn.animated,
        },
      })),
    [connections, entities]
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      if (!connection.source || !connection.target) return;
      addConnection(connection.source, connection.target, 'related_to');
    },
    [addConnection]
  );

  const onNodeDragStop = useCallback(
    (_: React.MouseEvent, node: Node) => {
      updateEntityPosition(node.id, node.position);
    },
    [updateEntityPosition]
  );

  const activeProjectId = useMindStore(s => s.activeProjectId);

  const onNodeDoubleClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      openDetailPanel(node.id);
    },
    [openDetailPanel]
  );

  if (!activeProjectId) {
    return (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
        <div style={{ fontSize: 48, color: 'var(--text-muted)', opacity: 0.5 }}>◈</div>
        <div style={{ fontSize: 18, color: 'var(--text-secondary)', fontFamily: 'var(--font-display)' }}>No Workspace Selected</div>
        <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Please select a project to enter its mind canvas.</div>
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onConnect={onConnect}
        onNodeDragStop={onNodeDragStop}
        onNodeDoubleClick={onNodeDoubleClick}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        minZoom={0.1}
        maxZoom={3}
        fitView
        fitViewOptions={{ padding: 0.25 }}
        proOptions={{ hideAttribution: true }}
        style={{ background: 'transparent' }}
        defaultEdgeOptions={{ type: 'thought', animated: false }}
        nodesDraggable={true}
        nodesConnectable={true}
        elementsSelectable={true}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={28}
          size={1}
          color="rgba(255,255,255,0.04)"
          style={{ background: 'var(--bg-void)' }}
        />
        <Controls
          style={{ bottom: 80, left: 16 }}
          showInteractive={false}
        />
        <MiniMap
          nodeColor={(node) => {
            const entity = (node.data as any)?.entity;
            return entity?.color ?? '#4361ee';
          }}
          maskColor="rgba(5,6,8,0.8)"
          style={{ bottom: 80, right: 16, width: 160, height: 100, borderRadius: 8 }}
        />
      </ReactFlow>
    </div>
  );
}

export default function MindCanvas() {
  return (
    <ReactFlowProvider>
      <CanvasInner />
    </ReactFlowProvider>
  );
}
