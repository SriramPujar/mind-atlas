import type { ThoughtEntityType, RelationshipType, MindLayerDef, EmotionTag } from './types';

export const NODE_TYPE_CONFIG: Record<ThoughtEntityType, {
  label: string;
  color: string;
  bgColor: string;
  borderColor: string;
  icon: string;
  description: string;
}> = {
  concept:       { label: 'Concept',       color: '#4361ee', bgColor: 'rgba(67,97,238,0.08)',   borderColor: 'rgba(67,97,238,0.35)',   icon: '◈', description: 'A fundamental idea or understanding' },
  realization:   { label: 'Realization',   color: '#00d4ff', bgColor: 'rgba(0,212,255,0.08)',   borderColor: 'rgba(0,212,255,0.35)',   icon: '◉', description: 'A sudden moment of clarity' },
  theory:        { label: 'Theory',        color: '#7209b7', bgColor: 'rgba(114,9,183,0.08)',   borderColor: 'rgba(114,9,183,0.35)',   icon: '⬡', description: 'A structured explanation or model' },
  question:      { label: 'Question',      color: '#c9a84c', bgColor: 'rgba(201,168,76,0.08)',  borderColor: 'rgba(201,168,76,0.35)',  icon: '?', description: 'An open inquiry or mystery' },
  contradiction: { label: 'Contradiction', color: '#ef233c', bgColor: 'rgba(239,35,60,0.08)',   borderColor: 'rgba(239,35,60,0.35)',   icon: '⚡', description: 'A conflicting or paradoxical idea' },
  dream:         { label: 'Dream',         color: '#9b5de5', bgColor: 'rgba(155,93,229,0.08)',  borderColor: 'rgba(155,93,229,0.35)',  icon: '◌', description: 'A dream image, symbol, or narrative' },
  symbol:        { label: 'Symbol',        color: '#f72585', bgColor: 'rgba(247,37,133,0.08)',  borderColor: 'rgba(247,37,133,0.35)',  icon: '⚬', description: 'An archetype or symbolic representation' },
  scripture:     { label: 'Scripture',     color: '#ffd166', bgColor: 'rgba(255,209,102,0.08)', borderColor: 'rgba(255,209,102,0.35)', icon: '☽', description: 'A sacred text or teaching' },
  memory:        { label: 'Memory',        color: '#3a86ff', bgColor: 'rgba(58,134,255,0.08)',  borderColor: 'rgba(58,134,255,0.35)',  icon: '◎', description: 'A recalled experience or image' },
  experiment:    { label: 'Experiment',    color: '#06d6a0', bgColor: 'rgba(6,214,160,0.08)',   borderColor: 'rgba(6,214,160,0.35)',   icon: '⊕', description: 'A structured self-experiment' },
  observation:   { label: 'Observation',   color: '#06d6a0', bgColor: 'rgba(6,214,160,0.06)',   borderColor: 'rgba(6,214,160,0.28)',   icon: '◦', description: 'A raw witnessed event or state' },
  emotion:       { label: 'Emotion',       color: '#4cc9f0', bgColor: 'rgba(76,201,240,0.08)',  borderColor: 'rgba(76,201,240,0.35)',  icon: '∿', description: 'An emotional state or pattern' },
  insight:       { label: 'Insight',       color: '#00d4ff', bgColor: 'rgba(0,212,255,0.06)',   borderColor: 'rgba(0,212,255,0.28)',   icon: '✦', description: 'A synthesized understanding' },
};

export const RELATIONSHIP_CONFIG: Record<RelationshipType, {
  label: string;
  color: string;
  description: string;
  animated: boolean;
}> = {
  causes:          { label: 'causes',           color: '#ef233c', description: 'Direct causal link',         animated: false },
  opposes:         { label: 'opposes',          color: '#ff6b35', description: 'Contradictory relationship', animated: false },
  transforms_into: { label: 'transforms into',  color: '#a8dadc', description: 'Evolution or change',        animated: true  },
  related_to:      { label: 'related to',       color: '#4361ee', description: 'Associative connection',     animated: false },
  observed_during: { label: 'observed during',  color: '#06d6a0', description: 'Contextual co-occurrence',   animated: false },
  symbolic_of:     { label: 'symbolic of',      color: '#9b5de5', description: 'Symbolic representation',    animated: true  },
  originates_from: { label: 'originates from',  color: '#c9a84c', description: 'Source or origin',          animated: false },
  contradiction_of:{ label: 'contradiction of', color: '#ef233c', description: 'Logical contradiction',      animated: false },
  expands_upon:    { label: 'expands upon',     color: '#00d4ff', description: 'Builds on existing idea',    animated: true  },
  questions:       { label: 'questions',        color: '#ffd166', description: 'Raises a challenge',         animated: false },
  confirms:        { label: 'confirms',         color: '#06d6a0', description: 'Provides evidence for',      animated: false },
};

export const DEFAULT_LAYERS: MindLayerDef[] = [
  {
    id: 'biological',
    name: 'Biological',
    description: 'Hormones, nervous system, sleep, neurotransmitters',
    color: '#06d6a0',
    icon: '⬡',
    isCustom: false,
  },
  {
    id: 'psychological',
    name: 'Psychological',
    description: 'Ego, trauma, memory, conditioning, behavior',
    color: '#4361ee',
    icon: '◎',
    isCustom: false,
  },
  {
    id: 'spiritual',
    name: 'Spiritual',
    description: 'Awareness, witness consciousness, maya, meditation',
    color: '#9b5de5',
    icon: '◌',
    isCustom: false,
  },
  {
    id: 'symbolic',
    name: 'Symbolic',
    description: 'Mythology, dreams, archetypes, sacred symbols',
    color: '#c9a84c',
    icon: '✦',
    isCustom: false,
  },
];

export const EMOTION_CONFIG: Record<EmotionTag, { color: string; emoji: string }> = {
  clarity:    { color: '#00d4ff', emoji: '💎' },
  confusion:  { color: '#ff6b35', emoji: '🌀' },
  awe:        { color: '#9b5de5', emoji: '✨' },
  fear:       { color: '#ef233c', emoji: '⚡' },
  peace:      { color: '#06d6a0', emoji: '🌿' },
  grief:      { color: '#4361ee', emoji: '🌑' },
  wonder:     { color: '#c9a84c', emoji: '🔭' },
  resistance: { color: '#ff6b35', emoji: '🔴' },
  acceptance: { color: '#06d6a0', emoji: '○' },
  longing:    { color: '#4cc9f0', emoji: '◌' },
  joy:        { color: '#ffd166', emoji: '☀' },
  emptiness:  { color: '#8892a4', emoji: '∅' },
};

export const ALL_EMOTIONS: EmotionTag[] = Object.keys(EMOTION_CONFIG) as EmotionTag[];
export const ALL_TYPES: ThoughtEntityType[] = Object.keys(NODE_TYPE_CONFIG) as ThoughtEntityType[];
export const ALL_RELATIONSHIPS: RelationshipType[] = Object.keys(RELATIONSHIP_CONFIG) as RelationshipType[];

export const LAYER_COLORS: Record<string, string> = {
  biological: '#06d6a0',
  psychological: '#4361ee',
  spiritual: '#9b5de5',
  symbolic: '#c9a84c',
};

export const KEYBOARD_SHORTCUTS = {
  SEARCH: '/',
  OBSERVER: 'o',
  DEEP_WORK: 'd',
  NEW_NODE: 'n',
  ESCAPE: 'Escape',
  CANVAS: '1',
  TIMELINE: '2',
  PATTERNS: '3',
  JOURNAL: '4',
  UNKNOWN: '5',
};
