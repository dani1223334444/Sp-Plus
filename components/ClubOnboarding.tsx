import React, { useState } from 'react';
import { User, UserRole, Club, Team } from '../types';
import { Users, Plus, ArrowRight, Loader2, LogOut } from 'lucide-react';

interface ClubOnboardingProps {
  user: User;
  onValidateCode: (code: string) => Club | null;
  onGetTeams: (clubId: string) => Team[];
  onCreateClub: (name: string) => void;
  onJoinTeam: (clubId: string, teamId: string) => void;
  onLogout: () => void;
  error?: string;
}

export const ClubOnboarding: React.FC<ClubOnboardingProps> = ({ user, onValidateCode, onGetTeams, onCreateClub, onJoinTeam, onLogout, error }) => {
  const [mode, setMode] = useState<'select' | 'create' | 'join'>('select');
  const [step, setStep] = useState(1); // For multi-step join
  
  const [clubName, setClubName] = useState('');
  
  const [joinCode, setJoinCode] = useState('');
  const [foundClub, setFoundClub] = useState<Club | null>(null);
  const [availableTeams, setAvailableTeams] = useState<Team[]>([]);
  const [selectedTeamId, setSelectedTeamId] = useState('');
  const [localError, setLocalError] = useState('');

  const handleValidateCode = () => {
    setLocalError('');
    const club = onValidateCode(joinCode);
    if (club) {
      setFoundClub(club);
      const teams = onGetTeams(club.id);
      setAvailableTeams(teams);
      setStep(2);
    } else {
      setLocalError('Invalid Club Code. Please check with your coach.');
    }
  };

  const handleJoin = () => {
    if (foundClub && selectedTeamId) {
      onJoinTeam(foundClub.id, selectedTeamId);
    }
  };

  const renderSelect = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-slate-800">Welcome, {user.name}!</h2>
        <button onClick={onLogout} className="text-slate-400 hover:text-slate-600 p-2" title="Log Out">
          <LogOut size={20} />
        </button>
      </div>
      <p className="text-slate-500 mb-8">To get started, you need to be part of a team.</p>
      
      {user.role === UserRole.COACH && (
        <button 
          onClick={() => setMode('create')}
          className="w-full p-6 border-2 border-dashed border-emerald-200 bg-emerald-50 hover:bg-emerald-100 rounded-xl flex items-center gap-4 transition-all group text-left"
        >
          <div className="bg-emerald-200 p-3 rounded-full text-emerald-700 group-hover:bg-emerald-300">
            <Plus size={24} />
          </div>
          <div>
            <h3 className="font-bold text-emerald-900">Create a New Club</h3>
            <p className="text-sm text-emerald-700">Set up your team, schedule, and players.</p>
          </div>
        </button>
      )}

      <button 
        onClick={() => setMode('join')}
        className="w-full p-6 border border-slate-200 hover:border-emerald-500 hover:shadow-md bg-white rounded-xl flex items-center gap-4 transition-all group text-left"
      >
         <div className="bg-slate-100 p-3 rounded-full text-slate-600 group-hover:bg-emerald-50 group-hover:text-emerald-600">
            <Users size={24} />
          </div>
          <div>
            <h3 className="font-bold text-slate-800">Join Existing Club</h3>
            <p className="text-sm text-slate-500">Enter a club code provided by your coach.</p>
          </div>
      </button>
    </div>
  );

  const renderCreate = () => (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-slate-800">Create Club</h2>
      <p className="text-slate-500 mb-6">Give your team a name to get started.</p>
      
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Club Name</label>
        <input 
          type="text" 
          value={clubName}
          onChange={(e) => setClubName(e.target.value)}
          placeholder="e.g. Richmond FC"
          className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
        />
      </div>

      <div className="flex gap-3 pt-4">
        <button onClick={() => setMode('select')} className="px-4 py-2 text-slate-500 hover:text-slate-800">Back</button>
        <button 
          onClick={() => onCreateClub(clubName)}
          disabled={!clubName.trim()}
          className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Create Club
        </button>
      </div>
    </div>
  );

  const renderJoin = () => (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-slate-800">Join Club</h2>
      
      {step === 1 ? (
        <>
          <p className="text-slate-500 mb-6">Enter the 6-character code from your coach.</p>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Club Code</label>
            <input 
              type="text" 
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              placeholder="e.g. DEMO12"
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono tracking-widest uppercase text-center text-xl"
              maxLength={8}
            />
             {localError && <p className="text-red-500 text-sm mt-2">{localError}</p>}
          </div>

          <div className="flex gap-3 pt-4">
            <button onClick={() => setMode('select')} className="px-4 py-2 text-slate-500 hover:text-slate-800">Back</button>
            <button 
              onClick={handleValidateCode}
              disabled={!joinCode.trim()}
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="text-slate-500 mb-4">Select your team within <strong>{foundClub?.name}</strong>.</p>
          
          <div className="space-y-2 max-h-60 overflow-y-auto">
             {availableTeams.length > 0 ? availableTeams.map(team => (
               <button
                key={team.id}
                onClick={() => setSelectedTeamId(team.id)}
                className={`w-full text-left p-4 rounded-xl border transition-all ${
                  selectedTeamId === team.id
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-900 ring-1 ring-emerald-500'
                  : 'border-slate-200 hover:border-emerald-300'
                }`}
               >
                 <span className="font-medium">{team.name}</span>
               </button>
             )) : (
               <div className="text-center p-4 bg-amber-50 text-amber-700 rounded-lg">
                 No teams found. Ask your coach to create a team.
               </div>
             )}
          </div>

          <div className="flex gap-3 pt-6">
            <button onClick={() => { setStep(1); setFoundClub(null); }} className="px-4 py-2 text-slate-500 hover:text-slate-800">Back</button>
            <button 
              onClick={handleJoin}
              disabled={!selectedTeamId}
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Join Team
            </button>
          </div>
        </>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-8 relative">
        {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4">
              {error}
            </div>
        )}
        {mode === 'select' && renderSelect()}
        {mode === 'create' && renderCreate()}
        {mode === 'join' && renderJoin()}
      </div>
    </div>
  );
};