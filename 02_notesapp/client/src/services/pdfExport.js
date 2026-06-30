export function downloadNoteAsPdf(note) {
  const html = `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>${note.title}</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Segoe UI', Arial, sans-serif; padding: 48px; color: #1e293b; line-height: 1.7; }
  .header { border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; margin-bottom: 28px; }
  .type-badge { display: inline-block; padding: 3px 12px; border-radius: 20px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; background: #eef2ff; color: #6366f1; margin-bottom: 10px; }
  h1 { font-size: 26px; font-weight: 700; color: #0f172a; margin-bottom: 6px; }
  .meta { font-size: 12px; color: #94a3b8; }
  .content { font-size: 15px; white-space: pre-wrap; color: #334155; }
  .footer { margin-top: 48px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #94a3b8; text-align: right; }
</style>
</head>
<body>
<div class="header">
  <div class="type-badge">${note.type || 'General'}</div>
  <h1>${note.title}</h1>
  <div class="meta">
    ${note.folder ? `Folder: ${note.folder.name} &nbsp;&bull;&nbsp;` : ''}
    ${note.semester ? `${note.semester.name} &nbsp;&bull;&nbsp;` : ''}
    ${new Date(note.createdAt).toLocaleDateString('en-US', { dateStyle: 'long' })}
  </div>
</div>
<div class="content">${escapeHtml(note.content)}</div>
<div class="footer">Exported from SemNotes &nbsp;&bull;&nbsp; ${new Date().toLocaleDateString()}</div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const win = window.open(url, '_blank');
  if (win) {
    win.onload = () => {
      win.print();
      URL.revokeObjectURL(url);
    };
  }
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
