import { Folder } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const typeLabel = { theory: 'TH', lab: 'LB', project: 'PR', general: 'GN' };

export default function FolderCard({ folder }) {
  const { setActiveFolder, setActiveSemester, setView } = useApp();

  const initials = folder.name
    .split(' ')
    .slice(0, 2)
    .map(w => w[0]?.toUpperCase())
    .join('');

  const handleClick = () => {
    setActiveFolder(folder._id);
    setActiveSemester(folder.semester?._id || folder.semester);
    setView('notes');
  };

  return (
    <div className="folder-card" onClick={handleClick}>
      <div className="folder-card-icon" style={{ background: folder.color }}>
        <span className="folder-initials">{initials}</span>
      </div>
      <div className="folder-card-label">{folder.name}</div>
      <div className="folder-card-type">{typeLabel[folder.type] || 'GN'}</div>
    </div>
  );
}
