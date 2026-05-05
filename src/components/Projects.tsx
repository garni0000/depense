import React, { useState, useEffect } from 'react';
import { useFirebase } from './FirebaseProvider';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, onSnapshot, addDoc, serverTimestamp, deleteDoc, doc, updateDoc, increment } from 'firebase/firestore';
import { Project } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Trash2, Target, TrendingUp, Wallet, CheckCircle2 } from 'lucide-react';
import { formatCurrency, cn } from '../lib/utils';

export default function Projects() {
  const { user, profile } = useFirebase();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [deadline, setDeadline] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [addAmount, setAddAmount] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (!user) return;

    const path = `users/${user.uid}/projects`;
    const q = query(collection(db, path));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project));
      setProjects(docs);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      const path = `users/${user.uid}/projects`;
      await addDoc(collection(db, path), {
        userId: user.uid,
        name,
        targetAmount: Number(target),
        currentAmount: 0,
        deadline,
        createdAt: serverTimestamp(),
      });
      setName('');
      setTarget('');
      setDeadline('');
      setIsAdding(false);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}/projects`);
    }
  };

  const handleAddSavings = async (projectId: string) => {
    if (!user || !addAmount[projectId]) return;
    try {
      const docRef = doc(db, `users/${user.uid}/projects`, projectId);
      await updateDoc(docRef, {
        currentAmount: increment(Number(addAmount[projectId]))
      });
      setAddAmount({ ...addAmount, [projectId]: '' });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}/projects/${projectId}`);
    }
  };

  const handleDelete = async (id: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, `users/${user.uid}/projects`, id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/projects/${id}`);
    }
  };

  return (
    <div className="space-y-6 md:space-y-8 pb-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-light tracking-tight text-gray-900">Projets & Épargne</h2>
          <p className="text-gray-400 font-light mt-1 text-xs md:sm italic">Vos objectifs à long terme.</p>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center justify-center gap-2 px-5 py-3 bg-gray-900 text-white rounded-2xl text-sm font-medium hover:bg-gray-800 transition-all active:scale-[0.98]"
        >
          <Plus size={18} />
          {isAdding ? 'Fermer' : 'Nouveau projet'}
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
            <form onSubmit={handleCreateProject} className="bg-white p-6 md:p-8 rounded-[32px] shadow-sm grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-[0.2em] mb-2">Nom du projet</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    maxLength={100}
                    className="w-full bg-gray-50 rounded-2xl p-4 outline-none focus:ring-2 focus:ring-blue-100 transition-all"
                    placeholder="Ex: Voyage au Japon"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-[0.2em] mb-2">Objectif final</label>
                  <div className="relative">
                    <input
                      type="number"
                      value={target}
                      onChange={(e) => setTarget(e.target.value)}
                      required
                      min="1"
                      className="w-full bg-gray-50 rounded-2xl p-4 outline-none focus:ring-2 focus:ring-blue-100 transition-all"
                      placeholder="0.00"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">{profile?.currency || 'EUR'}</span>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-[0.2em] mb-2">Date limite souhaitée</label>
                  <input
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    required
                    className="w-full bg-gray-50 rounded-2xl p-4 outline-none focus:ring-2 focus:ring-blue-100 transition-all"
                  />
                </div>
              </div>
              <div className="md:col-span-2 flex justify-end gap-3 mt-4">
                <button
                  type="submit"
                  className="w-full sm:w-auto px-8 py-3 bg-blue-600 text-white rounded-2xl font-medium hover:bg-blue-700 transition-all"
                >
                  Lancer le projet
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
        {projects.length === 0 && !loading ? (
          <div className="lg:col-span-2 bg-white p-12 md:p-16 rounded-[32px] md:rounded-[40px] text-center border-2 border-dashed border-gray-100">
            <Target className="mx-auto text-gray-200 mb-4" size={48} />
            <p className="text-gray-400 font-light">Aucun projet en cours. Donnez-vous des objectifs !</p>
          </div>
        ) : (
          projects.map((project) => {
            const progress = Math.min((project.currentAmount / project.targetAmount) * 100, 100);
            return (
              <motion.div
                key={project.id}
                layout
                className="bg-white p-6 md:p-8 rounded-[32px] md:rounded-[40px] shadow-sm relative group overflow-hidden"
              >
                <div className="flex justify-between items-start mb-6">
                  <div className="min-w-0 pr-4">
                    <h3 className="text-lg md:text-xl font-medium text-gray-900 mb-1 truncate">{project.name}</h3>
                    <p className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold flex items-center gap-1">
                      <TrendingUp size={12} /> Échéance: {project.deadline}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDelete(project.id)}
                    className="text-gray-300 hover:text-red-500 transition-colors shrink-0"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                <div className="mb-6 md:mb-8">
                  <div className="flex justify-between text-xs md:text-sm mb-3">
                    <span className="font-light text-gray-500 italic">Progression</span>
                    <span className="font-semibold text-blue-600">{progress.toFixed(0)}%</span>
                  </div>
                  <div className="h-3 md:h-4 bg-gray-50 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      className={cn(
                        "h-full transition-all duration-1000",
                        progress >= 100 ? "bg-green-500" : "bg-blue-500"
                      )}
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6 md:mb-8">
                  <div className="text-center bg-gray-50 p-4 rounded-2xl md:rounded-3xl flex-1 w-full sm:w-auto">
                    <p className="text-[9px] md:text-[10px] text-gray-400 uppercase font-bold mb-1">Actuel</p>
                    <p className="font-medium text-gray-900 text-sm md:text-base">{formatCurrency(project.currentAmount, profile?.currency || 'EUR')}</p>
                  </div>
                  <div className="hidden sm:block w-4 h-px bg-gray-100 mx-1" />
                  <div className="text-center bg-gray-900 p-4 rounded-2xl md:rounded-3xl flex-1 w-full sm:w-auto">
                    <p className="text-[9px] md:text-[10px] text-gray-400 uppercase font-bold mb-1">Cible</p>
                    <p className="font-medium text-white text-sm md:text-base">{formatCurrency(project.targetAmount, profile?.currency || 'EUR')}</p>
                  </div>
                </div>

                {progress < 100 && (
                  <div className="pt-6 border-t border-gray-50 flex items-center gap-3">
                    <div className="relative flex-1">
                      <input
                        type="number"
                        value={addAmount[project.id] || ''}
                        onChange={(e) => setAddAmount({ ...addAmount, [project.id]: e.target.value })}
                        placeholder="Épargner"
                        className="w-full bg-gray-50 rounded-2xl py-3 px-4 outline-none focus:ring-2 focus:ring-blue-100 transition-all text-xs"
                      />
                    </div>
                    <button
                      onClick={() => handleAddSavings(project.id)}
                      className="bg-gray-100 p-3 rounded-2xl text-gray-900 hover:bg-gray-200 transition-colors"
                    >
                      <Wallet size={18} />
                    </button>
                  </div>
                )}

                {progress >= 100 && (
                  <div className="absolute inset-0 bg-green-50/95 backdrop-blur-[2px] flex flex-col items-center justify-center p-6 md:p-8 text-center animate-in fade-in duration-500">
                    <CheckCircle2 size={40} className="text-green-600 mb-3 md:size-12 md:mb-4" />
                    <h4 className="text-xl md:text-2xl font-medium text-green-900 mb-2">Objectif Atteint !</h4>
                    <p className="text-xs md:text-sm text-green-700 font-light italic">Bravo pour {project.name}.</p>
                    <button
                      onClick={() => handleDelete(project.id)}
                      className="mt-4 md:mt-6 text-xs md:text-sm font-semibold text-green-600 underline underline-offset-4"
                    >
                      Archiver le projet
                    </button>
                  </div>
                )}
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
