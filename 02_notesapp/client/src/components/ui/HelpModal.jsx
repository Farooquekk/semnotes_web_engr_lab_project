import { X, BookOpen, FolderPlus, StickyNote, Download, Search, Archive, Pin, Moon } from 'lucide-react';

const sections = [
  {
    icon: FolderPlus,
    title: 'Organize by Semester',
    desc: 'Click the + next to "Semesters" in the sidebar to add a new semester (e.g. Semester 3). Then click the folder icon next to a semester to add subject folders.'
  },
  {
    icon: BookOpen,
    title: 'Folder Types',
    desc: 'Each folder has a type: Theory (lecture notes), Lab (practical work), Project (group/solo projects), or General. The type is shown as a small tag on the folder icon.'
  },
  {
    icon: StickyNote,
    title: 'Creating Notes',
    desc: 'Click "New Note" in the top-right or the button on any Notes page. Set the type (Assignment, Test, Project, Exam, Lab, General), pick a semester and folder, then write your note.'
  },
  {
    icon: Download,
    title: 'Download as PDF',
    desc: 'Open the three-dot menu on any note card and choose "Download PDF". Your browser\'s print dialog will open. Select "Save as PDF" to get a clean formatted document.'
  },
  {
    icon: Pin,
    title: 'Pinning Notes',
    desc: 'Click the pin icon on a note card to pin it. Pinned notes always appear at the top of your notes list so your most important ones stay visible.'
  },
  {
    icon: Archive,
    title: 'Archiving Notes',
    desc: 'Use the three-dot menu to archive a note. Archived notes move out of your main view but are not deleted. Access them anytime from Archives in the sidebar.'
  },
  {
    icon: Search,
    title: 'Search',
    desc: 'Click the search icon in the topbar or "Search" in the sidebar. Type anything to search across all note titles and content instantly.'
  },
  {
    icon: Moon,
    title: 'Dark Mode',
    desc: 'Toggle between light and dark mode using the moon/sun icon in the topbar, or go to Settings > Appearance.'
  }
];

export default function HelpModal({ onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="help-modal" onClick={e => e.stopPropagation()}>
        <div className="help-modal-header">
          <h2>How to use SemNotes</h2>
          <button className="icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <div className="help-modal-body">
          {sections.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="help-item">
              <div className="help-icon">
                <Icon size={16} />
              </div>
              <div>
                <div className="help-item-title">{title}</div>
                <p className="help-item-desc">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
