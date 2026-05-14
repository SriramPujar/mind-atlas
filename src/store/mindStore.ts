'use client';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type {
  ThoughtEntity, ThoughtConnection, AppUIState, AppView,
  SidebarSection, MindLayer, ThoughtEntityType, RelationshipType,
  EmotionTag, QuickCapture, Experiment, MindLayerDef, GraphFilter,
  Project, ResearchNote,
} from '@/lib/types';
import { createThoughtEntity, generateId, filterEntities } from '@/lib/utils';
import { DEFAULT_LAYERS } from '@/lib/constants';
import { SEED_ENTITIES, SEED_CONNECTIONS } from '@/lib/seed';

// ─── Store Interface ──────────────────────────────────────────────────────────

interface MindStore {
  // Data
  entities: ThoughtEntity[];
  connections: ThoughtConnection[];
  captures: QuickCapture[];
  experiments: Experiment[];
  layers: MindLayerDef[];
  projects: Project[];
  activeProjectId: string | null;

  // UI State
  ui: AppUIState;

  // ── Entity CRUD ──────────────────────────────────────────────────────────
  addEntity: (partial: Partial<ThoughtEntity> & { title: string; type: ThoughtEntityType }) => ThoughtEntity;
  updateEntity: (id: string, partial: Partial<ThoughtEntity>) => void;
  deleteEntity: (id: string) => void;
  selectEntity: (id: string | null) => void;
  pinEntity: (id: string) => void;
  updateEntityPosition: (id: string, position: { x: number; y: number }) => void;
  incrementViewCount: (id: string) => void;

  // ── Connection CRUD ──────────────────────────────────────────────────────
  addConnection: (sourceId: string, targetId: string, relationship: RelationshipType, label?: string) => void;
  deleteConnection: (id: string) => void;
  updateConnection: (id: string, partial: Partial<ThoughtConnection>) => void;

  // ── Quick Capture ────────────────────────────────────────────────────────
  addCapture: (content: string, type?: ThoughtEntityType) => void;
  promoteCapture: (captureId: string) => ThoughtEntity;
  deleteCapture: (id: string) => void;

  // ── Experiments ──────────────────────────────────────────────────────────
  addExperiment: (exp: Omit<Experiment, 'id' | 'observations'>) => void;
  updateExperiment: (id: string, partial: Partial<Experiment>) => void;
  deleteExperiment: (id: string) => void;

  // ── Layers ───────────────────────────────────────────────────────────────
  addCustomLayer: (name: string, color: string) => void;
  deleteCustomLayer: (id: string) => void;

  // ── Projects ─────────────────────────────────────────────────────
  createProject: (partial: { title: string; description?: string; icon?: string; color?: string; tags?: string[] }) => Project;
  updateProject: (id: string, partial: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  pinProject: (id: string) => void;
  setActiveProject: (id: string | null) => void;
  addProjectNote: (projectId: string, content: string) => void;
  deleteProjectNote: (projectId: string, noteId: string) => void;
  linkEntityToProject: (projectId: string, entityId: string) => void;
  unlinkEntityFromProject: (projectId: string, entityId: string) => void;

  // ── UI Actions ───────────────────────────────────────────────────────────
  setView: (view: AppView) => void;
  toggleSidebar: () => void;
  setSidebarSection: (section: SidebarSection) => void;
  openDetailPanel: (nodeId: string) => void;
  closeDetailPanel: () => void;
  toggleSearch: () => void;
  toggleObserverMode: () => void;
  toggleDeepWorkMode: () => void;
  setActiveLayer: (layer: MindLayer | 'all') => void;
  setGraphFilter: (filter: Partial<GraphFilter>) => void;

  // ── Computed ─────────────────────────────────────────────────────────────
  getEntityById: (id: string) => ThoughtEntity | undefined;
  getConnectedEntities: (id: string) => ThoughtEntity[];
  getEntityConnections: (id: string) => ThoughtConnection[];
  getFilteredEntities: () => ThoughtEntity[];
  getUnknownEntities: () => ThoughtEntity[];
  getContradictions: () => ThoughtConnection[];
}

// ─── Default UI State ─────────────────────────────────────────────────────────

const defaultUI: AppUIState = {
  activeView: 'projects',
  sidebarOpen: true,
  sidebarSection: 'layers',
  selectedNodeId: null,
  detailPanelOpen: false,
  searchOpen: false,
  observerMode: false,
  deepWorkMode: false,
  activeLayer: 'all',
  graphFilter: {
    layers: [],
    types: [],
    searchQuery: '',
    emotions: [],
    showContradictions: true,
    showUnknowns: true,
  },
};

// ─── Store ────────────────────────────────────────────────────────────────────

export const useMindStore = create<MindStore>()(
  persist(
    (set, get) => ({
      entities: [],
      connections: [],
      captures: [],
      experiments: [],
      layers: DEFAULT_LAYERS,
      projects: [],
      activeProjectId: null,
      ui: defaultUI,

      // ── Entity CRUD ────────────────────────────────────────────────────
      addEntity: (partial) => {
        const entity = { ...createThoughtEntity(partial), projectId: get().activeProjectId || undefined };
        set(s => ({ entities: [...s.entities, entity] }));
        return entity;
      },

      updateEntity: (id, partial) => {
        set(s => ({
          entities: s.entities.map(e => {
            if (e.id !== id) return e;
            const updated = { ...e, ...partial, updatedAt: new Date().toISOString() };
            // Save version if content changed
            if (partial.content && partial.content !== e.content) {
              updated.versions = [
                ...e.versions,
                { id: generateId(), content: e.content, timestamp: e.updatedAt, note: 'Auto-saved version' },
              ];
            }
            return updated;
          }),
        }));
      },

      deleteEntity: (id) => {
        set(s => ({
          entities: s.entities.filter(e => e.id !== id),
          connections: s.connections.filter(c => c.sourceId !== id && c.targetId !== id),
          ui: s.ui.selectedNodeId === id
            ? { ...s.ui, selectedNodeId: null, detailPanelOpen: false }
            : s.ui,
        }));
      },

      selectEntity: (id) => {
        set(s => ({ ui: { ...s.ui, selectedNodeId: id } }));
      },

      pinEntity: (id) => {
        set(s => ({
          entities: s.entities.map(e =>
            e.id === id ? { ...e, pinned: !e.pinned } : e
          ),
        }));
      },

      updateEntityPosition: (id, position) => {
        set(s => ({
          entities: s.entities.map(e => e.id === id ? { ...e, position } : e),
        }));
      },

      incrementViewCount: (id) => {
        set(s => ({
          entities: s.entities.map(e =>
            e.id === id ? { ...e, viewCount: e.viewCount + 1 } : e
          ),
        }));
      },

      // ── Connection CRUD ────────────────────────────────────────────────
      addConnection: (sourceId, targetId, relationship, label) => {
        const { connections } = get();
        const existing = connections.find(
          c => c.sourceId === sourceId && c.targetId === targetId
        );
        if (existing) {
          get().updateConnection(existing.id, { strength: Math.min(existing.strength + 1, 10) });
          return;
        }
        const conn: ThoughtConnection = {
          id: generateId(),
          projectId: get().activeProjectId || undefined,
          sourceId,
          targetId,
          relationship,
          label,
          strength: 1,
          animated: ['transforms_into', 'symbolic_of', 'expands_upon'].includes(relationship),
          createdAt: new Date().toISOString(),
        };
        set(s => ({
          connections: [...s.connections, conn],
          entities: s.entities.map(e =>
            e.id === sourceId || e.id === targetId
              ? { ...e, connectionCount: e.connectionCount + 1 }
              : e
          ),
        }));
      },

      deleteConnection: (id) => {
        const conn = get().connections.find(c => c.id === id);
        set(s => ({
          connections: s.connections.filter(c => c.id !== id),
          entities: conn
            ? s.entities.map(e =>
                e.id === conn.sourceId || e.id === conn.targetId
                  ? { ...e, connectionCount: Math.max(0, e.connectionCount - 1) }
                  : e
              )
            : s.entities,
        }));
      },

      updateConnection: (id, partial) => {
        set(s => ({
          connections: s.connections.map(c => c.id === id ? { ...c, ...partial } : c),
        }));
      },

      // ── Quick Capture ──────────────────────────────────────────────────
      addCapture: (content, type = 'observation') => {
        const capture: QuickCapture = {
          id: generateId(),
          projectId: get().activeProjectId || undefined,
          content,
          type,
          layer: 'psychological',
          timestamp: new Date().toISOString(),
          converted: false,
        };
        set(s => ({ captures: [capture, ...s.captures] }));
      },

      promoteCapture: (captureId) => {
        const capture = get().captures.find(c => c.id === captureId);
        if (!capture) throw new Error('Capture not found');
        const entity = get().addEntity({
          title: capture.content.slice(0, 60),
          content: capture.content,
          type: capture.type,
          layer: capture.layer,
        });
        set(s => ({
          captures: s.captures.map(c =>
            c.id === captureId ? { ...c, converted: true } : c
          ),
        }));
        return entity;
      },

      deleteCapture: (id) => {
        set(s => ({ captures: s.captures.filter(c => c.id !== id) }));
      },

      // ── Experiments ────────────────────────────────────────────────────
      addExperiment: (exp) => {
        set(s => ({
          experiments: [...s.experiments, { ...exp, id: generateId(), projectId: get().activeProjectId || undefined, observations: [] }],
        }));
      },

      updateExperiment: (id, partial) => {
        set(s => ({
          experiments: s.experiments.map(e => e.id === id ? { ...e, ...partial } : e),
        }));
      },

      deleteExperiment: (id) => {
        set(s => ({ experiments: s.experiments.filter(e => e.id !== id) }));
      },

      // ── Layers ────────────────────────────────────────────────────────
      addCustomLayer: (name, color) => {
        const layer: MindLayerDef = {
          id: name.toLowerCase().replace(/\s+/g, '_'),
          projectId: get().activeProjectId || undefined,
          name,
          description: 'Custom research layer',
          color,
          icon: '◈',
          isCustom: true,
        };
        set(s => ({ layers: [...s.layers, layer] }));
      },

      deleteCustomLayer: (id) => {
        set(s => ({ layers: s.layers.filter(l => !l.isCustom || l.id !== id) }));
      },

      // ── Projects ────────────────────────────────────────────────
      createProject: (partial) => {
        const project: Project = {
          id: generateId(),
          title: partial.title,
          description: partial.description ?? '',
          icon: partial.icon ?? '◈',
          color: partial.color ?? '#4361ee',
          status: 'active',
          tags: partial.tags ?? [],
          notes: [],
          entityIds: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          isPinned: false,
        };
        set(s => ({ projects: [project, ...s.projects] }));
        return project;
      },

      updateProject: (id, partial) => {
        set(s => ({
          projects: s.projects.map(p =>
            p.id === id ? { ...p, ...partial, updatedAt: new Date().toISOString() } : p
          ),
        }));
      },

      deleteProject: (id) => {
        set(s => ({
          projects: s.projects.filter(p => p.id !== id),
          activeProjectId: s.activeProjectId === id ? null : s.activeProjectId,
        }));
      },

      pinProject: (id) => {
        set(s => ({
          projects: s.projects.map(p => p.id === id ? { ...p, isPinned: !p.isPinned } : p),
        }));
      },

      setActiveProject: (id) => set(s => ({ activeProjectId: id })),

      addProjectNote: (projectId, content) => {
        const note: ResearchNote = {
          id: generateId(),
          content,
          timestamp: new Date().toISOString(),
        };
        set(s => ({
          projects: s.projects.map(p =>
            p.id === projectId
              ? { ...p, notes: [note, ...p.notes], updatedAt: new Date().toISOString() }
              : p
          ),
        }));
      },

      deleteProjectNote: (projectId, noteId) => {
        set(s => ({
          projects: s.projects.map(p =>
            p.id === projectId
              ? { ...p, notes: p.notes.filter(n => n.id !== noteId), updatedAt: new Date().toISOString() }
              : p
          ),
        }));
      },

      linkEntityToProject: (projectId, entityId) => {
        set(s => ({
          projects: s.projects.map(p =>
            p.id === projectId && !p.entityIds.includes(entityId)
              ? { ...p, entityIds: [...p.entityIds, entityId], updatedAt: new Date().toISOString() }
              : p
          ),
        }));
      },

      unlinkEntityFromProject: (projectId, entityId) => {
        set(s => ({
          projects: s.projects.map(p =>
            p.id === projectId
              ? { ...p, entityIds: p.entityIds.filter(id => id !== entityId), updatedAt: new Date().toISOString() }
              : p
          ),
        }));
      },

      // ── UI Actions ────────────────────────────────────────────────────
      setView: (view) => set(s => ({ ui: { ...s.ui, activeView: view } })),
      toggleSidebar: () => set(s => ({ ui: { ...s.ui, sidebarOpen: !s.ui.sidebarOpen } })),
      setSidebarSection: (section) => set(s => ({ ui: { ...s.ui, sidebarSection: section } })),

      openDetailPanel: (nodeId) => {
        get().incrementViewCount(nodeId);
        set(s => ({ ui: { ...s.ui, selectedNodeId: nodeId, detailPanelOpen: true } }));
      },
      closeDetailPanel: () => set(s => ({ ui: { ...s.ui, detailPanelOpen: false, selectedNodeId: null } })),

      toggleSearch: () => set(s => ({ ui: { ...s.ui, searchOpen: !s.ui.searchOpen } })),
      toggleObserverMode: () => set(s => ({ ui: { ...s.ui, observerMode: !s.ui.observerMode } })),
      toggleDeepWorkMode: () => set(s => ({ ui: { ...s.ui, deepWorkMode: !s.ui.deepWorkMode } })),

      setActiveLayer: (layer) => set(s => ({ ui: { ...s.ui, activeLayer: layer } })),

      setGraphFilter: (filter) => set(s => ({
        ui: { ...s.ui, graphFilter: { ...s.ui.graphFilter, ...filter } },
      })),

      // ── Computed ──────────────────────────────────────────────────────
      getEntityById: (id) => get().entities.find(e => e.id === id),

      getConnectedEntities: (id) => {
        const { entities, connections } = get();
        const connIds = connections
          .filter(c => c.sourceId === id || c.targetId === id)
          .map(c => c.sourceId === id ? c.targetId : c.sourceId);
        return entities.filter(e => connIds.includes(e.id));
      },

      getEntityConnections: (id) =>
        get().connections.filter(c => c.sourceId === id || c.targetId === id),

      getFilteredEntities: () => {
        const { entities, ui, activeProjectId } = get();
        const projectEntities = entities.filter(e => e.projectId === activeProjectId);
        const { graphFilter, activeLayer } = ui;
        return filterEntities(projectEntities, {
          layers: activeLayer !== 'all' ? [activeLayer] : graphFilter.layers,
          types: graphFilter.types,
          query: graphFilter.searchQuery,
          emotions: graphFilter.emotions,
        });
      },

      getUnknownEntities: () => {
        const activeProjectId = get().activeProjectId;
        return get().entities.filter(e => e.projectId === activeProjectId && (e.type === 'question' || e.type === 'contradiction'));
      },

      getContradictions: () => {
        const activeProjectId = get().activeProjectId;
        return get().connections.filter(c => c.projectId === activeProjectId && (c.relationship === 'contradiction_of' || c.relationship === 'opposes'));
      },
    }),
    {
      name: 'mind-atlas-store-v2',
      storage: createJSONStorage(() =>
        typeof window !== 'undefined' ? localStorage : {
          getItem: () => null,
          setItem: () => {},
          removeItem: () => {},
        }
      ),
      partialize: (state) => ({
        entities: state.entities,
        connections: state.connections,
        captures: state.captures,
        experiments: state.experiments,
        layers: state.layers,
        projects: state.projects,
        activeProjectId: state.activeProjectId,
      }),
    }
  )
);

// ─── Active Project Helper Hooks ─────────────────────────────────────────────

import { useMemo } from 'react';

export const useActiveProjectEntities = () => {
  const entities = useMindStore(s => s.entities);
  const activeProjectId = useMindStore(s => s.activeProjectId);
  return useMemo(() => entities.filter(e => e.projectId === activeProjectId), [entities, activeProjectId]);
};

export const useActiveProjectConnections = () => {
  const connections = useMindStore(s => s.connections);
  const activeProjectId = useMindStore(s => s.activeProjectId);
  return useMemo(() => connections.filter(c => c.projectId === activeProjectId), [connections, activeProjectId]);
};

export const useActiveProjectCaptures = () => {
  const captures = useMindStore(s => s.captures);
  const activeProjectId = useMindStore(s => s.activeProjectId);
  return useMemo(() => captures.filter(c => c.projectId === activeProjectId), [captures, activeProjectId]);
};

export const useActiveProjectExperiments = () => {
  const experiments = useMindStore(s => s.experiments);
  const activeProjectId = useMindStore(s => s.activeProjectId);
  return useMemo(() => experiments.filter(e => e.projectId === activeProjectId), [experiments, activeProjectId]);
};

export const useActiveProjectLayers = () => {
  const layers = useMindStore(s => s.layers);
  const activeProjectId = useMindStore(s => s.activeProjectId);
  return useMemo(() => {
    const custom = layers.filter(l => l.isCustom && l.projectId === activeProjectId);
    return [...DEFAULT_LAYERS, ...custom];
  }, [layers, activeProjectId]);
};
