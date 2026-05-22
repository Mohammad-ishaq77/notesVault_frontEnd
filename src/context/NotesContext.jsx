import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

const NotesContext = createContext();
let saveTimeout; 

export const NotesProvider = ({ children }) => {
  const [notes, setNotes] = useState([]);
  const [activeNote, setActiveNote] = useState(null);
  const [loading, setLoading] = useState(false);

  const apiBase =
    import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || 'https://notesvault-backend-vep1.onrender.com';
  const API_URL = `${apiBase}/api/notes`;

  const getConfig = () => ({
    headers: { 'x-auth-token': localStorage.getItem('token') }
  });

  const cleanHTML = (html) => {
    const div = document.createElement("div");
    div.innerHTML = html;
    return div.textContent || div.innerText || "";
  };

  const fetchNotes = async () => {
    if (!localStorage.getItem('token')) return;
    try {
      setLoading(true);
      const res = await axios.get(API_URL, getConfig());
      setNotes(res.data);
    } catch (err) {
      console.error("Fetch error", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addNote = async () => {
    try {
      const res = await axios.post(API_URL, {}, getConfig());
      const newNote = { ...res.data, title: '' };
      setNotes(prev => [newNote, ...prev]);
      setActiveNote(newNote);
      toast.success('New vault entry created');
    } catch {
      toast.error('Failed to connect to server');
    }
  };

  const updateNote = (id, field, value) => {
    if (!activeNote) return;

    const updatedNote = { ...activeNote, [field]: value, updatedAt: new Date() };
    setActiveNote(updatedNote);
    setNotes(prev => prev.map(n => n._id === id ? updatedNote : n));
    clearTimeout(saveTimeout);
    toast.dismiss();
    const savingToast = toast.loading('Saving...');
    saveTimeout = setTimeout(async () => {
      try {
        await axios.put(`${API_URL}/${id}`, { 
          title: updatedNote.title, 
          content: updatedNote.content 
        }, getConfig());
        toast.success('Saved', { id: savingToast });
      } catch (err) {
        toast.error(err.response?.data?.msg || 'Save failed', { id: savingToast });
        if (err.response?.status === 429) toast.error("Slow down! Saving too fast.");
      }
    }, 1000);
  };

  const deleteNote = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`, getConfig());
      setNotes(prev => prev.filter(n => n._id !== id));
      if (activeNote?._id === id) setActiveNote(null);
      toast.success('Note purged');
    } catch {
      toast.error('Delete failed');
    }
  };

  const downloadSingle = (note) => {
    const text = cleanHTML(note.content);
    const fileName = (note.title || "Untitled").replace(/\s+/g, '_');
    const blob = new Blob([`TITLE: ${note.title}\n\n${text}`], { type: 'text/plain' });
    saveAs(blob, `${fileName}.txt`);
    toast.success('Cleaning & Downloading...');
  };

  const downloadAll = async () => {
    if (notes.length === 0) return toast.error("Vault is empty");
    const zip = new JSZip();
    notes.forEach(n => {
      const text = cleanHTML(n.content);
      const fileName = (n.title || "Untitled").replace(/\s+/g, '_');
      zip.file(`${fileName}.txt`, `TITLE: ${n.title}\n\n${text}`);
    });
    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, "My_Vault_Backup.zip");
    toast.success('All notes exported');
  };

  return (
    <NotesContext.Provider value={{ 
      notes, activeNote, setActiveNote, addNote, updateNote, deleteNote, 
      downloadSingle, downloadAll, fetchNotes, loading 
    }}>
      {children}
    </NotesContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components -- hook paired with provider
export const useNotes = () => useContext(NotesContext);
