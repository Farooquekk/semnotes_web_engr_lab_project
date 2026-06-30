import { useState, useEffect } from 'react';
import { ChevronRight, TrendingUp, FileText, BookOpen, Star } from 'lucide-react';
import NoteCard from '../components/notes/NoteCard';
import FolderCard from '../components/folders/FolderCard';
import { useApp } from '../context/AppContext';
import { notesApi } from '../services/api';

const FILTER_OPTIONS = ['Today', 'This Week', 'This Month'];

function filterByDate(notes, filter) {
  const now = new Date();
  return notes.filter(n => {
    const d = new Date(n.updatedAt || n.createdAt);
    if (filter === 'Today') return d.toDateString() === now.toDateString();
    if (filter === 'This Week') {
      const w = new Date(now);
      w.setDate(now.getDate() - 7);
      return d >= w;
    }
    return true;
  });
}

const statCards = [
  { key: 'totalNotes', label: 'Total Notes',   icon: FileText,   bg: '#ede9fe', color: '#7c3aed' },
  { key: 'totalWords', label: 'Words Written',  icon: TrendingUp, bg: '#dcfce7', color: '#16a34a' },
  { key: 'weeklyNotes', label: 'This Week',     icon: BookOpen,   bg: '#fef3c7', color: '#d97706' },
  { key: 'topType',    label: 'Top Type',       icon: Star,       bg: '#fee2e2', color: '#dc2626' },
];

export default function Dashboard({ notes, folders, onDelete, onTogglePin, onToggleArchive, onDuplicate }) {
  const [dateFilter, setDateFilter] = useState('This Month');
  const [stats, setStats] = useState(null);
  const { openNewNote } = useApp();

  // Refetch stats whenever notes array length or content changes
  useEffect(() => {
    notesApi.getStats()
      .then(data => {
        setStats({
          totalNotes:  data.totalNotes ?? 0,
          totalWords:  (data.totalWords ?? 0).toLocaleString(),
          weeklyNotes: (data.weeklyCount ?? []).reduce((s, d) => s + d.count, 0),
          topType:     data.typeBreakdown?.[0]?._id ?? '—'
        });
      })
      .catch(() => {
        // If stats endpoint fails, build from notes in memory
        const wordTotal = notes.reduce((s, n) => s + (n.wordCount || 0), 0);
        const now = new Date();
        const weekAgo = new Date(now);
        weekAgo.setDate(now.getDate() - 7);
        const weekly = notes.filter(n => new Date(n.createdAt) >= weekAgo).length;
        const typeCounts = {};
        notes.forEach(n => { typeCounts[n.type] = (typeCounts[n.type] || 0) + 1; });
        const topType = Object.entries(typeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—';
        setStats({
          totalNotes:  notes.length,
          totalWords:  wordTotal.toLocaleString(),
          weeklyNotes: weekly,
          topType
        });
      });
  }, [notes.length, notes.map(n => n._id).join()]);

  const recentNotes = filterByDate(notes, dateFilter).slice(0, 8);

  return (
    <div className="dashboard">
      <div className="stats-row">
        {statCards.map(({ key, label, icon: Icon, bg, color }) => (
          <div className="stat-card" key={key}>
            <div className="stat-icon" style={{ background: bg, color }}>
              <Icon size={18} />
            </div>
            <div>
              <div className="stat-value">
                {stats !== null ? stats[key] : '—'}
              </div>
              <div className="stat-label">{label}</div>
            </div>
          </div>
        ))}
      </div>

      <section className="dash-section">
        <div className="section-row">
          <h2 className="section-title">My Notes</h2>
          <div className="filter-tabs">
            {FILTER_OPTIONS.map(opt => (
              <button
                key={opt}
                className={`filter-tab ${dateFilter === opt ? 'active' : ''}`}
                onClick={() => setDateFilter(opt)}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {recentNotes.length === 0 ? (
          <div className="empty-state">
            <p>
              {notes.length === 0
                ? 'No notes yet.'
                : `No notes for ${dateFilter.toLowerCase()}. Try "This Month".`}
            </p>
            {notes.length === 0 && (
              <button className="btn-primary" onClick={() => openNewNote()}>
                Create your first note
              </button>
            )}
          </div>
        ) : (
          <div className="notes-scroll">
            {recentNotes.map(note => (
              <NoteCard
                key={note._id}
                note={note}
                onDelete={onDelete}
                onTogglePin={onTogglePin}
                onToggleArchive={onToggleArchive}
                onDuplicate={onDuplicate}
                onSelect={() => {}}
              />
            ))}
            {notes.length > 8 && (
              <button className="scroll-more-btn"><ChevronRight size={20} /></button>
            )}
          </div>
        )}
      </section>

      <section className="dash-section">
        <div className="section-row">
          <h2 className="section-title">Recent Folders</h2>
        </div>
        {folders.length === 0 ? (
          <div className="empty-state">
            <p>No folders yet. Add a semester and create folders from the sidebar.</p>
          </div>
        ) : (
          <div className="folders-scroll">
            {folders.slice(0, 10).map(folder => (
              <FolderCard key={folder._id} folder={folder} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}