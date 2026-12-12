import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Archive,
  ArchiveRestore,
  Bold,
  Check,
  CheckSquare,
  Copy,
  FileText,
  Heading1,
  Heading2,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Moon,
  Pin,
  Plus,
  Search,
  Sun,
  Trash2,
  Underline,
  X
} from 'lucide-react';
import './Notebook.css';

function createNoteId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `note_${crypto.randomUUID()}`;
  }
  return `note_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function stripHtml(html) {
  const div = document.createElement('div');
  div.innerHTML = html || '';
  return (div.textContent || div.innerText || '').trim();
}

function formatNoteDate(timestamp) {
  if (!timestamp) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  }).format(new Date(timestamp));
}

function formatShortNoteDate(timestamp) {
  if (!timestamp) return '';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric'
  }).format(new Date(timestamp));
}

function countWords(text) {
  const trimmed = (text || '').trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export default function Notebook({
  notes,
  editorTheme,
  onSaveNotes,
  onChangeEditorTheme
}) {
  const [selectedId, setSelectedId] = useState(() => {
    const firstActive = notes.find((n) => !n.archived);
    return firstActive?.id || notes[0]?.id || null;
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('updatedDesc'); // 'updatedDesc' | 'createdDesc' | 'createdAsc'
  const [viewMode, setViewMode] = useState('active'); // 'active' | 'archived'

  // Draft state for currently selected note
  const [draftTitle, setDraftTitle] = useState('');
  const [saveStatus, setSaveStatus] = useState('saved'); // 'saved' | 'unsaved' | 'saving'
  const [wordCount, setWordCount] = useState(0);

  // Inline Link popover state
  const [linkPopoverOpen, setLinkPopoverOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkText, setLinkText] = useState('');

  const editorRef = useRef(null);
  const saveTimerRef = useRef(null);
  const pendingDraftRef = useRef(null);
  const savedSelectionRef = useRef(null);
  const notesRef = useRef(notes);

  useEffect(() => {
    notesRef.current = notes;
  }, [notes]);

  const selectedNote = useMemo(
    () => notes.find((n) => n.id === selectedId) || null,
    [notes, selectedId]
  );

  // Flush any pending autosave cleanly
  const flushSave = useCallback(() => {
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    const pending = pendingDraftRef.current;
    if (!pending) return;

    pendingDraftRef.current = null;
    setSaveStatus('saving');

    const now = Date.now();
    const plainText = stripHtml(pending.contentHtml);
    const updated = notesRef.current.map((note) =>
      note.id === pending.id
        ? {
            ...note,
            title: pending.title,
            contentHtml: pending.contentHtml,
            plainText,
            updatedAt: now
          }
        : note
    );
    onSaveNotes(updated);
    window.setTimeout(() => {
      setSaveStatus((prev) => (prev === 'saving' ? 'saved' : prev));
    }, 180);
  }, [onSaveNotes]);

  // Flush on unmount
  useEffect(() => {
    return () => {
      flushSave();
    };
  }, [flushSave]);

  // Load selected note into editor when selectedId changes
  useEffect(() => {
    if (!selectedNote) {
      setDraftTitle('');
      setWordCount(0);
      if (editorRef.current) {
        editorRef.current.innerHTML = '';
      }
      setSaveStatus('saved');
      return;
    }

    setDraftTitle(selectedNote.title || '');
    if (editorRef.current) {
      editorRef.current.innerHTML = selectedNote.contentHtml || '';
    }
    setWordCount(countWords(selectedNote.plainText || stripHtml(selectedNote.contentHtml)));
    setSaveStatus('saved');
    setLinkPopoverOpen(false);
  }, [selectedId]); // eslint-disable-line react-hooks/exhaustive-deps

  const scheduleAutosave = useCallback(
    (noteId, nextTitle, nextHtml) => {
      pendingDraftRef.current = {
        id: noteId,
        title: nextTitle,
        contentHtml: nextHtml
      };
      setSaveStatus('unsaved');

      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
      }

      saveTimerRef.current = window.setTimeout(() => {
        flushSave();
      }, 450);
    },
    [flushSave]
  );

  const handleSelectNote = (noteId) => {
    if (noteId === selectedId) return;
    flushSave();
    setSelectedId(noteId);
  };

  const handleCreateNote = () => {
    flushSave();
    const now = Date.now();
    const newNote = {
      id: createNoteId(),
      title: '',
      contentHtml: '',
      plainText: '',
      pinned: false,
      archived: false,
      createdAt: now,
      updatedAt: now
    };
    onSaveNotes([newNote, ...notes]);
    setViewMode('active');
    setSelectedId(newNote.id);
    window.setTimeout(() => {
      const titleEl = document.getElementById('notebook-title-input');
      titleEl?.focus();
    }, 30);
  };

  const handleDuplicateNote = (note) => {
    flushSave();
    const now = Date.now();
    const copy = {
      ...note,
      id: createNoteId(),
      title: note.title ? `${note.title} (Copy)` : 'Untitled Note (Copy)',
      pinned: false,
      createdAt: now,
      updatedAt: now
    };
    onSaveNotes([copy, ...notes]);
    setSelectedId(copy.id);
  };

  const handleTogglePin = (noteId) => {
    flushSave();
    onSaveNotes(
      notes.map((n) => (n.id === noteId ? { ...n, pinned: !n.pinned } : n))
    );
  };

  const handleToggleArchive = (noteId) => {
    flushSave();
    const target = notes.find((n) => n.id === noteId);
    if (!target) return;
    const nextArchived = !target.archived;
    const updated = notes.map((n) =>
      n.id === noteId
        ? { ...n, archived: nextArchived, pinned: nextArchived ? false : n.pinned }
        : n
    );
    onSaveNotes(updated);

    if (selectedId === noteId) {
      const fallback = updated.find(
        (n) => (viewMode === 'archived' ? n.archived : !n.archived) && n.id !== noteId
      );
      setSelectedId(fallback?.id || null);
    }
  };

  const handleDeleteNote = (noteId) => {
    if (pendingDraftRef.current?.id === noteId) {
      pendingDraftRef.current = null;
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
    }
    const updated = notes.filter((n) => n.id !== noteId);
    onSaveNotes(updated);
    if (selectedId === noteId) {
      const fallback = updated.find((n) =>
        viewMode === 'archived' ? n.archived : !n.archived
      );
      setSelectedId(fallback?.id || null);
    }
  };

  const handleTitleChange = (e) => {
    if (!selectedNote) return;
    const nextTitle = e.target.value;
    setDraftTitle(nextTitle);
    const currentHtml = editorRef.current ? editorRef.current.innerHTML : '';
    scheduleAutosave(selectedNote.id, nextTitle, currentHtml);
  };

  const handleEditorInput = () => {
    if (!selectedNote || !editorRef.current) return;
    const html = editorRef.current.innerHTML;
    setWordCount(countWords(stripHtml(html)));
    scheduleAutosave(selectedNote.id, draftTitle, html);
  };

  // Persist checkbox state changes inside checklist items
  const handleEditorClick = (e) => {
    if (e.target && e.target.matches('input[type="checkbox"]')) {
      const checkbox = e.target;
      if (checkbox.checked) {
        checkbox.setAttribute('checked', 'checked');
      } else {
        checkbox.removeAttribute('checked');
      }
      const row = checkbox.closest('.note-checklist-item');
      if (row) {
        row.classList.toggle('is-checked', checkbox.checked);
      }
      handleEditorInput();
    }
  };

  const applyCommand = (command, value = null) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(command, false, value);
    handleEditorInput();
  };

  const insertChecklistItem = () => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    const html =
      '<div class="note-checklist-item"><input type="checkbox" /><span class="note-checklist-text">Checklist item</span></div><div><br></div>';
    document.execCommand('insertHTML', false, html);
    handleEditorInput();
  };

  const openLinkPopover = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      savedSelectionRef.current = sel.getRangeAt(0).cloneRange();
      setLinkText(sel.toString() || '');
    } else {
      savedSelectionRef.current = null;
      setLinkText('');
    }
    setLinkUrl('');
    setLinkPopoverOpen((prev) => !prev);
  };

  const handleInsertLink = (e) => {
    e.preventDefault();
    const rawUrl = linkUrl.trim();
    if (!rawUrl || !editorRef.current) return;
    const safeUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
    const label = linkText.trim() || safeUrl;

    editorRef.current.focus();
    if (savedSelectionRef.current) {
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(savedSelectionRef.current);
    }

    const anchor = document.createElement('a');
    anchor.href = safeUrl;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.textContent = label;
    document.execCommand('insertHTML', false, `${anchor.outerHTML}&nbsp;`);

    setLinkPopoverOpen(false);
    setLinkUrl('');
    setLinkText('');
    handleEditorInput();
  };

  // Filtered and sorted notes list
  const visibleNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = notes.filter((note) => {
      const matchesArchive = viewMode === 'archived' ? note.archived : !note.archived;
      if (!matchesArchive) return false;
      if (!q) return true;
      const inTitle = (note.title || '').toLowerCase().includes(q);
      const inBody = (note.plainText || '').toLowerCase().includes(q);
      return inTitle || inBody;
    });

    return [...list].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      if (sortBy === 'createdDesc') return (b.createdAt || 0) - (a.createdAt || 0);
      if (sortBy === 'createdAsc') return (a.createdAt || 0) - (b.createdAt || 0);
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    });
  }, [notes, searchQuery, sortBy, viewMode]);

  const activeCount = notes.filter((n) => !n.archived).length;
  const archivedCount = notes.filter((n) => n.archived).length;

  return (
    <div className="notebook-page page-enter">
      <header className="notebook-page__header">
        <div>
          <span className="section-kicker">PERSONAL SCRATCHPAD</span>
          <h1 className="notebook-page__title font-serif">Notebook</h1>
          <p className="notebook-page__subtitle">
            A quiet journal for spontaneous ideas, reading notes, and rough drafts.
          </p>
        </div>

        <div className="notebook-page__header-actions">
          <div className="notebook-surface-toggle" role="group" aria-label="Editor surface theme">
            <button
              type="button"
              className={`notebook-surface-toggle__btn ${
                editorTheme === 'dark' ? 'is-active' : ''
              }`}
              onClick={() => onChangeEditorTheme('dark')}
              title="Dark writing workspace"
            >
              <Moon size={13} />
              <span>Dark</span>
            </button>
            <button
              type="button"
              className={`notebook-surface-toggle__btn ${
                editorTheme === 'paper' ? 'is-active' : ''
              }`}
              onClick={() => onChangeEditorTheme('paper')}
              title="Warm paper surface"
            >
              <Sun size={13} />
              <span>Warm Paper</span>
            </button>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={handleCreateNote}
          >
            <Plus size={15} />
            <span>New Note</span>
          </button>
        </div>
      </header>

      <div className="notebook-workspace">
        {/* Left Pane: Notes Index */}
        <aside className="notebook-sidebar card-surface" aria-label="Saved notes list">
          <div className="notebook-sidebar__search">
            <Search size={14} className="notebook-sidebar__search-icon" />
            <input
              type="text"
              className="notebook-sidebar__search-input"
              placeholder="Search notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search notes"
            />
            {searchQuery && (
              <button
                type="button"
                className="notebook-sidebar__clear"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                <X size={13} />
              </button>
            )}
          </div>

          <div className="notebook-sidebar__controls">
            <div className="notebook-sidebar__tabs">
              <button
                type="button"
                className={`notebook-tab ${viewMode === 'active' ? 'is-active' : ''}`}
                onClick={() => setViewMode('active')}
              >
                Notes <span className="font-mono">{activeCount}</span>
              </button>
              <button
                type="button"
                className={`notebook-tab ${viewMode === 'archived' ? 'is-active' : ''}`}
                onClick={() => setViewMode('archived')}
              >
                Archived <span className="font-mono">{archivedCount}</span>
              </button>
            </div>

            <select
              className="notebook-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort notes"
            >
              <option value="updatedDesc">Last edited</option>
              <option value="createdDesc">Newest first</option>
              <option value="createdAsc">Oldest first</option>
            </select>
          </div>

          {visibleNotes.length === 0 ? (
            <div className="notebook-sidebar__empty">
              <FileText size={20} strokeWidth={1.5} />
              <p>
                {searchQuery
                  ? 'No notes match your search.'
                  : viewMode === 'archived'
                    ? 'No archived notes.'
                    : 'Your notebook is empty.'}
              </p>
              {!searchQuery && viewMode === 'active' && (
                <button
                  type="button"
                  className="btn btn-secondary notebook-sidebar__empty-btn"
                  onClick={handleCreateNote}
                >
                  Create your first note
                </button>
              )}
            </div>
          ) : (
            <ul className="notebook-list">
              {visibleNotes.map((note) => {
                const isSelected = note.id === selectedId;
                const snippet = (note.plainText || '').slice(0, 80);
                return (
                  <li key={note.id}>
                    <button
                      type="button"
                      className={`notebook-list__item ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => handleSelectNote(note.id)}
                    >
                      <div className="notebook-list__item-top">
                        <span className="notebook-list__title">
                          {note.pinned && (
                            <Pin size={11} className="notebook-list__pin-icon" />
                          )}
                          {note.title?.trim() || 'Untitled Note'}
                        </span>
                        <span className="notebook-list__date font-mono">
                          {formatShortNoteDate(note.updatedAt)}
                        </span>
                      </div>
                      <p className="notebook-list__snippet">
                        {snippet || 'Empty draft...'}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>

        {/* Right Pane: Editorial Writing Workspace */}
        <section
          className={`notebook-editor card-surface notebook-editor--${editorTheme}`}
          aria-label="Note editor"
        >
          {selectedNote ? (
            <>
              {/* Note Action Bar */}
              <div className="notebook-editor__topbar">
                <div className="notebook-editor__status font-mono" aria-live="polite">
                  {saveStatus === 'saving' && (
                    <span className="save-status save-status--saving">Saving...</span>
                  )}
                  {saveStatus === 'unsaved' && (
                    <span className="save-status save-status--unsaved">
                      Unsaved changes
                    </span>
                  )}
                  {saveStatus === 'saved' && (
                    <span className="save-status save-status--saved">
                      <Check size={12} /> Saved
                    </span>
                  )}
                  <span className="notebook-editor__sep">·</span>
                  <span>
                    {wordCount} {wordCount === 1 ? 'word' : 'words'}
                  </span>
                </div>

                <div className="notebook-editor__actions">
                  <button
                    type="button"
                    className={`btn btn-ghost btn-icon ${
                      selectedNote.pinned ? 'is-pinned' : ''
                    }`}
                    onClick={() => handleTogglePin(selectedNote.id)}
                    title={selectedNote.pinned ? 'Unpin note' : 'Pin note'}
                    aria-label={selectedNote.pinned ? 'Unpin note' : 'Pin note'}
                  >
                    <Pin size={14} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon"
                    onClick={() => handleDuplicateNote(selectedNote)}
                    title="Duplicate note"
                    aria-label="Duplicate note"
                  >
                    <Copy size={14} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon"
                    onClick={() => handleToggleArchive(selectedNote.id)}
                    title={selectedNote.archived ? 'Restore from archive' : 'Archive note'}
                    aria-label={
                      selectedNote.archived ? 'Restore from archive' : 'Archive note'
                    }
                  >
                    {selectedNote.archived ? (
                      <ArchiveRestore size={14} />
                    ) : (
                      <Archive size={14} />
                    )}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon notebook-editor__delete"
                    onClick={() => handleDeleteNote(selectedNote.id)}
                    title="Delete note"
                    aria-label="Delete note"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {/* Formatting Toolbar */}
              <div className="notebook-toolbar" role="toolbar" aria-label="Text formatting">
                <button
                  type="button"
                  className="toolbar-btn"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => applyCommand('formatBlock', '<h1>')}
                  title="Heading 1"
                  aria-label="Heading 1"
                >
                  <Heading1 size={14} />
                </button>
                <button
                  type="button"
                  className="toolbar-btn"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => applyCommand('formatBlock', '<h2>')}
                  title="Heading 2"
                  aria-label="Heading 2"
                >
                  <Heading2 size={14} />
                </button>

                <span className="toolbar-divider" />

                <button
                  type="button"
                  className="toolbar-btn"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => applyCommand('bold')}
                  title="Bold"
                  aria-label="Bold"
                >
                  <Bold size={14} />
                </button>
                <button
                  type="button"
                  className="toolbar-btn"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => applyCommand('italic')}
                  title="Italic"
                  aria-label="Italic"
                >
                  <Italic size={14} />
                </button>
                <button
                  type="button"
                  className="toolbar-btn"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => applyCommand('underline')}
                  title="Underline"
                  aria-label="Underline"
                >
                  <Underline size={14} />
                </button>

                <span className="toolbar-divider" />

                <button
                  type="button"
                  className="toolbar-btn"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => applyCommand('insertUnorderedList')}
                  title="Bullet list"
                  aria-label="Bullet list"
                >
                  <List size={14} />
                </button>
                <button
                  type="button"
                  className="toolbar-btn"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => applyCommand('insertOrderedList')}
                  title="Numbered list"
                  aria-label="Numbered list"
                >
                  <ListOrdered size={14} />
                </button>
                <button
                  type="button"
                  className="toolbar-btn"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={insertChecklistItem}
                  title="Insert checklist item"
                  aria-label="Insert checklist item"
                >
                  <CheckSquare size={14} />
                </button>

                <span className="toolbar-divider" />

                <button
                  type="button"
                  className={`toolbar-btn ${linkPopoverOpen ? 'is-active' : ''}`}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={openLinkPopover}
                  title="Insert link"
                  aria-label="Insert link"
                >
                  <LinkIcon size={14} />
                </button>
              </div>

              {linkPopoverOpen && (
                <form className="notebook-link-bar" onSubmit={handleInsertLink}>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="https://example.com"
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    autoFocus
                    aria-label="Link URL"
                  />
                  <input
                    type="text"
                    className="input-field"
                    placeholder="Link label (optional)"
                    value={linkText}
                    onChange={(e) => setLinkText(e.target.value)}
                    aria-label="Link display text"
                  />
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={!linkUrl.trim()}
                  >
                    Insert
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon"
                    onClick={() => setLinkPopoverOpen(false)}
                    aria-label="Cancel link"
                  >
                    <X size={14} />
                  </button>
                </form>
              )}

              {/* Title + Metadata */}
              <div className="notebook-editor__sheet">
                <input
                  id="notebook-title-input"
                  type="text"
                  className="notebook-editor__title font-serif"
                  placeholder="Untitled note..."
                  value={draftTitle}
                  onChange={handleTitleChange}
                  maxLength={140}
                  aria-label="Note title"
                />

                <div className="notebook-editor__dates font-mono">
                  <span>Created {formatNoteDate(selectedNote.createdAt)}</span>
                  <span>·</span>
                  <span>Edited {formatNoteDate(selectedNote.updatedAt)}</span>
                </div>

                {/* Rich Editable Content Area */}
                <div
                  ref={editorRef}
                  className="notebook-editor__canvas"
                  contentEditable
                  suppressContentEditableWarning
                  onInput={handleEditorInput}
                  onClick={handleEditorClick}
                  data-placeholder="Start writing thoughts, study excerpts, outlines, or evening reflections..."
                  role="textbox"
                  aria-multiline="true"
                  aria-label="Note content"
                />
              </div>
            </>
          ) : (
            <div className="notebook-editor__empty">
              <FileText size={26} strokeWidth={1.4} />
              <h2 className="font-serif">Select a note or start a new draft</h2>
              <p>
                Everything you write is saved automatically in your local workspace.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleCreateNote}
              >
                <Plus size={15} />
                <span>Create New Note</span>
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
