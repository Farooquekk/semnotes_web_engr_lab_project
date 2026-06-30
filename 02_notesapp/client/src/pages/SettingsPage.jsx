import { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { Sun, Moon, User, Lock, Trash2, CheckCircle } from 'lucide-react';

export default function SettingsPage() {
  const { theme, toggle } = useTheme();
  const { user, updateProfile, logout } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [saving, setSaving] = useState(false);
  const [pwSaving, setPwSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');
  const [pwMsg, setPwMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');
  const [pwErr, setPwErr] = useState('');

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setProfileErr('');
    setProfileMsg('');
    try {
      await updateProfile({ name });
      setProfileMsg('Name updated successfully');
    } catch (err) {
      setProfileErr(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (!currentPw || !newPw) return;
    setPwSaving(true);
    setPwErr('');
    setPwMsg('');
    try {
      await updateProfile({ currentPassword: currentPw, newPassword: newPw });
      setPwMsg('Password changed successfully');
      setCurrentPw('');
      setNewPw('');
    } catch (err) {
      setPwErr(err.message);
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <div className="settings-page">
      <h2 className="settings-title">Settings</h2>

      <div className="settings-grid">
        <div className="settings-card">
          <div className="settings-card-header">
            <User size={16} />
            <span>Profile</span>
          </div>
          <p className="settings-desc">Update your display name.</p>
          <form onSubmit={handleProfileSave} className="settings-form">
            <div className="form-field">
              <label className="field-label">Display Name</label>
              <input
                className="field-input"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Your name"
              />
            </div>
            <div className="form-field">
              <label className="field-label">Email</label>
              <input className="field-input" value={user?.email || ''} disabled />
            </div>
            {profileMsg && <p className="success-msg"><CheckCircle size={13} /> {profileMsg}</p>}
            {profileErr && <p className="form-error">{profileErr}</p>}
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            <Lock size={16} />
            <span>Change Password</span>
          </div>
          <p className="settings-desc">Use a strong password of at least 6 characters.</p>
          <form onSubmit={handlePasswordSave} className="settings-form">
            <div className="form-field">
              <label className="field-label">Current Password</label>
              <input
                className="field-input"
                type="password"
                value={currentPw}
                onChange={e => setCurrentPw(e.target.value)}
                placeholder="Enter current password"
              />
            </div>
            <div className="form-field">
              <label className="field-label">New Password</label>
              <input
                className="field-input"
                type="password"
                value={newPw}
                onChange={e => setNewPw(e.target.value)}
                placeholder="Enter new password"
              />
            </div>
            {pwMsg && <p className="success-msg"><CheckCircle size={13} /> {pwMsg}</p>}
            {pwErr && <p className="form-error">{pwErr}</p>}
            <button type="submit" className="btn-primary" disabled={pwSaving}>
              {pwSaving ? 'Changing...' : 'Change Password'}
            </button>
          </form>
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            {theme === 'light' ? <Sun size={16} /> : <Moon size={16} />}
            <span>Appearance</span>
          </div>
          <p className="settings-desc">Choose between light and dark mode.</p>
          <div className="theme-options">
            <button
              className={`theme-option ${theme === 'light' ? 'active' : ''}`}
              onClick={() => theme === 'dark' && toggle()}
            >
              <Sun size={18} />
              <span>Light</span>
            </button>
            <button
              className={`theme-option ${theme === 'dark' ? 'active' : ''}`}
              onClick={() => theme === 'light' && toggle()}
            >
              <Moon size={18} />
              <span>Dark</span>
            </button>
          </div>
        </div>

        <div className="settings-card danger-card">
          <div className="settings-card-header">
            <Trash2 size={16} />
            <span>Account</span>
          </div>
          <p className="settings-desc">Sign out from your account on this device.</p>
          <button className="btn-danger" onClick={logout}>
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
