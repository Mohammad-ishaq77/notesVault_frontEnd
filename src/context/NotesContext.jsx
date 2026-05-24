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

  // Convert HTML to readable text while preserving structure and line breaks
  const htmlToText = (html) => {
    if (!html) return '';
    const div = document.createElement('div');
    div.innerHTML = html;
    
    // Replace block elements with newlines
    div.querySelectorAll('p, div, h1, h2, h3, h4, h5, h6, li').forEach((el) => {
      el.appendChild(document.createTextNode('\n'));
    });
    
    // Get text content and clean up excess whitespace
    let text = div.textContent || div.innerText || '';
    // Replace multiple consecutive newlines with just two (paragraph breaks)
    text = text.replace(/\n\n+/g, '\n\n').trim();
    return text;
  };

  // Download single note as text file (plain text with structure preserved)
  const downloadSingleAsText = (note) => {
    const text = htmlToText(note.content);
    const fileName = (note.title || 'Untitled').replace(/\s+/g, '_');
    // Use UTF-8 BOM for better mobile compatibility
    const content = `\ufeff${note.title ? `${note.title}\n${'='.repeat(note.title.length)}\n\n` : ''}${text}`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    saveAs(blob, `${fileName}.txt`);
    toast.success('Note downloaded as text');
  };

  // Download single note as HTML file (preserves colors, formatting, and styling)
  const downloadSingleAsHTML = (note) => {
    const fileName = (note.title || 'Untitled').replace(/\s+/g, '_');
    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${note.title || 'Untitled'}</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 900px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f9f9f9;
        }
        h1 {
            color: #1a1a1a;
            border-bottom: 3px solid #6366f1;
            padding-bottom: 10px;
        }
        .editor-content {
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .metadata {
            color: #999;
            font-size: 0.9em;
            margin-top: 20px;
            padding-top: 10px;
            border-top: 1px solid #ddd;
        }
    </style>
</head>
<body>
    <h1>${note.title || 'Untitled'}</h1>
    <div class="editor-content">
        ${note.content || '<p>No content</p>'}
    </div>
    <div class="metadata">
        <p>Created: ${new Date(note.createdAt).toLocaleString()}</p>
        <p>Last updated: ${new Date(note.updatedAt).toLocaleString()}</p>
    </div>
</body>
</html>`;
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    saveAs(blob, `${fileName}.html`);
    toast.success('Note downloaded as HTML (colors preserved)');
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
    // Default to HTML download to preserve colors and formatting
    downloadSingleAsHTML(note);
  };

  const downloadAll = async () => {
    if (notes.length === 0) return toast.error('Vault is empty');
    const zip = new JSZip();
    notes.forEach((n) => {
      const fileName = (n.title || 'Untitled').replace(/\s+/g, '_');
      const text = htmlToText(n.content);
      const textContent = `\ufeff${n.title ? `${n.title}\n${'='.repeat(n.title.length)}\n\n` : ''}${text}`;
      zip.file(`${fileName}.txt`, textContent);
      
      // Also add HTML version for color preservation
      const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>${n.title || 'Untitled'}</title>
    <style>
        body { font-family: Arial, sans-serif; max-width: 900px; margin: 20px auto; padding: 20px; }
        h1 { color: #1a1a1a; border-bottom: 2px solid #6366f1; }
        .content { background: white; padding: 15px; }
    </style>
</head>
<body>
    <h1>${n.title || 'Untitled'}</h1>
    <div class="content">${n.content || '<p>No content</p>'}</div>
</body>
</html>`;
      zip.file(`${fileName}.html`, htmlContent);
    });
    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, 'NotesVault_Backup.zip');
    toast.success('All notes exported (text + HTML)');
  };

  return (
    <NotesContext.Provider value={{ 
      notes, activeNote, setActiveNote, addNote, updateNote, deleteNote, 
      downloadSingle, downloadSingleAsText, downloadSingleAsHTML, downloadAll, fetchNotes, loading 
    }}>
      {children}
    </NotesContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components -- hook paired with provider
export const useNotes = () => useContext(NotesContext);
