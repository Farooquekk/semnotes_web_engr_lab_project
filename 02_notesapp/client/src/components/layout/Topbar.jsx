import { useState, useRef, useEffect } from 'react';
import { Sun, Moon, Plus, Search, Menu, Settings, LogOut } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';

export default function Topbar({ title, onMenuToggle }) {
  const { theme, toggle } = useTheme();
  const { openNewNote, setView, setSearchQuery, searchQuery, view } = useApp();
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 900);
  const dropdownRef = useRef();

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 900);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const initials = user?.name
    ?.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase() || '?';

  return (
    <header className="topbar">
      <div className="topbar-left">
        {isMobile && (
          <button className="icon-btn-lg" onClick={onMenuToggle}>
            <Menu size={18} />
          </button>
        )}
        <h1 className="page-title">{title}</h1>
      </div>

      <div className="topbar-right">
        {view === 'search' ? (
          <div className="search-bar">
            <Search size={15} className="search-icon" />
            <input
              className="search-input"
              placeholder="Search notes..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              autoFocus
            />
          </div>
        ) : (
          <button className="icon-btn-lg" onClick={() => setView('search')}>
            <Search size={17} />
          </button>
        )}

        <button className="theme-toggle" onClick={toggle} title="Toggle theme">
          {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
        </button>

        <button className="btn-primary create-btn" onClick={() => openNewNote()}>
          <Plus size={15} />
          {!isMobile && <span>New Note</span>}
        </button>

        <div className="user-menu-wrap" ref={dropdownRef}>
          <div className="user-avatar" onClick={() => setDropdownOpen(o => !o)}>
            {initials}
          </div>
          {dropdownOpen && (
            <div className="user-dropdown">
              <div className="user-dropdown-info">
                <div className="user-dropdown-name">{user?.name}</div>
                <div className="user-dropdown-email">{user?.email}</div>
              </div>
              <button className="user-dropdown-item" onClick={() => { setView('settings'); setDropdownOpen(false); }}>
                <Settings size={14} /> Settings
              </button>
              <button className="user-dropdown-item danger" onClick={() => { logout(); setDropdownOpen(false); }}>
                <LogOut size={14} /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}