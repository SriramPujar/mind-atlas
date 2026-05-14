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
  projectId?: string;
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
  projectId?: string;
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
  projectId?: string;
  name: string;
  description: string;
  color: string;
  icon: string;
  isCustom: boolean;
}

// ─── Observer / Journal ───────────────────────────────────────────────────────

export interface QuickCapture {
  id: string;
  projectId?: string;
  content: string;
  type: ThoughtEntityType;
  layer: MindLayer;
  timestamp: string;
  converted: boolean; // promoted to full ThoughtEntity
}

export interface Experiment {
  id: string;
  projectId?: string;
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

// ─── Research Projects ────────────────────────────────────────────────────────

export type ProjectStatus = 'active' | 'archived' | 'completed';

export interface ResearchNote {
  id: string;
  content: string;
  timestamp: string;
  author?: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  status: ProjectStatus;
  tags: string[];
  notes: ResearchNote[];
  entityIds: string[];   // thought entities belonging to this project
  createdAt: string;
  updatedAt: string;
  isPinned: boolean;
}

// ─── UI State ─────────────────────────────────────────────────────────────────

export type AppView =
  | 'canvas'
  | 'timeline'
  | 'patterns'
  | 'journal'
  | 'unknown'
  | 'layers'
  | 'projects';

export type SidebarSection =
  | 'layers'
  | 'entities'
  | 'connections'
  | 'experiments'
  | 'captures'
  | 'projects'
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
