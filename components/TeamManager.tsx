import React, { useState } from 'react';
import { Team, User, UserRole } from '../types';
import { Users, Plus, Trash2, User as UserIcon } from 'lucide-react';

interface TeamManagerProps {
  teams: Team[];
  users: User[];
  onAddTeam: (name: string) => void;
  onDeleteTeam: (id: string) => void;
}

export const TeamManager: React.FC<TeamManagerProps> = ({ teams, users, onAddTeam, onDeleteTeam }) => {
  const [newTeamName, setNewTeamName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTeamName.trim()) {
      onAddTeam(newTeamName);
      setNewTeamName('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
           <h2 className="text-2xl font-bold text-slate-800">Team Management</h2>
           <p className="text-slate-500 text-sm">Create and manage teams within your club.</p>
        </div>
      </div>

      {/* Add Team Form */}
      <form onSubmit={handleSubmit} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex gap-4 items-end">
        <div className="flex-1">
          <label className="block text-sm font-medium text-slate-700 mb-1">New Team Name</label>
          <input 
            type="text" 
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            placeholder="e.g. U14 Girls"
            value={newTeamName}
            onChange={e => setNewTeamName(e.target.value)}
          />
        </div>
        <button 
          type="submit"
          disabled={!newTeamName.trim()}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 h-10 flex items-center gap-2"
        >
          <Plus size={18} /> Add Team
        </button>
      </form>

      {/* Team List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {teams.map(team => {
          const teamMembers = users.filter(u => u.teamId === team.id);
          
          return (
            <div key={team.id} className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                  <Users size={18} className="text-emerald-600" />
                  {team.name}
                </h3>
                <button onClick={() => onDeleteTeam(team.id)} className="text-slate-400 hover:text-red-500 p-1">
                  <Trash2 size={16} />
                </button>
              </div>
              <div className="p-4">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                  Members ({teamMembers.length})
                </p>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {teamMembers.length > 0 ? teamMembers.map(member => (
                    <div key={member.id} className="flex items-center gap-3">
                      <img src={member.avatar} alt={member.name} className="w-8 h-8 rounded-full border border-slate-200" />
                      <div className="overflow-hidden">
                        <p className="text-sm font-medium text-slate-800 truncate">{member.name}</p>
                        <p className="text-[10px] text-slate-400">
                          {member.role === UserRole.PARENT ? `Parent of ${member.childName}` : member.role}
                        </p>
                      </div>
                    </div>
                  )) : (
                    <p className="text-sm text-slate-400 italic">No players in this team yet.</p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};