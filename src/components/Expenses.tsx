import React, { useState, useEffect } from 'react';
import { useFirebase } from './FirebaseProvider';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, where, onSnapshot, addDoc, serverTimestamp, deleteDoc, doc, orderBy } from 'firebase/firestore';
import { Expense, CATEGORIES, Category } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Trash2, Calendar, Tag, CreditCard, Filter, Receipt } from 'lucide-react';
import { formatCurrency, cn } from '../lib/utils';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function Expenses() {
  const { user, profile } = useFirebase();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Category>('Alimentation');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    if (!user) return;

    const path = `users/${user.uid}/expenses`;
    const q = query(
      collection(db, path),
      orderBy('date', 'desc'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Expense));
      setExpenses(docs);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      const path = `users/${user.uid}/expenses`;
      await addDoc(collection(db, path), {
        userId: user.uid,
        amount: Number(amount),
        category,
        description,
        date,
        createdAt: serverTimestamp(),
      });
      setAmount('');
      setDescription('');
      setIsAdding(false);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}/expenses`);
    }
  };

  const handleDelete = async (id: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, `users/${user.uid}/expenses`, id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/expenses/${id}`);
    }
  };

  return (
    <div className="space-y-6 md:space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-light tracking-tight text-gray-900">Vos Dépenses</h2>
          <p className="text-gray-400 font-light mt-1 text-xs md:sm italic">Historique de vos sorties d'argent.</p>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center justify-center gap-2 px-5 py-3 bg-gray-900 text-white rounded-2xl text-sm font-medium hover:bg-gray-800 transition-all active:scale-[0.98]"
        >
          <Plus size={18} />
          {isAdding ? 'Fermer' : 'Nouvelle dépense'}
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
            <form onSubmit={handleAddExpense} className="bg-white p-6 md:p-8 rounded-[32px] shadow-sm grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 border border-gray-50">
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-[0.2em] mb-2">Montant</label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.01"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      required
                      className="w-full bg-gray-50 rounded-2xl p-4 text-lg font-light focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                      placeholder="0.00"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium">{profile?.currency || 'EUR'}</span>
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-[0.2em] mb-2">Catégorie</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Category)}
                    className="w-full bg-gray-50 rounded-2xl p-4 outline-none focus:ring-2 focus:ring-blue-100 transition-all appearance-none"
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-[0.2em] mb-2">Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    className="w-full bg-gray-50 rounded-2xl p-4 outline-none focus:ring-2 focus:ring-blue-100 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-[0.2em] mb-2">Description</label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Ex: Facture d'électricité"
                    className="w-full bg-gray-50 rounded-2xl p-4 outline-none focus:ring-2 focus:ring-blue-100 transition-all"
                  />
                </div>
              </div>
              <div className="md:col-span-2 flex flex-col sm:flex-row justify-end gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-6 py-3 font-medium text-gray-500 hover:text-gray-900 transition-colors order-2 sm:order-1"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-8 py-3 bg-blue-600 text-white rounded-2xl font-medium hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 active:scale-[0.98] order-1 sm:order-2"
                >
                  Ajouter
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid gap-3">
        {expenses.length === 0 && !loading ? (
          <div className="bg-white p-12 md:p-16 rounded-[32px] md:rounded-[40px] text-center border-2 border-dashed border-gray-100">
            <Receipt className="mx-auto text-gray-200 mb-4" size={48} />
            <p className="text-gray-400 font-light">Aucune dépense enregistrée pour le moment.</p>
          </div>
        ) : (
          expenses.map((exp, index) => (
            <motion.div
              key={exp.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="group bg-white p-4 md:p-5 rounded-[24px] md:rounded-3xl flex items-center gap-3 md:gap-4 hover:shadow-md hover:shadow-gray-100 transition-all"
            >
              <div className="w-10 h-10 md:w-12 md:h-12 bg-gray-50 rounded-xl md:rounded-2xl flex items-center justify-center text-gray-400 group-hover:bg-blue-50 group-hover:text-blue-500 transition-colors shrink-0">
                <CreditCard size={18} className="md:size-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 mb-0.5">
                  <h3 className="font-medium text-gray-900 truncate text-sm md:text-base">{exp.description || exp.category}</h3>
                  <span className="w-fit text-[9px] md:text-[10px] font-semibold text-blue-500 bg-blue-50 px-2 py-0.5 rounded-full uppercase tracking-wider">{exp.category}</span>
                </div>
                <div className="flex items-center gap-3 text-[10px] md:text-xs text-gray-400 font-light">
                  <span className="flex items-center gap-1 truncate"><Calendar size={12} /> {format(new Date(exp.date), 'dd MMM yyyy', { locale: fr })}</span>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="font-semibold text-gray-900 text-base md:text-lg">{formatCurrency(exp.amount, profile?.currency || 'EUR')}</p>
                <button
                  onClick={() => handleDelete(exp.id)}
                  className="text-gray-300 hover:text-red-500 transition-colors p-1"
                >
                  <Trash2 size={14} className="md:size-4" />
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
