import React, { useState } from 'react';
import { Fine, User, UserRole } from '../types';
import { suggestFineAmount } from '../services/geminiService';
import { DollarSign, Check, X, Search, User as UserIcon, Wand2, Loader2, Filter } from 'lucide-react';

interface FineManagerProps {
  fines: Fine[];
  users: User[];
  currentUser: User;
  onAddFine: (fine: Omit<Fine, 'clubId'>) => void;
  onPayFine: (id: string) => void;
  onDeleteFine: (id: string) => void;
}

export const FineManager: React.FC<FineManagerProps> = ({ fines, users, currentUser, onAddFine, onPayFine, onDeleteFine }) => {
  const [filter, setFilter] = useState<'all' | 'unpaid' | 'paid'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);
  
  const [newFine, setNewFine] = useState<{ userId: string; reason: string; amount: number }>({
    userId: '',
    reason: '',
    amount: 0
  });

  const players = users.filter(u => u.role === UserRole.PLAYER);

  // Filter logic
  let displayedFines = fines;
  if (currentUser.role === UserRole.PLAYER) {
    displayedFines = fines.filter(f => f.userId === currentUser.id);
  }
  if (filter === 'unpaid') displayedFines = displayedFines.filter(f => !f.isPaid);
  if (filter === 'paid') displayedFines = displayedFines.filter(f => f.isPaid);

  displayedFines.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const handleSuggest = async () => {
    if (!newFine.reason) return;
    setIsSuggesting(true);
    const suggestion = await suggestFineAmount(newFine.reason);
    setNewFine(prev => ({ ...prev, amount: suggestion.amount, reason: suggestion.reason }));
    setIsSuggesting(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newFine.userId && newFine.reason && newFine.amount > 0) {
      onAddFine({
        id: Math.random().toString(36).substr(2, 9),
        userId: newFine.userId,
        amount: newFine.amount,
        reason: newFine.reason,
        date: new Date().toISOString(),
        isPaid: false
      });
      setIsModalOpen(false);
      setNewFine({ userId: '', reason: '', amount: 0 });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
           <h2 className="text-2xl font-bold text-slate-800">Fines & Penalties</h2>
           <p className="text-slate-500 text-sm">Track team discipline and payments</p>
        </div>
        
        <div className="flex gap-2 w-full md:w-auto">
          <div className="flex bg-white rounded-lg p-1 border border-slate-200 shadow-sm flex-1 md:flex-none">
            <button onClick={() => setFilter('all')} className={`px-3 py-1 text-sm rounded-md transition-all ${filter === 'all' ? 'bg-slate-100 font-medium' : 'text-slate-500'}`}>All</button>
            <button onClick={() => setFilter('unpaid')} className={`px-3 py-1 text-sm rounded-md transition-all ${filter === 'unpaid' ? 'bg-red-50 text-red-600 font-medium' : 'text-slate-500'}`}>Unpaid</button>
            <button onClick={() => setFilter('paid')} className={`px-3 py-1 text-sm rounded-md transition-all ${filter === 'paid' ? 'bg-emerald-50 text-emerald-600 font-medium' : 'text-slate-500'}`}>Paid</button>
          </div>
          
          {currentUser.role === UserRole.COACH && (
            <button 
              onClick={() => setIsModalOpen(true)}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 shadow-sm whitespace-nowrap"
            >
              <DollarSign size={16} /> Issue Fine
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {displayedFines.map(fine => {
          const user = users.find(u => u.id === fine.userId);
          return (
            <div key={fine.id} className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 flex flex-col justify-between h-full relative overflow-hidden group">
              {fine.isPaid && (
                 <div className="absolute top-0 right-0 bg-emerald-500 text-white text-[10px] uppercase font-bold px-6 py-1 rotate-45 translate-x-[20px] translate-y-[8px] shadow-sm">
                   Paid
                 </div>
              )}
              
              <div>
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-3">
                    <img src={user?.avatar} alt={user?.name} className="w-10 h-10 rounded-full border border-slate-200" />
                    <div>
                      <p className="font-semibold text-slate-800">{user?.name}</p>
                      <p className="text-xs text-slate-400">{new Date(fine.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <p className="font-bold text-lg text-slate-800">${fine.amount}</p>
                </div>
                <div className="bg-slate-50 p-3 rounded-lg text-sm text-slate-600 mb-4">
                  "{fine.reason}"
                </div>
              </div>

              <div className="flex gap-2">
                {!fine.isPaid && (
                  <button 
                    onClick={() => onPayFine(fine.id)}
                    className="flex-1 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 py-2 rounded-lg text-sm font-medium transition-colors"
                  >
                    Mark Paid
                  </button>
                )}
                {currentUser.role === UserRole.COACH && (
                  <button 
                    onClick={() => onDeleteFine(fine.id)}
                    className="flex-1 bg-slate-50 text-slate-400 hover:text-red-500 hover:bg-red-50 py-2 rounded-lg text-sm font-medium transition-colors"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          );
        })}
        
        {displayedFines.length === 0 && (
           <div className="col-span-full py-12 text-center text-slate-400">
             <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
               <DollarSign className="text-slate-300" />
             </div>
             <p>No fines found matching your criteria.</p>
           </div>
        )}
      </div>

      {/* Add Fine Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
             <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-800">Issue Fine</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
               <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Player</label>
                <div className="grid grid-cols-3 gap-2 max-h-32 overflow-y-auto">
                  {players.map(p => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setNewFine({...newFine, userId: p.id})}
                      className={`p-2 rounded-lg border text-center flex flex-col items-center gap-1 transition-all ${
                        newFine.userId === p.id 
                        ? 'border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500' 
                        : 'border-slate-200 hover:border-emerald-300'
                      }`}
                    >
                      <img src={p.avatar} className="w-8 h-8 rounded-full" />
                      <span className="text-xs truncate w-full">{p.name.split(' ')[0]}</span>
                    </button>
                  ))}
                </div>
               </div>

               <div>
                 <div className="flex justify-between items-center mb-1">
                   <label className="block text-sm font-medium text-slate-700">Reason</label>
                    <button 
                    type="button"
                    onClick={handleSuggest}
                    disabled={isSuggesting || !newFine.reason}
                    className="text-xs flex items-center gap-1 text-purple-600 hover:text-purple-800 disabled:opacity-50"
                   >
                     {isSuggesting ? <Loader2 size={12} className="animate-spin" /> : <Wand2 size={12} />}
                     Suggest Amount
                   </button>
                 </div>
                 <input 
                  type="text" 
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  value={newFine.reason}
                  onChange={e => setNewFine({...newFine, reason: e.target.value})}
                  required
                  placeholder="e.g. Late to game"
                 />
               </div>

               <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Amount ($)</label>
                <input 
                  type="number" 
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono font-bold text-lg"
                  value={newFine.amount}
                  onChange={e => setNewFine({...newFine, amount: Number(e.target.value)})}
                  required
                  min="1"
                 />
               </div>

               <button 
                type="submit" 
                className="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg font-bold transition-colors shadow-sm"
                disabled={!newFine.userId || !newFine.amount}
              >
                Issue Fine
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};