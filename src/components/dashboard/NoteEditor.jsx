import React, { useState } from 'react';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import { useNotes } from '../../context/NotesContext';
import { Trash2, Download, Clock, FileText, Sparkles, ChevronDown } from 'lucide-react';
import { motion as Motion } from 'framer-motion';

export default function NoteEditor() {
  const { activeNote, updateNote, deleteNote, downloadSingle, downloadSingleAsText, downloadSingleAsHTML } = useNotes();
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);

  const modules = {
    toolbar: [
      [{ header: [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ color: [] }, { background: [] }],
      [{ list: 'ordered' }, { list: 'bullet' }],
      ['clean'],
    ],
  };

  if (!activeNote) {
    return (
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center bg-gradient-to-b from-slate-50 to-slate-100/80 px-6 py-16">
        <Motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-md text-center"
        >
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-lg shadow-slate-200/80 ring-1 ring-slate-200/80">
            <Sparkles className="h-8 w-8 text-indigo-500" aria-hidden />
          </div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900">
            Select a note
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-500">
            Choose a note from the sidebar or create a new one to start writing.
          </p>
        </Motion.div>
      </div>
    );
  }

  const updatedLabel = new Date(activeNote.updatedAt).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <main className="flex min-h-0 flex-1 flex-col overflow-hidden bg-white">
      <header className="shrink-0 border-b border-slate-200/90 bg-white/95 px-4 py-4 backdrop-blur-md sm:px-8 sm:py-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex items-center gap-2 text-xs font-medium text-slate-500">
              <FileText className="h-3.5 w-3.5" aria-hidden />
              <span>Editor</span>
            </div>
            <input
              className="w-full max-w-2xl border-none bg-transparent text-2xl font-semibold tracking-tight text-slate-900 outline-none placeholder:text-slate-300 sm:text-3xl"
              value={activeNote.title || ''}
              onChange={(e) => updateNote(activeNote._id, 'title', e.target.value)}
              placeholder="Untitled"
              aria-label="Note title"
            />
            <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
              <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden />
              <span>Last updated {updatedLabel}</span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:pt-1 relative">
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowDownloadMenu(!showDownloadMenu)}
                className="inline-flex h-11 items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-slate-600 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                title="Download options"
                aria-label="Download note options"
              >
                <Download className="h-5 w-5" />
                <ChevronDown className="h-4 w-4" />
              </button>
              
              {/* Download menu dropdown */}
              {showDownloadMenu && (
                <Motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="absolute right-0 top-12 z-50 w-48 rounded-lg border border-slate-200 bg-white shadow-lg"
                >
                  <button
                    type="button"
                    onClick={() => {
                      downloadSingleAsHTML(activeNote);
                      setShowDownloadMenu(false);
                    }}
                    className="block w-full px-4 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 first:rounded-t-lg"
                  >
                    📄 Download as HTML (with colors)
                  </button>
                  <div className="border-t border-slate-100" />
                  <button
                    type="button"
                    onClick={() => {
                      downloadSingleAsText(activeNote);
                      setShowDownloadMenu(false);
                    }}
                    className="block w-full px-4 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 last:rounded-b-lg"
                  >
                    📝 Download as Text (plain text)
                  </button>
                </Motion.div>
              )}
            </div>
            <button
              type="button"
              onClick={() => deleteNote(activeNote._id)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              title="Delete note"
              aria-label="Delete note"
            >
              <Trash2 className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <div className="custom-quill-wrapper scrollbar-thin min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-10 sm:py-8">
        <ReactQuill
          theme="snow"
          value={activeNote.content || ''}
          onChange={(content) => updateNote(activeNote._id, 'content', content)}
          modules={modules}
          placeholder="Start writing…"
          className="min-h-[min(70vh,520px)]"
        />
      </div>

      <style>{`
        .custom-quill-wrapper .ql-toolbar.ql-snow {
          border: 1px solid rgb(226 232 240 / 0.9) !important;
          background: #f8fafc;
          border-radius: 12px;
          margin-bottom: 16px;
          padding: 10px 12px;
        }
        .custom-quill-wrapper .ql-container.ql-snow {
          border: none !important;
          font-size: 1.0625rem;
          font-family: ui-sans-serif, system-ui, sans-serif;
        }
        .custom-quill-wrapper .ql-editor {
          line-height: 1.75;
          color: #334155;
          min-height: 400px;
          padding: 0;
        }
        .custom-quill-wrapper .ql-editor.ql-blank::before {
          color: #cbd5e1;
          font-style: normal;
        }
      `}</style>
    </main>
  );
}
