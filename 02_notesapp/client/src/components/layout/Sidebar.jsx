import { useState } from 'react';
import {
  LayoutDashboard, Search, Archive, Settings, HelpCircle,
  FolderPlus, ChevronDown, ChevronRight, BookOpen, Plus, Trash2, X
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

const typeColors = {
  theory: '#6366f1', lab: '#10b981', project: '#f59e0b', general: '#64748b'
};

export default function Sidebar({ semesters, folders, onCreateSemester, onCreateFolder, onDeleteFolder, onHelpOpen, mobileOpen, onMobileClose }) {
  const { view, setView, activeSemester, setActiveSemester, activeFolder, setActiveFolder } = useApp();
  const [expandedSems, setExpandedSems] = useState({});
  const [semModal, setSemModal] = useState(false);
  const [semName, setSemName] = useState('');
  const [semNum, setSemNum] = useState('');
  const [folderModal, setFolderModal] = useState(null);
  const [folderName, setFolderName] = useState('');
  const [folderType, setFolderType] = useState('theory');

  const isMobile = window.innerWidth < 900;

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'search', label: 'Search', icon: Search },
    { id: 'archives', label: 'Archives', icon: Archive }
  ];

  const navigate = (id) => {
    setView(id); setActiveFolder(null); onMobileClose?.();
  };

  const toggleSem = (id) => setExpandedSems(prev => ({ ...prev, [id]: !prev[id] }));

  const handleSemSubmit = async (e) => {
    e.preventDefault();
    if (!semName.trim() || !semNum) return;
    await onCreateSemester({ name: semName, number: parseInt(semNum) });
    setSemName(''); setSemNum(''); setSemModal(false);
  };

  const handleFolderSubmit = async (e) => {
    e.preventDefault();
    if (!folderName.trim()) return;
    await onCreateFolder({ name: folderName, type: folderType, semester: folderModal, color: typeColors[folderType] });
    setFolderName(''); setFolderType('theory'); setFolderModal(null);
  };

  const foldersBySem = (semId) => folders.filter(f => (f.semester?._id || f.semester) === semId);

  return (
    <>
      {isMobile && mobileOpen && <div className="sidebar-backdrop" onClick={onMobileClose} />}

      <aside className={`sidebar ${isMobile && mobileOpen ? 'sidebar-open' : ''}`}
        style={isMobile ? { transform: mobileOpen ? 'translateX(0)' : 'translateX(-100%)' } : {}}
      >
        <div className="sidebar-brand">
          <div className="brand-icon"><BookOpen size={18} /></div>
          <div>
            <div className="brand-name">SemNotes</div>
            <div className="brand-sub">University Notes</div>
          </div>
          {isMobile && (
            <button className="icon-btn" style={{ marginLeft: 'auto' }} onClick={onMobileClose}>
              <X size={16} />
            </button>
          )}
        </div>

        <nav className="sidebar-nav">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button key={id} className={`nav-item ${view === id ? 'active' : ''}`} onClick={() => navigate(id)}>
              <Icon size={16} /><span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-section">
          <div className="section-header">
            <span>Semesters</span>
            <button className="icon-btn" onClick={() => setSemModal(true)} title="New semester">
              <Plus size={14} />
            </button>
          </div>

          {semesters.length === 0 && (
            <p style={{ fontSize: '12px', color: 'var(--text-3)', padding: '4px 8px' }}>
              No semesters yet. Click + to add one.
            </p>
          )}

          {semesters.map(sem => (
            <div key={sem._id} className="sem-group">
              <div
                className={`sem-row ${activeSemester === sem._id ? 'active' : ''}`}
                onClick={() => { setActiveSemester(sem._id); toggleSem(sem._id); setActiveFolder(null); setView('notes'); onMobileClose?.(); }}
              >
                {expandedSems[sem._id] ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                <span className="sem-name">{sem.name}</span>
                <button className="icon-btn ml-auto" onClick={(e) => { e.stopPropagation(); setFolderModal(sem._id); }} title="Add folder">
                  <FolderPlus size={12} />
                </button>
              </div>

              {expandedSems[sem._id] && (
                <div className="folder-list">
                  {foldersBySem(sem._id).length === 0 && (
                    <p style={{ fontSize: '11px', color: 'var(--text-3)', padding: '4px 8px' }}>No folders yet.</p>
                  )}
                  {foldersBySem(sem._id).map(folder => (
                    <div
                      key={folder._id}
                      className={`folder-item ${activeFolder === folder._id ? 'active' : ''}`}
                      onClick={() => { setActiveFolder(folder._id); setActiveSemester(sem._id); setView('notes'); onMobileClose?.(); }}
                    >
                      <span className="folder-dot" style={{ background: folder.color }} />
                      <span className="folder-name">{folder.name}</span>
                      <span className="folder-type-tag">{folder.type}</span>
                      <button className="icon-btn-sm danger" onClick={(e) => { e.stopPropagation(); onDeleteFolder(folder._id); }}>
                        <Trash2 size={11} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="sidebar-footer">
          <button className={`nav-item ${view === 'settings' ? 'active' : ''}`} onClick={() => navigate('settings')}>
            <Settings size={16} /><span>Settings</span>
          </button>
          <button className="nav-item" onClick={() => { onHelpOpen(); onMobileClose?.(); }}>
            <HelpCircle size={16} /><span>Help</span>
          </button>
        </div>

        {semModal && (
          <div className="modal-overlay" onClick={() => setSemModal(false)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <h3>New Semester</h3>
              <form onSubmit={handleSemSubmit}>
                <input className="modal-input" placeholder="e.g. Semester 3" value={semName} onChange={e => setSemName(e.target.value)} required />
                <input className="modal-input" type="number" placeholder="Semester number (1-8)" value={semNum} onChange={e => setSemNum(e.target.value)} min="1" max="8" required />
                <div className="modal-actions">
                  <button type="button" className="btn-secondary" onClick={() => setSemModal(false)}>Cancel</button>
                  <button type="submit" className="btn-primary">Create</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {folderModal && (
          <div className="modal-overlay" onClick={() => setFolderModal(null)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <h3>New Folder</h3>
              <form onSubmit={handleFolderSubmit}>
                <input className="modal-input" placeholder="Subject name" value={folderName} onChange={e => setFolderName(e.target.value)} required />
                <select className="modal-input" value={folderType} onChange={e => setFolderType(e.target.value)}>
                  <option value="theory">Theory</option>
                  <option value="lab">Lab</option>
                  <option value="project">Project</option>
                  <option value="general">General</option>
                </select>
                <div className="modal-actions">
                  <button type="button" className="btn-secondary" onClick={() => setFolderModal(null)}>Cancel</button>
                  <button type="submit" className="btn-primary">Create</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}