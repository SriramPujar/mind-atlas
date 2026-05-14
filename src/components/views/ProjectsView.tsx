'use client';
import React, { useState, useRef } from 'react';
import {
  FolderOpen, Plus, Search, Pin, Trash2, Archive,
  CheckCircle, Circle, Edit3, X, ChevronRight, StickyNote,
  Calendar, Tag, BookOpen, Layers, Sparkles
} from 'lucide-react';
import { useMindStore } from '@/store/mindStore';
import type { Project, ProjectStatus } from '@/lib/types';
import { formatRelativeTime } from '@/lib/utils';

const PROJECT_COLORS = [
  '#4361ee', '#00d4ff', '#7209b7', '#f72585', '#ef233c',
  '#06d6a0', '#c9a84c', '#9b5de5', '#3a86ff', '#ff6b35',
];

const PROJECT_ICONS = [
  { icon: '◈', meaning: 'Concept / Core Idea' },
  { icon: '◉', meaning: 'Realization / Paradigm Shift' },
  { icon: '⬡', meaning: 'Theory / Structure' },
  { icon: '✦', meaning: 'Insight / Synthesis' },
  { icon: '◎', meaning: 'Memory / Past Pattern' },
  { icon: '∿', meaning: 'Emotion / Feeling State' },
  { icon: '⊕', meaning: 'Experiment / Active Inquiry' },
  { icon: '◦', meaning: 'Observation / Raw Data' },
  { icon: '☽', meaning: 'Scripture / Sacred Text' },
  { icon: '⚬', meaning: 'Symbol / Archetype' },
  { icon: '◌', meaning: 'Dream / Subconscious' },
  { icon: '⬤', meaning: 'Void / Unknown' },
];

const STATUS_CONFIG: Record<ProjectStatus, { label: string; color: string; icon: React.ElementType }> = {
  active:    { label: 'Active',    color: '#06d6a0', icon: Circle },
  completed: { label: 'Completed', color: '#4361ee', icon: CheckCircle },
  archived:  { label: 'Archived',  color: '#8892a4', icon: Archive },
};

function CreateProjectModal({ onClose }: { onClose: () => void }) {
  const createProject = useMindStore(s => s.createProject);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(PROJECT_COLORS[0]);
  const [icon, setIcon] = useState(PROJECT_ICONS[0].icon);
  const [hoveredIcon, setHoveredIcon] = useState<string | null>(null);
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);

  const addTag = () => {
    const t = tagInput.trim();
    if (t && !tags.includes(t)) { setTags(prev => [...prev, t]); setTagInput(''); }
  };

  const submit = () => {
    if (!title.trim()) return;
    createProject({ title: title.trim(), description, icon, color, tags });
    onClose();
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(5,6,8,0.85)', backdropFilter: 'blur(8px)' }}>
      <div style={{ width: 520, background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', borderRadius: 16, padding: 32, boxShadow: '0 32px 80px rgba(0,0,0,0.6)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}>New Research Project</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={18} /></button>
        </div>

        {/* Icon & Color */}
        <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8, fontFamily: 'var(--font-mono)', letterSpacing: '0.06em' }}>ICON</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, width: 160 }}>
              {PROJECT_ICONS.map(ic => (
                <button
                  key={ic.icon}
                  onClick={() => setIcon(ic.icon)}
                  onMouseEnter={() => setHoveredIcon(ic.icon)}
                  onMouseLeave={() => setHoveredIcon(null)}
                  title={ic.meaning}
                  style={{ width: 32, height: 32, borderRadius: 6, border: `1px solid ${icon === ic.icon ? color : 'var(--border-dim)'}`, background: icon === ic.icon ? `${color}18` : 'var(--bg-surface)', cursor: 'pointer', fontSize: 14, color: icon === ic.icon ? color : 'var(--text-secondary)' }}
                >
                  {ic.icon}
                </button>
              ))}
            </div>
            <div style={{ fontSize: 11, color: hoveredIcon ? color : 'var(--text-muted)', marginTop: 8, height: 16, transition: 'color 0.2s' }}>
              {hoveredIcon ? PROJECT_ICONS.find(i => i.icon === hoveredIcon)?.meaning : PROJECT_ICONS.find(i => i.icon === icon)?.meaning}
            </div>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8, fontFamily: 'var(--font-mono)', letterSpacing: '0.06em' }}>COLOR</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {PROJECT_COLORS.map(c => (
                <button key={c} onClick={() => setColor(c)} style={{ width: 28, height: 28, borderRadius: '50%', background: c, border: color === c ? '2px solid white' : '2px solid transparent', cursor: 'pointer', boxShadow: color === c ? `0 0 12px ${c}80` : 'none' }} />
              ))}
            </div>
            {/* Preview */}
            <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', borderRadius: 8, background: `${color}12`, border: `1px solid ${color}30` }}>
              <span style={{ fontSize: 18, color }}>{icon}</span>
              <span style={{ fontSize: 13, color, fontWeight: 600 }}>{title || 'Project Title'}</span>
            </div>
          </div>
        </div>

        {/* Title */}
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.06em', display: 'block', marginBottom: 6 }}>TITLE *</label>
          <input value={title} onChange={e => setTitle(e.target.value)} onKeyDown={e => e.key === 'Enter' && submit()} placeholder="e.g. Consciousness & Neuroplasticity" style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border-subtle)', background: 'var(--bg-surface)', color: 'var(--text-primary)', fontSize: 14, outline: 'none', boxSizing: 'border-box' }} autoFocus />
        </div>

        {/* Description */}
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.06em', display: 'block', marginBottom: 6 }}>DESCRIPTION</label>
          <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="What is this research about?" rows={3} style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border-subtle)', background: 'var(--bg-surface)', color: 'var(--text-primary)', fontSize: 13, outline: 'none', resize: 'vertical', fontFamily: 'inherit', boxSizing: 'border-box' }} />
        </div>

        {/* Tags */}
        <div style={{ marginBottom: 24 }}>
          <label style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.06em', display: 'block', marginBottom: 6 }}>TAGS</label>
          <div style={{ display: 'flex', gap: 6 }}>
            <input value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && addTag()} placeholder="Add tag..." style={{ flex: 1, padding: '8px 10px', borderRadius: 8, border: '1px solid var(--border-subtle)', background: 'var(--bg-surface)', color: 'var(--text-primary)', fontSize: 13, outline: 'none' }} />
            <button onClick={addTag} style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border-subtle)', background: 'var(--bg-surface)', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 13 }}>Add</button>
          </div>
          {tags.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
              {tags.map(t => (
                <span key={t} onClick={() => setTags(prev => prev.filter(x => x !== t))} style={{ padding: '3px 10px', borderRadius: 99, background: `${color}18`, color, fontSize: 11, cursor: 'pointer', border: `1px solid ${color}30` }}>
                  {t} ×
                </span>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={{ padding: '10px 20px', borderRadius: 8, border: '1px solid var(--border-dim)', background: 'transparent', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 14 }}>Cancel</button>
          <button onClick={submit} disabled={!title.trim()} style={{ padding: '10px 24px', borderRadius: 8, border: 'none', background: `linear-gradient(135deg, ${color}, ${color}cc)`, color: 'white', cursor: title.trim() ? 'pointer' : 'not-allowed', fontSize: 14, fontWeight: 600, opacity: title.trim() ? 1 : 0.5, boxShadow: `0 4px 16px ${color}40` }}>
            Create Project
          </button>
        </div>
      </div>
    </div>
  );
}

function NoteInput({ projectId }: { projectId: string }) {
  const addProjectNote = useMindStore(s => s.addProjectNote);
  const [note, setNote] = useState('');
  const submit = () => {
    if (!note.trim()) return;
    addProjectNote(projectId, note.trim());
    setNote('');
  };
  return (
    <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
      <input value={note} onChange={e => setNote(e.target.value)} onKeyDown={e => e.key === 'Enter' && submit()} placeholder="Add a research note..." style={{ flex: 1, padding: '8px 10px', borderRadius: 8, border: '1px solid var(--border-dim)', background: 'var(--bg-void)', color: 'var(--text-primary)', fontSize: 12, outline: 'none' }} />
      <button onClick={submit} style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border-subtle)', background: 'var(--bg-elevated)', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 12 }}>
        <Plus size={12} />
      </button>
    </div>
  );
}

function ProjectCard({ project, onExpand, expanded }: { project: Project; expanded: boolean; onExpand: () => void }) {
  const deleteProject = useMindStore(s => s.deleteProject);
  const pinProject = useMindStore(s => s.pinProject);
  const updateProject = useMindStore(s => s.updateProject);
  const deleteProjectNote = useMindStore(s => s.deleteProjectNote);
  const setActiveProject = useMindStore(s => s.setActiveProject);
  const setView = useMindStore(s => s.setView);
  const activeProjectId = useMindStore(s => s.activeProjectId);
  const entities = useMindStore(s => s.entities);
  const linkedEntities = entities.filter(e => e.projectId === project.id);
  const StatusIcon = STATUS_CONFIG[project.status].icon;
  const isActive = activeProjectId === project.id;

  return (
    <div style={{ border: `1px solid ${expanded ? project.color + '40' : 'var(--border-dim)'}`, borderRadius: 14, background: expanded ? `${project.color}06` : 'var(--bg-elevated)', transition: 'all 0.2s ease', overflow: 'hidden', boxShadow: expanded ? `0 4px 24px ${project.color}20` : 'none' }}>
      {/* Header */}
      <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'flex-start', gap: 14, cursor: 'pointer' }} onClick={onExpand}>
        <div style={{ width: 44, height: 44, borderRadius: 10, background: `${project.color}18`, border: `1px solid ${project.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0, color: project.color }}>
          {project.icon}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{project.title}</h3>
            {project.isPinned && <Pin size={11} color={project.color} />}
          </div>
          {project.description && <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{project.description}</p>}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8, flexWrap: 'wrap' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: STATUS_CONFIG[project.status].color }}>
              <StatusIcon size={10} />
              {STATUS_CONFIG[project.status].label}
            </span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{project.notes.length} notes</span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{linkedEntities.length} entities</span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{formatRelativeTime(project.updatedAt)}</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          <button onClick={e => { e.stopPropagation(); pinProject(project.id); }} title="Pin" style={{ width: 28, height: 28, borderRadius: 6, border: 'none', background: project.isPinned ? `${project.color}18` : 'transparent', color: project.isPinned ? project.color : 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Pin size={12} />
          </button>
          <button onClick={e => { e.stopPropagation(); deleteProject(project.id); }} title="Delete" style={{ width: 28, height: 28, borderRadius: 6, border: 'none', background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Trash2 size={12} />
          </button>
          <ChevronRight size={14} color="var(--text-muted)" style={{ transition: 'transform 0.2s', transform: expanded ? 'rotate(90deg)' : 'none' }} />
        </div>
      </div>

      {/* Tags row */}
      {project.tags.length > 0 && (
        <div style={{ paddingLeft: 78, paddingBottom: 12, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {project.tags.map(t => (
            <span key={t} style={{ padding: '2px 8px', borderRadius: 99, background: `${project.color}12`, color: project.color, fontSize: 10, border: `1px solid ${project.color}25` }}>{t}</span>
          ))}
        </div>
      )}

      {/* Expanded body */}
      {expanded && (
        <div style={{ borderTop: `1px solid ${project.color}20`, padding: '16px 20px' }}>
          {/* Enter Workspace Button */}
          <button
            onClick={() => {
              setActiveProject(project.id);
              setView('canvas');
            }}
            style={{
              width: '100%', padding: '12px', borderRadius: 10,
              border: 'none', background: isActive ? `${project.color}30` : `linear-gradient(135deg, ${project.color}, ${project.color}cc)`,
              color: isActive ? project.color : 'white',
              fontWeight: 700, fontSize: 14, cursor: isActive ? 'default' : 'pointer',
              marginBottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              boxShadow: isActive ? 'none' : `0 4px 16px ${project.color}40`,
            }}
          >
            <Sparkles size={16} />
            {isActive ? 'Currently Active Workspace' : 'Enter Workspace'}
          </button>

          {/* Status switcher */}
          <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
            {(Object.keys(STATUS_CONFIG) as ProjectStatus[]).map(st => (
              <button key={st} onClick={() => updateProject(project.id, { status: st })} style={{ padding: '4px 12px', borderRadius: 99, border: `1px solid ${project.status === st ? STATUS_CONFIG[st].color : 'var(--border-dim)'}`, background: project.status === st ? `${STATUS_CONFIG[st].color}18` : 'transparent', color: project.status === st ? STATUS_CONFIG[st].color : 'var(--text-muted)', fontSize: 11, cursor: 'pointer', transition: 'all 0.15s' }}>
                {STATUS_CONFIG[st].label}
              </button>
            ))}
          </div>

          {/* Notes */}
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.06em', marginBottom: 8 }}>RESEARCH NOTES</div>
            {project.notes.length === 0 && (
              <div style={{ fontSize: 12, color: 'var(--text-muted)', padding: '8px 0', fontStyle: 'italic' }}>No notes yet. Add your first insight below.</div>
            )}
            {project.notes.map(note => (
              <div key={note.id} style={{ display: 'flex', gap: 8, padding: '8px 10px', borderRadius: 8, background: 'var(--bg-void)', border: '1px solid var(--border-dim)', marginBottom: 6 }}>
                <StickyNote size={12} color={project.color} style={{ flexShrink: 0, marginTop: 2 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, color: 'var(--text-primary)', lineHeight: 1.5 }}>{note.content}</div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>{formatRelativeTime(note.timestamp)}</div>
                </div>
                <button onClick={() => deleteProjectNote(project.id, note.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', flexShrink: 0 }}><X size={11} /></button>
              </div>
            ))}
            <NoteInput projectId={project.id} />
          </div>

          {/* Linked entities */}
          {linkedEntities.length > 0 && (
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.06em', marginBottom: 8 }}>LINKED ENTITIES</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {linkedEntities.map(e => (
                  <span key={e.id} style={{ padding: '3px 10px', borderRadius: 99, background: 'var(--bg-void)', border: '1px solid var(--border-dim)', color: 'var(--text-secondary)', fontSize: 11 }}>{e.title.slice(0, 30)}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function ProjectsView() {
  const projects = useMindStore(s => s.projects);
  const [showCreate, setShowCreate] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | ProjectStatus>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const sorted = [...projects]
    .sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0) || new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .filter(p => filter === 'all' || p.status === filter)
    .filter(p => !search || p.title.toLowerCase().includes(search.toLowerCase()) || p.description.toLowerCase().includes(search.toLowerCase()) || p.tags.some(t => t.toLowerCase().includes(search.toLowerCase())));

  const stats = {
    total: projects.length,
    active: projects.filter(p => p.status === 'active').length,
    completed: projects.filter(p => p.status === 'completed').length,
    notes: projects.reduce((n, p) => n + p.notes.length, 0),
  };

  return (
    <div style={{ width: '100%', height: '100%', overflowY: 'auto', padding: '32px 0', background: 'transparent' }}>
      <div style={{ maxWidth: 820, margin: '0 auto', padding: '0 24px' }}>
        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <div className="section-label" style={{ marginBottom: 8 }}>RESEARCH HUB</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <h1 style={{ fontSize: 30, fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--text-primary)', margin: 0, marginBottom: 6 }}>
                Projects
              </h1>
              <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: 0 }}>
                Organize your research into focused, persistent workspaces.
              </p>
            </div>
            <button onClick={() => setShowCreate(true)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg, #4361ee, #00d4ff)', color: 'white', fontWeight: 600, fontSize: 14, cursor: 'pointer', boxShadow: '0 4px 16px rgba(67,97,238,0.4)', flexShrink: 0 }}>
              <Plus size={16} /> New Project
            </button>
          </div>
        </div>

        {/* Stats bar */}
        {projects.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 24 }}>
            {[
              { label: 'Total', value: stats.total, color: '#4361ee', icon: FolderOpen },
              { label: 'Active', value: stats.active, color: '#06d6a0', icon: Circle },
              { label: 'Completed', value: stats.completed, color: '#4cc9f0', icon: CheckCircle },
              { label: 'Notes', value: stats.notes, color: '#c9a84c', icon: StickyNote },
            ].map(s => {
              const Icon = s.icon;
              return (
                <div key={s.label} style={{ padding: '14px 16px', borderRadius: 10, background: 'var(--bg-elevated)', border: `1px solid ${s.color}20`, textAlign: 'center' }}>
                  <Icon size={16} color={s.color} style={{ marginBottom: 6 }} />
                  <div style={{ fontSize: 22, fontWeight: 700, color: s.color, fontFamily: 'var(--font-display)' }}>{s.value}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.label}</div>
                </div>
              );
            })}
          </div>
        )}

        {/* Filter + Search */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 180 }}>
            <Search size={13} color="var(--text-muted)" style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search projects..." style={{ width: '100%', paddingLeft: 32, paddingRight: 10, paddingTop: 8, paddingBottom: 8, borderRadius: 8, border: '1px solid var(--border-dim)', background: 'var(--bg-elevated)', color: 'var(--text-primary)', fontSize: 13, outline: 'none', boxSizing: 'border-box' }} />
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {(['all', 'active', 'completed', 'archived'] as const).map(f => (
              <button key={f} onClick={() => setFilter(f)} style={{ padding: '6px 14px', borderRadius: 99, border: `1px solid ${filter === f ? '#4361ee' : 'var(--border-dim)'}`, background: filter === f ? 'rgba(67,97,238,0.12)' : 'transparent', color: filter === f ? '#4361ee' : 'var(--text-muted)', fontSize: 12, cursor: 'pointer', textTransform: 'capitalize', transition: 'all 0.15s' }}>
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Empty state */}
        {sorted.length === 0 && (
          <div style={{ textAlign: 'center', padding: '64px 24px', border: '1px dashed var(--border-dim)', borderRadius: 16 }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>◈</div>
            <div style={{ fontSize: 17, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>
              {projects.length === 0 ? 'No projects yet' : 'No matching projects'}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 24 }}>
              {projects.length === 0 ? 'Create your first research project to begin organizing your ideas.' : 'Try adjusting your search or filter.'}
            </div>
            {projects.length === 0 && (
              <button onClick={() => setShowCreate(true)} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 24px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg, #4361ee, #00d4ff)', color: 'white', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}>
                <Plus size={14} /> Create First Project
              </button>
            )}
          </div>
        )}

        {/* Project cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {sorted.map(project => (
            <ProjectCard
              key={project.id}
              project={project}
              expanded={expandedId === project.id}
              onExpand={() => setExpandedId(expandedId === project.id ? null : project.id)}
            />
          ))}
        </div>

        {/* Bottom spacing */}
        <div style={{ height: 80 }} />
      </div>

      {showCreate && <CreateProjectModal onClose={() => setShowCreate(false)} />}
    </div>
  );
}
