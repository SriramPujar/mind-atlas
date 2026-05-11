// ─── Thought Entity Types ─────────────────────────────────────────────────────

export type ThoughtEntityType =
  | 'concept'
  | 'realization'
  | 'theory'
  | 'question'
  | 'contradiction'
  | 'dream'
  | 'symbol'
  | 'scripture'
  | 'memory'
  | 'experiment'
  | 'observation'
  | 'emotion'
  | 'insight';

export type MindLayer =
  | 'biological'
  | 'psychological'
  | 'spiritual'
  | 'symbolic'
  | string; // custom layers

export type EmotionTag =
  | 'clarity'
  | 'confusion'
  | 'awe'
  | 'fear'
  | 'peace'
  | 'grief'
  | 'wonder'
  | 'resistance'
  | 'acceptance'
  | 'longing'
  | 'joy'
  | 'emptiness';

export interface ThoughtVersion {
  id: string;
  content: string;
  timestamp: string;
  note?: string;
}

export interface ThoughtEntity {
  id: string;
  title: string;
  content: string;
  type: ThoughtEntityType;
  layer: MindLayer;
  tags: string[];
  emotions: EmotionTag[];
  sourceLinks: string[];
  position: { x: number; y: number };
  color?: string;
  pinned: boolean;
  versions: ThoughtVersion[];
  createdAt: string;
  updatedAt: string;
  // Pattern tracking
  connectionCount: number;
  viewCount: number;
}

// ─── Connection / Edge Types ──────────────────────────────────────────────────

export type RelationshipType =
  | 'causes'
  | 'opposes'
  | 'transforms_into'
  | 'related_to'
  | 'observed_during'
  | 'symbolic_of'
  | 'originates_from'
  | 'contradiction_of'
  | 'expands_upon'
  | 'questions'
  | 'confirms';

export interface ThoughtConnection {
  id: string;
  sourceId: string;
  targetId: string;
  relationship: RelationshipType;
  label?: string;
  color?: string;
  strength: number; // 1-10, grows with frequency
  animated: boolean;
  createdAt: string;
}

// ─── Graph State ──────────────────────────────────────────────────────────────

export interface GraphViewState {
  zoom: number;
  x: number;
  y: number;
}

export interface GraphFilter {
  layers: MindLayer[];
  types: ThoughtEntityType[];
  searchQuery: string;
  emotions: EmotionTag[];
  showContradictions: boolean;
  showUnknowns: boolean;
}

// ─── Mind Layer ───────────────────────────────────────────────────────────────

export interface MindLayerDef {
  id: MindLayer;
  name: string;
  description: string;
  color: string;
  icon: string;
  isCustom: boolean;
}

// ─── Observer / Journal ───────────────────────────────────────────────────────

export interface QuickCapture {
  id: string;
  content: string;
  type: ThoughtEntityType;
  layer: MindLayer;
  timestamp: string;
  converted: boolean; // promoted to full ThoughtEntity
}

export interface Experiment {
  id: string;
  title: string;
  description: string;
  startDate: string;
  endDate?: string;
  observations: ExperimentObservation[];
  relatedNodeIds: string[];
  status: 'active' | 'completed' | 'paused';
}

export interface ExperimentObservation {
  id: string;
  date: string;
  content: string;
  mood: number; // 1-10
  clarity: number; // 1-10
  emotions: EmotionTag[];
}

// ─── Pattern Analytics ────────────────────────────────────────────────────────

export interface PatternInsight {
  type: 'connection' | 'emotion' | 'layer' | 'concept';
  label: string;
  count: number;
  description: string;
  nodeIds: string[];
}

// ─── UI State ─────────────────────────────────────────────────────────────────

export type AppView =
  | 'canvas'
  | 'timeline'
  | 'patterns'
  | 'journal'
  | 'unknown'
  | 'layers'
  | 'threads';

export type SidebarSection =
  | 'layers'
  | 'entities'
  | 'connections'
  | 'experiments'
  | 'captures'
  | 'settings';

export interface AppUIState {
  activeView: AppView;
  sidebarOpen: boolean;
  sidebarSection: SidebarSection;
  selectedNodeId: string | null;
  detailPanelOpen: boolean;
  searchOpen: boolean;
  observerMode: boolean;
  deepWorkMode: boolean;
  activeLayer: MindLayer | 'all';
  graphFilter: GraphFilter;
}
