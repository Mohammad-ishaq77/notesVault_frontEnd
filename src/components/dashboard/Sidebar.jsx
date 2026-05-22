import React, { useEffect, useState } from 'react';
import { useNotes } from '../../context/NotesContext';
import { Plus, Download, LogOut, FileText, Menu, X } from 'lucide-react';
import { AnimatePresence, motion as Motion } from 'framer-motion';

function SidebarContent({ user, onLogout, onNavigate }) {
  const { notes, activeNote, setActiveNote, addNote, downloadAll, loading } = useNotes();

  const selectNote = (note) => {
    setActiveNote(note);
    onNavigate?.();
  };

  const handleAdd = () => {
    addNote();
    onNavigate?.();
  };

  return (
    <>
      <div className="border-b border-slate-800/60 bg-[#0f172a]/40 p-6 md:p-8">
        <div className="mb-6 flex items-center gap-3 md:mb-8 md:gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-lg font-semibold text-white shadow-lg shadow-indigo-500/25 ring-1 ring-white/10">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Signed in</p>
            <p className="truncate font-medium text-slate-100">{user?.name}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-sm font-semibold text-white shadow-md shadow-indigo-950/40 transition-colors hover:bg-indigo-500 active:bg-indigo-600"
        >
          <Plus className="h-5 w-5" aria-hidden />
          New note
        </button>
      </div>

      <div className="scrollbar-thin flex-1 space-y-1 overflow-y-auto px-3 py-4 md:px-4 md:py-6">
        {loading && notes.length === 0 ? (
          <div className="space-y-2 px-1">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-14 animate-pulse rounded-xl bg-slate-800/80"
                style={{ animationDelay: `${i * 80}ms` }}
              />
            ))}
          </div>
        ) : notes.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-700/80 bg-slate-900/30 px-4 py-8 text-center">
            <FileText className="mx-auto mb-3 h-8 w-8 text-slate-600" aria-hidden />
            <p className="text-sm font-medium text-slate-400">No notes yet</p>
            <p className="mt-1 text-xs text-slate-600">Create your first note to get started.</p>
          </div>
        ) : (
          notes.map((note) => {
            const isActive = activeNote?._id === note._id;
            return (
              <button
                key={note._id}
                type="button"
                onClick={() => selectNote(note)}
                className={`flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left transition-colors ${
                  isActive
                    ? 'border-indigo-500/40 bg-indigo-500/10 text-slate-100'
                    : 'border-transparent text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
                }`}
              >
                <FileText
                  className={`h-[18px] w-[18px] shrink-0 ${isActive ? 'text-indigo-400' : 'text-slate-600'}`}
                  aria-hidden
                />
                <span className={`truncate text-sm ${!note.title ? 'italic text-slate-500' : 'font-medium'}`}>
                  {note.title || 'Untitled'}
                </span>
              </button>
            );
          })
        )}
      </div>

      <div className="space-y-2 border-t border-slate-800/60 p-4 md:p-6">
        <button
          type="button"
          onClick={downloadAll}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/50 py-3 text-xs font-semibold uppercase tracking-wide text-slate-300 transition-colors hover:border-slate-600 hover:bg-slate-800/80"
        >
          <Download className="h-4 w-4" aria-hidden />
          Export backup (.zip)
        </button>
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-semibold uppercase tracking-wide text-red-400 transition-colors hover:bg-red-500/10"
        >
          <LogOut className="h-4 w-4" aria-hidden />
          Sign out
        </button>
      </div>
    </>
  );
}

export default function Sidebar({ user, onLogout }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  return (
    <>
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-800 bg-[#020617] px-4 md:hidden">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-semibold text-white">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">NotesVault</p>
            <p className="max-w-[140px] truncate text-sm font-medium text-slate-200">{user?.name}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-900/50 text-slate-300 transition-colors hover:bg-slate-800"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      </header>

      <aside className="hidden h-full min-h-0 w-[min(100%,20rem)] shrink-0 flex-col border-r border-slate-800/80 bg-[#020617] text-slate-400 md:flex">
        <SidebarContent user={user} onLogout={onLogout} />
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <Motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
              aria-label="Close menu"
              onClick={() => setMobileOpen(false)}
            />
            <Motion.aside
              key="drawer"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              className="fixed inset-y-0 left-0 z-50 flex w-[min(100vw,20rem)] flex-col bg-[#020617] shadow-2xl md:hidden"
            >
              <div className="flex h-14 shrink-0 items-center justify-between border-b border-slate-800 px-4">
                <span className="text-sm font-semibold text-slate-200">Menu</span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
                <SidebarContent user={user} onLogout={onLogout} onNavigate={() => setMobileOpen(false)} />
              </div>
            </Motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
