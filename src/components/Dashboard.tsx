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
    <div className="space-y-6 md:space-y-10 pb-4">
      <header className="px-1 md:px-0">
        <h2 className="text-2xl md:text-3xl font-light tracking-tight text-gray-900 italic">Bonjour, {user?.displayName?.split(' ')[0]}</h2>
        <p className="text-gray-400 font-light mt-1 text-xs md:sm tracking-wide uppercase">Aperçu de vos finances ce mois-ci.</p>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
        <motion.div 
          whileHover={{ y: -5 }}
          className="bg-white p-6 md:p-8 rounded-[32px] md:rounded-[40px] shadow-sm border border-gray-50 text-center md:text-left"
        >
          <div className="flex items-center justify-center md:justify-start gap-3 mb-3 md:mb-4 text-blue-500 uppercase text-[10px] font-bold tracking-widest">
            <Wallet size={14} /> Budget Mensuel
          </div>
          <p className="font-semibold text-2xl md:text-3xl text-gray-900 mb-1 leading-none">{formatCurrency(budget, profile?.currency || 'EUR')}</p>
          <p className="text-[10px] md:text-xs text-gray-400 font-light">Défini dans vos paramètres</p>
        </motion.div>

        <motion.div 
          whileHover={{ y: -5 }}
          className="bg-white p-6 md:p-8 rounded-[32px] md:rounded-[40px] shadow-sm border border-gray-50 text-center md:text-left"
        >
          <div className={cn(
            "flex items-center justify-center md:justify-start gap-3 mb-3 md:mb-4 uppercase text-[10px] font-bold tracking-widest",
            budgetUsage > 90 ? "text-red-500" : "text-orange-500"
          )}>
            <PieChart size={14} /> Dépenses Actuelles
          </div>
          <p className="font-semibold text-2xl md:text-3xl text-gray-900 mb-1 leading-none">{formatCurrency(monthlyTotal, profile?.currency || 'EUR')}</p>
          <p className="text-[10px] md:text-xs text-gray-400 font-light">{budgetUsage.toFixed(1)}% du budget utilisé</p>
        </motion.div>

        <motion.div 
          whileHover={{ y: -5 }}
          className="bg-gray-900 p-6 md:p-8 rounded-[32px] md:rounded-[40px] shadow-lg shadow-gray-200 text-center md:text-left"
        >
          <div className="flex items-center justify-center md:justify-start gap-3 mb-3 md:mb-4 text-blue-400 uppercase text-[10px] font-bold tracking-widest">
            <TrendingUp size={14} /> Reste à dépenser
          </div>
          <p className="font-semibold text-2xl md:text-3xl text-white mb-1 leading-none">{formatCurrency(remaining, profile?.currency || 'EUR')}</p>
          <p className="text-[10px] md:text-xs text-blue-200/50 font-light">Disponible ce mois-ci</p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-10">
        {/* Category Breakdown */}
        <div className="bg-white p-6 md:p-10 rounded-[32px] md:rounded-[48px] shadow-sm border border-gray-50">
          <h3 className="text-lg md:text-xl font-medium text-gray-900 mb-6 md:mb-8">Répartition par catégorie</h3>
          <div className="h-[250px] md:h-[300px] w-full">
            {categoryData.length > 0 ? (
               <ResponsiveContainer width="100%" height="100%">
               <RePieChart>
                 <Pie
                   data={categoryData}
                   cx="50%"
                   cy="50%"
                   innerRadius={60}
                   outerRadius={90}
                   paddingAngle={5}
                   dataKey="value"
                   stroke="none"
                 >
                   {categoryData.map((entry, index) => (
                     <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                   ))}
                 </Pie>
                 <Tooltip 
                  contentStyle={{ 
                    borderRadius: '20px', 
                    border: 'none', 
                    boxShadow: '0 10px 30px rgba(0,0,0,0.05)',
                    padding: '12px 20px'
                  }} 
                 />
               </RePieChart>
             </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center flex-col text-gray-300">
                <PieChart size={40} className="mb-4 opacity-20" />
                <p className="text-sm italic">Aucune donnée pour le graphique.</p>
              </div>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 mt-6">
            {categoryData.map((data, index) => (
              <div key={data.name} className="flex items-center gap-3">
                <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                <span className="text-xs text-gray-500 font-medium truncate">{data.name}</span>
                <span className="text-xs text-gray-900 font-bold ml-auto">{formatCurrency(data.value, profile?.currency || 'EUR')}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity & Alerts */}
        <div className="space-y-6 md:space-y-8">
           <div className="bg-white p-6 md:p-10 rounded-[32px] md:rounded-[48px] shadow-sm border border-gray-50 h-full flex flex-col">
              <div className="flex items-center justify-between mb-6 md:mb-8">
                <h3 className="text-lg md:text-xl font-medium text-gray-900">Dépenses récentes</h3>
                <Link to="/expenses" className="text-blue-600 text-xs font-semibold hover:underline flex items-center gap-1">Voir tout <ArrowRight size={14} /></Link>
              </div>
              <div className="space-y-4 flex-1">
                {expenses.map((exp) => (
                  <div key={exp.id} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0 group">
                    <div className="min-w-0 pr-4">
                      <p className="text-sm font-medium text-gray-900 group-hover:text-blue-600 transition-colors truncate">{exp.description || exp.category}</p>
                      <p className="text-[10px] text-gray-400 font-light italic">{exp.date}</p>
                    </div>
                    <p className="text-sm font-bold text-gray-900 whitespace-nowrap">{formatCurrency(exp.amount, profile?.currency || 'EUR')}</p>
                  </div>
                ))}
                {expenses.length === 0 && (
                  <p className="text-gray-400 text-sm font-light italic text-center py-10">Aucune dépense récente.</p>
                )}
              </div>

              {budgetUsage > 80 && (
                <div className="mt-6 bg-red-50 p-5 rounded-3xl flex items-center gap-4 text-red-600 border border-red-100">
                  <AlertTriangle className="shrink-0" size={18} />
                  <p className="text-[10px] md:text-xs font-medium leading-relaxed">
                    Alerte budget : Vous avez utilisé plus de 80% de votre budget ce mois-ci.
                  </p>
                </div>
              )}
           </div>
        </div>
      </div>
    </div>
  );
}
