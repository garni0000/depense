import React, { useState, useEffect, useRef } from 'react';
import { AppNote } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Trash2, Link2, X, FileText, Folder, LayoutTemplate, Image as ImageIcon, Check, Edit2, MousePointer2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { storage } from '../lib/storage';

const COLORS = [
  { name: 'blanc', class: 'bg-white border-gray-100', text: 'text-gray-900', line: '#e5e7eb' },
  { name: 'bleu', class: 'bg-blue-50 border-blue-100', text: 'text-blue-900', line: '#bfdbfe' },
  { name: 'vert', class: 'bg-green-50 border-green-100', text: 'text-green-900', line: '#bbf7d0' },
  { name: 'ambre', class: 'bg-amber-50 border-amber-100', text: 'text-amber-900', line: '#fde68a' },
  { name: 'rose', class: 'bg-rose-50 border-rose-100', text: 'text-rose-900', line: '#fecdd3' },
  { name: 'violet', class: 'bg-purple-50 border-purple-100', text: 'text-purple-900', line: '#ddd6fe' },
];

export default function VisualNotes() {
  const [notes, setNotes] = useState<AppNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [linkingFrom, setLinkingFrom] = useState<string | null>(null);
  const [editingTitleId, setEditingTitleId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState('');
  
  // Camera state for Pan & Zoom
  const [camera, setCamera] = useState({ x: 0, y: 0, zoom: 1 });
  const [isPanning, setIsPanning] = useState(false);
  const [dragOffsets, setDragOffsets] = useState<Record<string, { x: number, y: number }>>({});
  const canvasRef = useRef<HTMLDivElement>(null);
  
  // Load notes from localStorage on mount
  useEffect(() => {
    setNotes(storage.getNotes());
    setLoading(false);
  }, []);

  // Save notes to localStorage whenever they change
  useEffect(() => {
    if (!loading) {
      storage.setNotes(notes);
    }
  }, [notes, loading]);

  const handleCreateNote = (x?: number, y?: number) => {
    // Default to center of screen converted to canvas space if not provided
    const finalX = x ?? (window.innerWidth / 2 - camera.x) / camera.zoom - 110;
    const finalY = y ?? (window.innerHeight / 2 - camera.y) / camera.zoom - 60;

    const newNote: AppNote = {
      id: Math.random().toString(36).substring(2, 11),
      userId: 'local-user',
      title: 'Nouvelle Note',
      type: 'note',
      color: 'blanc',
      emoji: '📝',
      x: finalX,
      y: finalY,
      linkedNoteIds: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setNotes(prev => [...prev, newNote]);
  };

  const updateNote = (id: string, data: Partial<AppNote>) => {
    setNotes(prev => prev.map(note => 
      note.id === id ? { ...note, ...data, updatedAt: new Date().toISOString() } : note
    ));
  };

  const updatePosition = (id: string, x: number, y: number) => {
    updateNote(id, { x, y });
  };

  const handleLink = (targetId: string) => {
    if (!linkingFrom || linkingFrom === targetId) {
      setLinkingFrom(null);
      return;
    }
    
    const sourceNote = notes.find(n => n.id === linkingFrom);
    if (!sourceNote || sourceNote.linkedNoteIds?.includes(targetId)) {
       setLinkingFrom(null);
       return;
    }

    setNotes(prev => prev.map(note => 
      note.id === linkingFrom 
        ? { ...note, linkedNoteIds: [...(note.linkedNoteIds || []), targetId], updatedAt: new Date().toISOString() } 
        : note
    ));
    setLinkingFrom(null);
  };

  const handleDelete = (id: string) => {
    if (!confirm('Supprimer cette note ?')) return;
    setNotes(prev => prev.filter(note => note.id !== id));
  };

  const handleWheel = (e: React.WheelEvent) => {
    const zoomSpeed = 0.001;
    const newZoom = Math.min(Math.max(camera.zoom - e.deltaY * zoomSpeed, 0.2), 2);
    setCamera(prev => ({ ...prev, zoom: newZoom }));
  };

  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    // Pan with middle click, alt+click, or simple click on background
    if (e.button === 1 || e.altKey || e.target === canvasRef.current || (e.target as HTMLElement).getAttribute('data-canvas-bg')) {
      setIsPanning(true);
    }
  };

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    if (isPanning) {
      setCamera(prev => ({
        ...prev,
        x: prev.x + e.movementX,
        y: prev.y + e.movementY
      }));
    }
  };

  const handleCanvasMouseUp = () => setIsPanning(false);

  const getNoteById = (id: string) => notes.find(n => n.id === id);

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col gap-6 relative overflow-hidden">
      <div className="flex items-center justify-between z-10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-slate-200">
            <LayoutTemplate size={24} />
          </div>
          <div>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">Visuel Note</h2>
            <p className="text-slate-400 font-medium text-xs">
              <span className="hidden md:inline">Reliez vos idées • </span>
              Double-cliquez pour créer • Zoom: {Math.round(camera.zoom * 100)}%
            </p>
          </div>
        </div>
        <div className="flex gap-2">
           <button 
             onClick={() => setCamera({ x: 0, y: 0, zoom: 1 })}
             className="px-5 py-2.5 bg-white border border-slate-100 text-slate-500 rounded-2xl text-xs font-bold shadow-sm hover:bg-slate-50 transition-all flex items-center gap-2"
           >
             <MousePointer2 size={14} /> Recréer
           </button>
           {linkingFrom && (
             <button 
               onClick={() => setLinkingFrom(null)}
               className="flex items-center gap-2 px-5 py-2.5 bg-amber-500 text-white rounded-2xl text-xs font-bold animate-pulse shadow-lg shadow-amber-200"
             >
               <X size={14} /> Annuler
             </button>
           )}
           <button
            onClick={() => handleCreateNote()}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-2xl text-sm font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all active:scale-95"
          >
            <Plus size={18} /> Nouvelle Note
          </button>
        </div>
      </div>

      <div 
        ref={canvasRef}
        onWheel={handleWheel}
        onMouseDown={handleCanvasMouseDown}
        onMouseMove={handleCanvasMouseMove}
        onMouseUp={handleCanvasMouseUp}
        onMouseLeave={handleCanvasMouseUp}
        onDoubleClick={(e) => {
          if (e.target === canvasRef.current || (e.target as HTMLElement).classList.contains('absolute')) {
            const rect = canvasRef.current?.getBoundingClientRect();
            if (rect) {
              const x = (e.clientX - rect.left - camera.x) / camera.zoom - 110;
              const y = (e.clientY - rect.top - camera.y) / camera.zoom - 60;
              handleCreateNote(x, y);
            }
          }
        }}
        className={cn(
          "flex-1 bg-slate-50 rounded-[40px] border-2 border-slate-100 relative overflow-hidden group",
          isPanning ? "cursor-grabbing" : "cursor-default"
        )}
      >
        {/* Infinite Grid Background */}
        <div 
          data-canvas-bg="true"
          className="absolute inset-0 pointer-events-none opacity-20"
          style={{
            backgroundImage: `radial-gradient(#475569 1px, transparent 1px)`,
            backgroundSize: `${24 * camera.zoom}px ${24 * camera.zoom}px`,
            backgroundPosition: `${camera.x}px ${camera.y}px`
          }}
        />

        {/* Scalable Container */}
        <div 
          className="absolute inset-0 origin-top-left"
          style={{
            transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.zoom})`,
          }}
        >
          {/* SVG Layer for Connections */}
          <svg className="absolute inset-0 w-[10000px] h-[10000px] pointer-events-none -translate-x-[5000px] -translate-y-[5000px]">
            <g transform="translate(5000, 5000)">
              {notes.map(note => (
                (note.linkedNoteIds || []).map(targetId => {
                  const target = getNoteById(targetId);
                  if (!target) return null;
                  
                  const nx = (note.x || 0) + (dragOffsets[note.id]?.x || 0);
                  const ny = (note.y || 0) + (dragOffsets[note.id]?.y || 0);
                  const tx = (target.x || 0) + (dragOffsets[target.id]?.x || 0);
                  const ty = (target.y || 0) + (dragOffsets[target.id]?.y || 0);

                  const x1 = nx + 110;
                  const y1 = ny + (note.imageUrl ? 110 : 80);
                  const x2 = tx + 110;
                  const y2 = ty + (target.imageUrl ? 110 : 80);

                  // Create an organic curved path
                  const midX = (x1 + x2) / 2;
                  const path = `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`;

                  return (
                    <motion.path 
                      key={`${note.id}-${targetId}`}
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 1 }}
                      transition={{ duration: 0.5 }}
                      d={path}
                      fill="none"
                      stroke="#475569"
                      strokeWidth={2 / camera.zoom}
                      strokeOpacity={0.3}
                      strokeLinecap="round"
                    />
                  );
                })
              ))}
            </g>
          </svg>

          {/* Notes Cards */}
          {notes.map(note => (
            <motion.div
              key={note.id}
              drag
              dragMomentum={false}
              onDragStart={() => setLinkingFrom(null)}
              onDrag={(e, info) => {
                setDragOffsets(prev => ({
                  ...prev,
                  [note.id]: { x: info.offset.x / camera.zoom, y: info.offset.y / camera.zoom }
                }));
              }}
              onDragEnd={(_, info) => {
                const newX = (note.x || 0) + info.offset.x / camera.zoom;
                const newY = (note.y || 0) + info.offset.y / camera.zoom;
                setDragOffsets(prev => {
                  const next = { ...prev };
                  delete next[note.id];
                  return next;
                });
                updatePosition(note.id, newX, newY);
              }}
              initial={{ x: note.x || 100, y: note.y || 100 }}
              animate={{ x: note.x || 100, y: note.y || 100 }}
              className={cn(
                 "absolute w-[220px] rounded-[24px] border-2 shadow-xl cursor-grab active:cursor-grabbing group/card overflow-hidden transition-all duration-300",
                 COLORS.find(c => c.name === note.color)?.class || 'bg-white border-slate-100',
                 linkingFrom === note.id && "ring-4 ring-amber-400 scale-105 z-[1001]",
                 linkingFrom && linkingFrom !== note.id && "hover:ring-4 hover:ring-blue-400 z-[1002]"
              )}
              style={{
                 boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)'
              }}
              onClick={(e) => {
                if (linkingFrom && linkingFrom !== note.id) {
                  e.stopPropagation();
                  handleLink(note.id);
                }
              }}
            >
              {note.imageUrl && (
                <div className="w-full h-32 overflow-hidden border-b border-black/5 bg-slate-100 group-hover/card:brightness-95 transition-all">
                  <img src={note.imageUrl} alt={note.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
              )}
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-2xl drop-shadow-sm">{note.emoji || '📝'}</span>
                  <div className="flex gap-1.5 opacity-0 group-hover/card:opacity-100 transition-all">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        const url = prompt('URL de l\'image:', note.imageUrl || '');
                        if (url !== null) updateNote(note.id, { imageUrl: url });
                      }}
                      className="p-1.5 bg-white/50 backdrop-blur-sm border border-black/5 hover:bg-white rounded-xl text-slate-400 hover:text-purple-500 shadow-sm transition-all"
                      title="Image"
                    >
                      <ImageIcon size={14} />
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); setLinkingFrom(note.id); }}
                      className={cn(
                        "p-1.5 rounded-xl transition-all shadow-sm border border-black/5",
                        linkingFrom === note.id ? "bg-amber-400 text-white" : "bg-white/50 hover:bg-white text-slate-400 hover:text-blue-500"
                      )}
                      title="Relier"
                    >
                      <Link2 size={14} />
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleDelete(note.id); }}
                      className="p-1.5 bg-white/50 backdrop-blur-sm border border-black/5 hover:bg-white rounded-xl text-slate-400 hover:text-red-500 shadow-sm transition-all"
                      title="Supprimer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                
                {editingTitleId === note.id ? (
                  <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                    <input
                      autoFocus
                      className="w-full bg-white/80 backdrop-blur shadow-inner rounded-xl px-3 py-2 text-sm font-bold text-slate-900 outline-none"
                      value={newTitle}
                      onChange={e => setNewTitle(e.target.value)}
                      onBlur={() => {
                        updateNote(note.id, { title: newTitle });
                        setEditingTitleId(null);
                      }}
                      onKeyDown={e => {
                        if (e.key === 'Enter') {
                          updateNote(note.id, { title: newTitle });
                          setEditingTitleId(null);
                        }
                      }}
                    />
                  </div>
                ) : (
                  <div className="flex items-center justify-between group/title">
                    <h4 
                      className="font-bold text-base text-slate-900 truncate tracking-tight"
                      onDoubleClick={() => {
                        setEditingTitleId(note.id);
                        setNewTitle(note.title);
                      }}
                    >
                      {note.title}
                    </h4>
                    <Edit2 
                      size={12} 
                      className="opacity-0 group-hover/title:opacity-30 cursor-pointer" 
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingTitleId(note.id);
                        setNewTitle(note.title);
                      }}
                    />
                  </div>
                )}

                <div className="flex items-center justify-between mt-4 pt-4 border-t border-black/5">
                  <p className="text-[10px] font-bold uppercase tracking-widest opacity-20">
                    {note.type}
                  </p>
                  <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                    {COLORS.map(c => (
                      <button
                        key={c.name}
                        onClick={(e) => { e.stopPropagation(); updateNote(note.id, { color: c.name }); }}
                        className={cn(
                          "flex-shrink-0 w-3 h-3 rounded-full border border-black/10 transition-all hover:scale-125",
                          c.class,
                          note.color === c.name && "ring-2 ring-slate-900 ring-offset-2 scale-110"
                        )}
                        title={c.name}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>


        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/50 backdrop-blur-sm z-[2000]">
             <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin" />
          </div>
        )}
      </div>

      <div className="absolute bottom-10 right-10 flex flex-col gap-2 z-10">
        <button 
          onClick={() => setCamera(prev => ({ ...prev, zoom: Math.min(prev.zoom + 0.1, 2) }))}
          className="w-10 h-10 bg-white border border-gray-100 rounded-xl flex items-center justify-center shadow-lg hover:bg-gray-50 text-gray-600 font-bold"
        >
          +
        </button>
        <button 
          onClick={() => setCamera(prev => ({ ...prev, zoom: Math.max(prev.zoom - 0.1, 0.2) }))}
          className="w-10 h-10 bg-white border border-gray-100 rounded-xl flex items-center justify-center shadow-lg hover:bg-gray-50 text-gray-600 font-bold"
        >
          -
        </button>
      </div>

    </div>
  );
}
