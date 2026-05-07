import { useState, useEffect } from 'react';
import { useFirebase } from './FirebaseProvider';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, onSnapshot, orderBy, limit } from 'firebase/firestore';
import { Expense, Project } from '../types';
import { motion } from 'motion/react';
import { Wallet, PieChart, TrendingUp, AlertTriangle, ArrowRight } from 'lucide-react';
import { formatCurrency, cn } from '../lib/utils';
import { Link } from 'react-router-dom';
import { PieChart as RePieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

export default function Dashboard() {
  const { user, profile } = useFirebase();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const expPath = `users/${user.uid}/expenses`;
    const expUnsubscribe = onSnapshot(query(collection(db, expPath), orderBy('date', 'desc'), limit(5)), (snapshot) => {
      setExpenses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Expense)));
    });

    const fullExpUnsubscribe = onSnapshot(collection(db, expPath), (snapshot) => {
      const allExps = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Expense));
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      
      const monthlyTotal = allExps
        .filter(e => {
          const d = new Date(e.date);
          return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
        })
        .reduce((sum, e) => sum + e.amount, 0);
      
      setMonthlyTotal(monthlyTotal);
      setAllExpenses(allExps);
    });

    const projPath = `users/${user.uid}/projects`;
    const projUnsubscribe = onSnapshot(collection(db, projPath), (snapshot) => {
      setProjects(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project)));
      setLoading(false);
    });

    return () => {
      expUnsubscribe();
      fullExpUnsubscribe();
      projUnsubscribe();
    };
  }, [user]);

  const [monthlyTotal, setMonthlyTotal] = useState(0);
  const [allExpenses, setAllExpenses] = useState<Expense[]>([]);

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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-10">
        {/* Category Breakdown */}
        <div className="ios-card p-8 md:p-10">
          <h3 className="text-xl font-bold text-slate-900 mb-8">Répartition</h3>
          <div className="h-[250px] md:h-[300px] w-full">
            {categoryData.length > 0 ? (
               <ResponsiveContainer width="100%" height="100%">
               <RePieChart>
                 <Pie
                   data={categoryData}
                   cx="50%"
                   cy="50%"
                   innerRadius={70}
                   outerRadius={100}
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
                <p className="text-sm italic">Aucune donnée ce mois-ci.</p>
              </div>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 mt-8">
            {categoryData.map((data, index) => (
              <div key={data.name} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                  <span className="text-xs text-slate-600 font-semibold truncate">{data.name}</span>
                </div>
                <span className="text-xs text-slate-900 font-bold">{formatCurrency(data.value, profile?.currency || 'EUR')}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="ios-card p-8 md:p-10 flex flex-col h-full">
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
            {expenses.length === 0 && (
              <div className="flex-1 flex flex-col items-center justify-center py-10 opacity-30">
                <PieChart size={32} />
                <p className="text-sm mt-2 italic font-medium">Tout est calme ici.</p>
              </div>
            )}
          </div>

          {budgetUsage > 80 && (
            <div className="mt-8 bg-red-600 p-5 rounded-[24px] flex items-center justify-between text-white shadow-xl shadow-red-100">
              <div className="flex items-center gap-3">
                <AlertTriangle size={20} className="shrink-0" />
                <p className="text-xs font-bold leading-tight">Attention au budget !</p>
              </div>
              <p className="text-[10px] font-black bg-white/20 px-2 py-1 rounded-lg uppercase">Alerte</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
