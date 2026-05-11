import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { nanoid } from 'nanoid';
import type { ThoughtEntity, ThoughtEntityType, MindLayer, EmotionTag } from './types';
import { NODE_TYPE_CONFIG } from './constants';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateId(): string {
  return nanoid(12);
}

export function createThoughtEntity(
  partial: Partial<ThoughtEntity> & { title: string; type: ThoughtEntityType }
): ThoughtEntity {
  const now = new Date().toISOString();
  const config = NODE_TYPE_CONFIG[partial.type];
  return {
    id: generateId(),
    title: partial.title,
    content: partial.content ?? '',
    type: partial.type,
    layer: partial.layer ?? 'psychological',
    tags: partial.tags ?? [],
    emotions: partial.emotions ?? [],
    sourceLinks: partial.sourceLinks ?? [],
    position: partial.position ?? { x: Math.random() * 600 + 100, y: Math.random() * 400 + 100 },
    color: partial.color ?? config.color,
    pinned: partial.pinned ?? false,
    versions: [],
    createdAt: now,
    updatedAt: now,
    connectionCount: 0,
    viewCount: 0,
  };
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatRelativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return formatDate(iso);
}

export function truncate(str: string, maxLen: number): string {
  if (str.length <= maxLen) return str;
  return str.slice(0, maxLen - 3) + '…';
}

export function getNodeTypeColor(type: ThoughtEntityType): string {
  return NODE_TYPE_CONFIG[type]?.color ?? '#4361ee';
}

export function getNodeTypeBgColor(type: ThoughtEntityType): string {
  return NODE_TYPE_CONFIG[type]?.bgColor ?? 'rgba(67,97,238,0.08)';
}

export function getNodeTypeBorderColor(type: ThoughtEntityType): string {
  return NODE_TYPE_CONFIG[type]?.borderColor ?? 'rgba(67,97,238,0.35)';
}

export function getNodeTypeIcon(type: ThoughtEntityType): string {
  return NODE_TYPE_CONFIG[type]?.icon ?? '◈';
}

export function filterEntities(
  entities: ThoughtEntity[],
  opts: {
    layers?: string[];
    types?: ThoughtEntityType[];
    query?: string;
    emotions?: EmotionTag[];
  }
): ThoughtEntity[] {
  return entities.filter(e => {
    if (opts.layers?.length && !opts.layers.includes(e.layer)) return false;
    if (opts.types?.length && !opts.types.includes(e.type)) return false;
    if (opts.emotions?.length && !opts.emotions.some(em => e.emotions.includes(em))) return false;
    if (opts.query) {
      const q = opts.query.toLowerCase();
      return (
        e.title.toLowerCase().includes(q) ||
        e.content.toLowerCase().includes(q) ||
        e.tags.some(t => t.toLowerCase().includes(q))
      );
    }
    return true;
  });
}

export function computePatterns(entities: ThoughtEntity[]) {
  const typeCounts: Record<string, number> = {};
  const layerCounts: Record<string, number> = {};
  const emotionCounts: Record<string, number> = {};
  const tagCounts: Record<string, number> = {};

  for (const e of entities) {
    typeCounts[e.type] = (typeCounts[e.type] ?? 0) + 1;
    layerCounts[e.layer] = (layerCounts[e.layer] ?? 0) + 1;
    for (const em of e.emotions) emotionCounts[em] = (emotionCounts[em] ?? 0) + 1;
    for (const t of e.tags) tagCounts[t] = (tagCounts[t] ?? 0) + 1;
  }

  return { typeCounts, layerCounts, emotionCounts, tagCounts };
}
