import React, { useState, useEffect } from 'react';
import { useFirebase } from './FirebaseProvider';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { motion } from 'motion/react';
import { Save, AlertCircle } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Settings() {
  const { user, profile } = useFirebase();
  const [budget, setBudget] = useState(profile?.monthlyBudget || 0);
  const [currency, setCurrency] = useState(profile?.currency || 'EUR');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (profile) {
      setBudget(profile.monthlyBudget);
      setCurrency(profile.currency);
    }
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      await setDoc(doc(db, 'users', user.uid), {
        userId: user.uid,
        monthlyBudget: Number(budget),
        currency: currency,
        updatedAt: serverTimestamp(),
      }, { merge: true });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError("Erreur lors de l'enregistrement des paramètres.");
      handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto pb-4 px-1 md:px-0">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-6 md:p-8 rounded-[32px] md:rounded-[40px] shadow-sm border border-gray-50"
      >
        <h2 className="text-xl md:text-2xl font-light tracking-tight text-gray-900 mb-6 md:mb-8 border-b border-gray-50 pb-4 md:pb-6">
          Paramètres du profil
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6 md:space-y-8">
          <div>
            <label className="block text-[10px] md:text-xs font-semibold text-gray-400 uppercase tracking-[0.2em] mb-3">
              Budget Mensuel
            </label>
            <div className="relative">
              <input
                type="number"
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full bg-gray-50 border-none rounded-2xl p-4 text-lg md:text-xl font-light focus:ring-2 focus:ring-blue-100 transition-all outline-none"
                placeholder="Ex: 1000"
                min="0"
                required
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium">
                {currency}
              </div>
            </div>
            <p className="mt-2 text-xs text-gray-400 font-light italic">
              Ce budget sera utilisé pour calculer vos dépenses restantes.
            </p>
          </div>

          <div>
            <label className="block text-[10px] md:text-xs font-semibold text-gray-400 uppercase tracking-[0.2em] mb-3">
              Devise
            </label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full bg-gray-50 border-none rounded-2xl p-4 text-sm md:text-base text-gray-800 focus:ring-2 focus:ring-blue-100 transition-all outline-none appearance-none"
            >
              <option value="EUR">Euro (€)</option>
              <option value="USD">Dollar ($)</option>
              <option value="XOF">Franc CFA (F)</option>
              <option value="CHF">Franc Suisse (F)</option>
              <option value="GBP">Livre (£)</option>
            </select>
          </div>

          {error && (
            <div className="bg-red-50 text-red-500 p-4 rounded-2xl text-xs flex items-center gap-3">
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={cn(
              "w-full py-4 px-6 rounded-2xl font-medium text-sm md:text-base flex items-center justify-center gap-2 transition-all active:scale-[0.98]",
              success ? "bg-green-500 text-white" : "bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-100"
            )}
          >
            {loading ? (
              <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
            ) : success ? (
              <>Enregistré !</>
            ) : (
              <>
                <Save size={18} />
                Enregistrer les modifications
              </>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
