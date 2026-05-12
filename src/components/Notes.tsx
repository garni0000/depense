import React, { useState, useEffect } from 'react';
import { AppNote } from '../types';
import { storage } from '../lib/storage';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Trash2, FileText, Folder, LayoutTemplate, ChevronRight, ArrowLeft, Palette, Smile } from 'lucide-react';
import { cn } from '../lib/utils';

const COLORS = [
  { name: 'blanc', class: 'bg-white border-gray-100', text: 'text-gray-900' },
  { name: 'bleu', class: 'bg-blue-50 border-blue-100', text: 'text-blue-900' },
  { name: 'vert', class: 'bg-green-50 border-green-100', text: 'text-green-900' },
  { name: 'ambre', class: 'bg-amber-50 border-amber-100', text: 'text-amber-900' },
  { name: 'rose', class: 'bg-rose-50 border-rose-100', text: 'text-rose-900' },
  { name: 'violet', class: 'bg-purple-50 border-purple-100', text: 'text-purple-900' },
];

const EMOJIS = ['📝', '📁', '💡', '📅', '🎯', '🚀', '⭐', '🔥', '🎨', '💼'];

export default function Notes() {
  const [notes, setNotes] = useState<AppNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [editingNote, setEditingNote] = useState<AppNote | null>(null);
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  
  // Form states
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [type, setType] = useState<'note' | 'folder' | 'schema'>('note');
  const [selectedColor, setSelectedColor] = useState(COLORS[0].name);
  const [selectedEmoji, setSelectedEmoji] = useState(EMOJIS[0]);

  useEffect(() => {
    if (editingNote) {
      setTitle(editingNote.title);
      setContent(editingNote.content || '');
      setType(editingNote.type);
      setSelectedColor(editingNote.color || COLORS[0].name);
      setSelectedEmoji(editingNote.emoji || EMOJIS[0]);
      setIsAdding(true);
    } else {
      resetForm();
    }
  }, [editingNote]);

  const resetForm = () => {
    setTitle('');
    setContent('');
    setType('note');
    setSelectedColor(COLORS[0].name);
    setSelectedEmoji(EMOJIS[0]);
  };

  useEffect(() => {
    setNotes(storage.getNotes());
    setLoading(false);
  }, []);

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();

    const noteData: Partial<AppNote> = {
      title,
      content: type === 'folder' ? '' : content,
      type,
      color: selectedColor,
      emoji: selectedEmoji,
      updatedAt: new Date().toISOString(),
    };

    let updatedNotes: AppNote[];
    if (editingNote) {
      updatedNotes = notes.map(n => n.id === editingNote.id ? { ...n, ...noteData } : n);
    } else {
      const newNote: AppNote = {
        id: Math.random().toString(36).substring(2, 11),
        userId: 'local-user',
        parentId: currentFolderId || '',
        createdAt: new Date().toISOString(),
        x: 100,
        y: 100,
        linkedNoteIds: [],
        ...(noteData as AppNote)
      };
      updatedNotes = [newNote, ...notes];
    }
    
    setNotes(updatedNotes);
    storage.setNotes(updatedNotes);
    setEditingNote(null);
    setIsAdding(false);
    resetForm();
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const updated = notes.filter(n => n.id !== id);
    setNotes(updated);
    storage.setNotes(updated);
  };

  const currentFolder = currentFolderId ? notes.find(n => n.id === currentFolderId) : null;
  const filteredNotes = notes.filter(n => n.parentId === (currentFolderId || ''));

  const getTypeIcon = (note: AppNote) => {
    if (note.emoji) return <span className="text-xl">{note.emoji}</span>;
    switch (note.type) {
      case 'folder': return <Folder className="text-amber-400" size={20} />;
      case 'schema': return <LayoutTemplate className="text-purple-500" size={20} />;
      default: return <FileText className="text-blue-500" size={20} />;
    }
  };

  return (
    <div className="space-y-6 md:space-y-8 pb-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            {currentFolderId && (
              <button 
                onClick={() => setCurrentFolderId(currentFolder?.parentId || null)}
                className="p-1 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors"
              >
                <ArrowLeft size={18} />
              </button>
            )}
            <h2 className="text-2xl md:text-3xl font-light tracking-tight text-gray-900">
              {currentFolder ? currentFolder.title : 'Notes Visuelles'}
            </h2>
          </div>
          <p className="text-gray-400 font-light text-xs md:sm italic">Organisez vos idées avec des couleurs et des cartes.</p>
        </div>
        <button
          onClick={() => {
            if (isAdding) {
              setIsAdding(false);
              setEditingNote(null);
            } else {
              setIsAdding(true);
            }
          }}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-2xl text-sm font-bold hover:bg-gray-800 transition-all active:scale-[0.98] shadow-lg shadow-gray-200"
        >
          <Plus size={18} />
          {isAdding ? 'Fermer' : 'Créer'}
        </button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <form onSubmit={handleSaveNote} className="bg-white p-6 md:p-8 rounded-[40px] shadow-sm space-y-8 border border-gray-50">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                  {/* Title & Type */}
                  <div className="flex gap-4">
                    <div className="flex-1">
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Titre</label>
                      <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                        maxLength={100}
                        className="w-full bg-gray-50 rounded-2xl p-4 outline-none focus:ring-2 focus:ring-blue-100 transition-all font-semibold text-gray-700"
                        placeholder="Ma super idée..."
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Emoji</label>
                      <select 
                        value={selectedEmoji}
                        onChange={(e) => setSelectedEmoji(e.target.value)}
                        className="h-[56px] bg-gray-50 rounded-2xl px-4 outline-none focus:ring-2 focus:ring-blue-100 transition-all text-xl appearance-none cursor-pointer"
                      >
                        {EMOJIS.map(e => <option key={e} value={e}>{e}</option>)}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Type d'élément</label>
                    <div className="flex flex-wrap gap-2">
                      {(['note', 'folder', 'schema'] as const).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setType(t)}
                          className={cn(
                            "flex-1 py-3 px-4 rounded-2xl text-xs font-bold border-2 transition-all capitalize whitespace-nowrap",
                            type === t 
                              ? "bg-gray-900 border-gray-900 text-white" 
                              : "bg-white border-gray-100 text-gray-400 hover:border-gray-200"
                          )}
                        >
                          {t === 'folder' ? 'Dossier' : t === 'schema' ? 'Schéma' : 'Note'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Color Picker */}
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                      <Palette size={14} /> Style Visuel
                    </label>
                    <div className="flex flex-wrap gap-3">
                      {COLORS.map((c) => (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => setSelectedColor(c.name)}
                          className={cn(
                            "w-10 h-10 rounded-full border-2 transition-all transform hover:scale-110",
                            c.class,
                            selectedColor === c.name ? "ring-2 ring-gray-900 ring-offset-2 scale-110" : "border-gray-100"
                          )}
                          title={c.name}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                
                {type !== 'folder' && (
                  <div className="flex flex-col">
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Contenu</label>
                    <textarea
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      className="flex-1 w-full bg-gray-50 rounded-3xl p-6 outline-none focus:ring-2 focus:ring-blue-100 transition-all resize-none text-sm font-medium text-gray-600 min-h-[180px]"
                      placeholder="Décrivez votre idée, projet ou schéma..."
                    />
                  </div>
                )}
              </div>
              
              <div className="flex justify-end gap-3 pt-4">
                {editingNote && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingNote(null);
                      setIsAdding(false);
                    }}
                    className="w-full sm:w-auto px-10 py-4 bg-gray-100 text-gray-600 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-gray-200 transition-all"
                  >
                    Annuler
                  </button>
                )}
                <button
                  type="submit"
                  className="w-full sm:w-auto px-12 py-4 bg-gray-900 text-white rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-gray-800 transition-all shadow-xl shadow-gray-200"
                >
                  {editingNote ? 'Mettre à jour' : 'Ajouter'}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div 
        layout
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8"
      >
        {filteredNotes.length === 0 && !loading ? (
          <div className="sm:col-span-2 lg:col-span-3 bg-white p-16 md:p-24 rounded-[48px] text-center border-2 border-dashed border-gray-100">
            <div className="w-20 h-20 bg-gray-50 rounded-[32px] flex items-center justify-center mx-auto mb-6 text-gray-200">
              <Smile size={40} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Aucune note ici</h3>
            <p className="text-gray-400 font-medium italic">Commencez par créer votre première carte visuelle.</p>
          </div>
        ) : (
          filteredNotes.map((note) => {
            const colorOption = COLORS.find(c => c.name === (note.color || 'blanc')) || COLORS[0];
            return (
              <motion.div
                key={note.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => {
                  if (note.type === 'folder') {
                    setCurrentFolderId(note.id);
                  } else {
                    setEditingNote(note);
                  }
                }}
                className={cn(
                  "p-8 rounded-[40px] border-2 shadow-sm relative group cursor-pointer transition-all hover:shadow-xl hover:-translate-y-1",
                  colorOption.class,
                  editingNote?.id === note.id ? "ring-4 ring-blue-400/50 scale-105 z-10" : "border-transparent"
                )}
              >
                <div className="flex items-start justify-between mb-6">
                  <div className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center shadow-inner bg-white/50 backdrop-blur-sm",
                    colorOption.text
                  )}>
                    {getTypeIcon(note)}
                  </div>
                  <button
                    onClick={(e) => handleDelete(e, note.id)}
                    className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-all p-2 bg-white/50 backdrop-blur-sm rounded-xl"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="space-y-3">
                  <h3 className={cn("text-lg font-bold tracking-tight line-clamp-2", colorOption.text)}>
                    {note.title}
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className={cn(
                      "text-[9px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full bg-white/50 border border-black/5",
                      colorOption.text
                    )}>
                      {note.type === 'folder' ? 'Dossier' : note.type === 'schema' ? 'Schéma' : 'Note'}
                    </span>
                  </div>
                  {note.content && (
                    <p className={cn("text-xs font-medium line-clamp-3 leading-relaxed pt-2 border-t border-black/5", colorOption.text, "opacity-70")}>
                      {note.content}
                    </p>
                  )}
                </div>

                {note.type === 'folder' && (
                  <div className={cn("absolute bottom-8 right-8 transition-all transform translate-x-2 group-hover:translate-x-0", colorOption.text)}>
                    <ChevronRight size={24} />
                  </div>
                )}
              </motion.div>
            );
          })
        )}
      </motion.div>
    </div>
  );
}
