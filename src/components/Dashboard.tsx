import { useState, useEffect } from 'react';
import { useFirebase } from './FirebaseProvider';
import { Expense, Project, AppNote } from '../types';
import { storage } from '../lib/storage';
import { motion } from 'motion/react';
import { Wallet, PieChart, TrendingUp, AlertTriangle, ArrowRight, FileText, Send, Plus } from 'lucide-react';
import { formatCurrency, cn } from '../lib/utils';
import { Link } from 'react-router-dom';
import { PieChart as RePieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

export default function Dashboard() {
  const { user, profile } = useFirebase();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [monthlyTotal, setMonthlyTotal] = useState(0);
  const [allExpenses, setAllExpenses] = useState<Expense[]>([]);
  const [quickNote, setQuickNote] = useState('');
  const [isSavingNote, setIsSavingNote] = useState(false);
  const [showNoteSuccess, setShowNoteSuccess] = useState(false);

  const [recentNotes, setRecentNotes] = useState<AppNote[]>([]);

  useEffect(() => {
    // Load local data
    const savedExpenses = storage.getExpenses();
    const savedProjects = storage.getProjects();
    const savedNotes = storage.getNotes();

    setAllExpenses(savedExpenses);
    setExpenses(savedExpenses.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5));
    setProjects(savedProjects);
    setRecentNotes(savedNotes.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()).slice(0, 3));

    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    const monthlyTotal = savedExpenses
      .filter(e => {
        const d = new Date(e.date);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      })
      .reduce((sum, e) => sum + e.amount, 0);
    
    setMonthlyTotal(monthlyTotal);
    setLoading(false);
  }, []);

  const handleSaveQuickNote = async () => {
    if (!quickNote.trim()) return;
    setIsSavingNote(true);
    try {
      const savedNotes = storage.getNotes();
      const newNote: AppNote = {
        id: Math.random().toString(36).substring(2, 11),
        userId: 'local-user',
        title: 'Note Rapide',
        content: quickNote,
        type: 'note',
        color: 'bleu',
        emoji: '💡',
        x: 100,
        y: 100,
        linkedNoteIds: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      const updatedNotes = [newNote, ...savedNotes];
      storage.setNotes(updatedNotes);
      setRecentNotes(updatedNotes.slice(0, 3));
      
      setQuickNote('');
      setShowNoteSuccess(true);
      setTimeout(() => setShowNoteSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSavingNote(false);
    }
  };

  const budget = profile?.monthlyBudget || 0;
  const remaining = Math.max(budget - monthlyTotal, 0);
  const budgetUsage = budget > 0 ? (monthlyTotal / budget) * 100 : 0;

  // Chart data
  const categoryData = allExpenses.reduce((acc: any[], exp) => {
    const existing = acc.find(a => a.name === exp.category);
    if (existing) {
      existing.value += exp.amount;
    } else {
      acc.push({ name: exp.category, value: exp.amount });
    }
    return acc;
  }, []);

  const COLORS = ['#3b82f6', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#6b7280'];

  return (
    <div className="space-y-8 md:space-y-12 pb-4">
      <header className="px-2 md:px-0 flex justify-between items-end">
        <div>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900">Bonjour, {user?.displayName?.split(' ')[0]}</h2>
          <p className="text-slate-400 font-medium mt-1 text-sm md:text-base">Voici l'état de vos finances.</p>
        </div>
        <div className="hidden md:block">
           <div className="bg-white/50 backdrop-blur px-4 py-2 rounded-2xl border border-white/50 text-xs font-bold text-slate-400 uppercase tracking-widest">
             Septembre 2024
           </div>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div 
          whileHover={{ y: -4, scale: 1.01 }}
          className="ios-card p-8 flex flex-col justify-between min-h-[160px]"
        >
          <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-4">
            <Wallet size={20} />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-1">Budget</p>
            <p className="font-bold text-3xl text-slate-900">{formatCurrency(budget, profile?.currency || 'EUR')}</p>
          </div>
        </motion.div>

        <motion.div 
          whileHover={{ y: -4, scale: 1.01 }}
          className="ios-card p-8 flex flex-col justify-between min-h-[160px]"
        >
          <div className={cn(
            "w-10 h-10 rounded-xl flex items-center justify-center mb-4",
            budgetUsage > 90 ? "bg-red-50 text-red-600" : "bg-orange-50 text-orange-600"
          )}>
            <PieChart size={20} />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-1">Dépenses</p>
            <div className="flex items-end gap-2">
              <p className="font-bold text-3xl text-slate-900">{formatCurrency(monthlyTotal, profile?.currency || 'EUR')}</p>
              <span className={cn("text-xs font-bold mb-1.5", budgetUsage > 90 ? "text-red-500" : "text-orange-500")}>
                {budgetUsage.toFixed(0)}%
              </span>
            </div>
          </div>
        </motion.div>

        <motion.div 
          whileHover={{ y: -4, scale: 1.01 }}
          className="bg-slate-900 p-8 rounded-[40px] flex flex-col justify-between min-h-[160px] shadow-2xl shadow-slate-200"
        >
          <div className="w-10 h-10 bg-white/10 text-blue-400 rounded-xl flex items-center justify-center mb-4">
            <TrendingUp size={20} />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-1">Disponible</p>
            <p className="font-bold text-3xl text-white">{formatCurrency(remaining, profile?.currency || 'EUR')}</p>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Category Breakdown */}
        <div className="ios-card p-8 md:p-10 lg:col-span-1">
          <h3 className="text-xl font-bold text-slate-900 mb-8">Répartition</h3>
          <div className="h-[200px] w-full">
            {categoryData.length > 0 ? (
               <ResponsiveContainer width="100%" height="100%">
               <RePieChart>
                 <Pie
                   data={categoryData}
                   cx="50%"
                   cy="50%"
                   innerRadius={60}
                   outerRadius={90}
                   paddingAngle={8}
                   dataKey="value"
                   stroke="none"
                   cornerRadius={8}
                 >
                   {categoryData.map((entry, index) => (
                     <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                   ))}
                 </Pie>
                 <Tooltip 
                  contentStyle={{ 
                    borderRadius: '24px', 
                    border: 'none', 
                    boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
                    padding: '16px 24px',
                    fontFamily: 'inherit'
                  }} 
                 />
               </RePieChart>
             </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center flex-col text-slate-300">
                <PieChart size={40} className="mb-4 opacity-20" />
                <p className="text-sm italic">Aucune donnée.</p>
              </div>
            )}
          </div>
          <div className="space-y-3 mt-8 max-h-[150px] overflow-y-auto pr-2 custom-scrollbar">
            {categoryData.map((data, index) => (
              <div key={data.name} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50">
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                  <span className="text-xs text-slate-600 font-semibold truncate">{data.name}</span>
                </div>
                <span className="text-xs text-slate-900 font-bold">{formatCurrency(data.value, profile?.currency || 'EUR')}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="ios-card p-8 md:p-10 flex flex-col lg:col-span-1">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-slate-900">Activité</h3>
            <Link to="/expenses" className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:text-blue-600 transition-colors">
              <ArrowRight size={16} />
            </Link>
          </div>
          
          <div className="space-y-4 flex-1">
            {expenses.map((exp) => (
              <div key={exp.id} className="flex items-center justify-between p-4 rounded-3xl hover:bg-slate-50 transition-all border border-transparent hover:border-slate-100">
                <div className="flex items-center gap-4 min-w-0 pr-4">
                  <div className="w-10 h-10 rounded-2xl bg-white shadow-sm flex items-center justify-center text-slate-400 shrink-0">
                    <PieChart size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{exp.description || exp.category}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{exp.date}</p>
                  </div>
                </div>
                <p className="text-sm font-black text-slate-900 whitespace-nowrap">{formatCurrency(exp.amount, profile?.currency || 'EUR')}</p>
              </div>
            ))}
          </div>

          {budgetUsage > 80 && (
            <div className="mt-8 bg-red-600 p-5 rounded-[24px] flex items-center justify-between text-white shadow-xl shadow-red-100">
              <div className="flex items-center gap-3">
                <AlertTriangle size={20} className="shrink-0" />
                <p className="text-xs font-bold leading-tight">Alerte budget !</p>
              </div>
              <p className="text-[10px] font-black bg-white/20 px-2 py-1 rounded-lg uppercase">80%+</p>
            </div>
          )}
        </div>

        {/* Bloc Note Scratchpad */}
        <div className="ios-card p-8 md:p-10 flex flex-col lg:col-span-1">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-slate-900">Bloc Note</h3>
            <div className={cn(
              "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all",
              showNoteSuccess ? "bg-green-100 text-green-600" : "bg-slate-100 text-slate-400"
            )}>
              {showNoteSuccess ? 'Enregistré !' : 'Brouillon'}
            </div>
          </div>
          
          <div className="flex-1 flex flex-col group">
            <textarea
              value={quickNote}
              onChange={(e) => setQuickNote(e.target.value)}
              placeholder="J'ai une idée..."
              className="flex-1 w-full bg-slate-50/50 rounded-3xl p-6 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-100 transition-all resize-none placeholder:text-slate-300"
            />
            
            <button
              onClick={handleSaveQuickNote}
              disabled={isSavingNote || !quickNote.trim()}
              className="mt-4 w-full py-4 bg-slate-900 text-white rounded-2xl font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-slate-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed group-hover:shadow-lg group-hover:shadow-slate-200"
            >
              {isSavingNote ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Enregistrer
                  <Send size={14} />
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Visual Notes Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <h3 className="text-2xl font-bold text-slate-900">Notes & Idées</h3>
          <Link to="/notes" className="flex items-center gap-2 text-xs font-bold text-blue-600 uppercase tracking-widest hover:gap-3 transition-all">
            Voir tout <ArrowRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {recentNotes.length === 0 ? (
            <div className="sm:col-span-2 lg:col-span-4 bg-slate-50 border-2 border-dashed border-slate-100 rounded-[32px] p-12 text-center">
              <p className="text-slate-400 font-medium italic">Commencez par créer une note visuelle.</p>
            </div>
          ) : (
            recentNotes.map((note) => (
              <motion.div
                key={note.id}
                whileHover={{ y: -4, scale: 1.02 }}
                className={cn(
                  "p-6 rounded-[32px] border-2 shadow-sm transition-all flex flex-col justify-between min-h-[160px]",
                  note.color === 'bleu' ? 'bg-blue-50 border-blue-100' :
                  note.color === 'vert' ? 'bg-green-50 border-green-100' :
                  note.color === 'ambre' ? 'bg-amber-50 border-amber-100' :
                  note.color === 'rose' ? 'bg-rose-50 border-rose-100' :
                  note.color === 'violet' ? 'bg-purple-50 border-purple-100' :
                  'bg-white border-slate-100'
                )}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xl">{note.emoji || '📝'}</span>
                    <span className="text-[8px] font-black uppercase tracking-widest bg-white/50 px-2 py-1 rounded-lg">
                      {note.type}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900 line-clamp-1">{note.title}</h4>
                  {note.content && (
                    <p className="text-[10px] text-slate-500 line-clamp-2 mt-2 font-medium leading-relaxed">
                      {note.content}
                    </p>
                  )}
                </div>
              </motion.div>
            ))
          )}
          <Link 
            to="/notes"
            className="hidden lg:flex ios-card border-2 border-dashed border-slate-200 bg-transparent p-6 items-center justify-center flex-col gap-3 text-slate-300 hover:text-blue-500 hover:border-blue-200 hover:bg-blue-50/10 transition-all rounded-[32px]"
          >
            <div className="p-3 bg-white rounded-2xl shadow-sm">
              <Plus size={20} />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest">Nouvelle Note</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
