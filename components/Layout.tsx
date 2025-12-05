import React from 'react';
import { User, UserRole, Club } from '../types';
import { Calendar, DollarSign, LayoutDashboard, LogOut, Shield, Users } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
  currentUser: User;
  currentClub?: Club;
  onLogout: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeTab, onTabChange, currentUser, currentClub, onLogout }) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'schedule', label: 'Schedule', icon: Calendar },
    { id: 'fines', label: 'Fines', icon: DollarSign },
  ];

  if (currentUser.role === UserRole.COACH) {
    navItems.push({ id: 'teams', label: 'Teams', icon: Users });
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar (Desktop) / Bottom Nav (Mobile) */}
      <nav className="bg-slate-900 text-white md:w-64 md:flex-col flex-shrink-0 flex justify-between fixed bottom-0 w-full md:relative md:h-screen z-50">
        <div className="p-6 hidden md:block">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
            {currentClub ? currentClub.name : 'PitchPerfect'}
          </h1>
          <p className="text-slate-400 text-xs mt-1">Team Manager</p>
          {currentClub && (
            <div className="mt-4 p-2 bg-slate-800 rounded border border-slate-700">
               <p className="text-[10px] text-slate-400 uppercase tracking-wider mb-1">Club Code</p>
               <p className="font-mono text-emerald-400 font-bold select-all">{currentClub.code}</p>
            </div>
          )}
        </div>

        <div className="flex-1 flex md:flex-col justify-around md:justify-start md:px-4 md:gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`flex flex-col md:flex-row items-center md:px-4 md:py-3 py-2 flex-1 md:flex-none rounded-lg transition-colors ${
                  isActive 
                    ? 'bg-emerald-600 text-white' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="w-6 h-6 md:mr-3" />
                <span className="text-xs md:text-sm font-medium mt-1 md:mt-0">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="hidden md:block p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 mb-4">
            <img src={currentUser.avatar} alt={currentUser.name} className="w-10 h-10 rounded-full border-2 border-emerald-500" />
            <div className="overflow-hidden">
              <p className="font-medium text-sm truncate">{currentUser.name}</p>
              <p className="text-xs text-slate-400">
                {currentUser.role === UserRole.COACH ? 'Head Coach' : currentUser.role === UserRole.PARENT ? 'Parent' : 'Player'}
              </p>
            </div>
          </div>
          <button 
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 p-2 bg-slate-800 hover:bg-slate-700 rounded text-xs text-slate-300 transition-colors"
          >
            <LogOut size={14} />
            Log Out
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-20 md:pb-0">
        {/* Mobile Header */}
        <header className="md:hidden bg-white border-b border-slate-200 p-4 sticky top-0 z-40 flex justify-between items-center shadow-sm">
           <div>
             <h1 className="text-xl font-bold text-slate-900">
               {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
             </h1>
             <p className="text-xs text-slate-500">{currentClub?.name}</p>
           </div>
           <div className="flex items-center gap-3">
             <button onClick={onLogout} className="p-2 text-slate-400">
               <LogOut size={20}/>
             </button>
             <img src={currentUser.avatar} alt="Profile" className="w-8 h-8 rounded-full border border-slate-200" />
           </div>
        </header>

        <div className="p-4 md:p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};