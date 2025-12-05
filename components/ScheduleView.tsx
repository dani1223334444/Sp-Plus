import React, { useState } from 'react';
import { TeamEvent, EventType, AttendanceRecord, AttendanceStatus, User, UserRole, Team } from '../types';
import { generateTrainingPlan } from '../services/geminiService';
import { MapPin, Calendar, Clock, Loader2, Wand2, Plus, Trash2, ChevronDown, Check, X, HelpCircle, Users } from 'lucide-react';

interface ScheduleViewProps {
  events: TeamEvent[];
  teams: Team[];
  users: User[];
  attendance: AttendanceRecord[];
  currentUser: User;
  onAddEvent: (event: Omit<TeamEvent, 'clubId'>) => void;
  onDeleteEvent: (id: string) => void;
  onVote: (eventId: string, status: AttendanceStatus) => void;
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({ 
  events, teams, users, attendance, currentUser, onAddEvent, onDeleteEvent, onVote 
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [newEvent, setNewEvent] = useState<Partial<TeamEvent>>({
    type: EventType.TRAINING,
    date: new Date().toISOString().slice(0, 16),
    teamId: teams[0]?.id || ''
  });

  const handleGeneratePlan = async () => {
    if (!newEvent.title) return;
    setIsGenerating(true);
    const plan = await generateTrainingPlan(newEvent.title, 90);
    setNewEvent({ ...newEvent, description: plan });
    setIsGenerating(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newEvent.title && newEvent.date && newEvent.teamId) {
      onAddEvent({
        id: Math.random().toString(36).substr(2, 9),
        title: newEvent.title,
        type: newEvent.type || EventType.TRAINING,
        date: newEvent.date,
        location: newEvent.location || 'Training Ground',
        description: newEvent.description || '',
        teamId: newEvent.teamId
      });
      setIsModalOpen(false);
      setNewEvent({ type: EventType.TRAINING, date: new Date().toISOString().slice(0, 16), teamId: teams[0]?.id || '' });
    }
  };

  const getMyStatus = (eventId: string) => {
    const record = attendance.find(a => a.eventId === eventId && a.userId === currentUser.id);
    return record ? record.status : AttendanceStatus.UNKNOWN;
  };

  const getStats = (eventId: string) => {
    const eventAttendance = attendance.filter(a => a.eventId === eventId);
    return {
      yes: eventAttendance.filter(a => a.status === AttendanceStatus.YES).length,
      no: eventAttendance.filter(a => a.status === AttendanceStatus.NO).length,
      maybe: eventAttendance.filter(a => a.status === AttendanceStatus.MAYBE).length,
    };
  };

  // Filter events: 
  // Coaches see all events. 
  // Players/Parents see events for their team.
  const displayedEvents = events.filter(e => {
    if (currentUser.role === UserRole.COACH) return true;
    return e.teamId === currentUser.teamId;
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Team Schedule</h2>
          {currentUser.role !== UserRole.COACH && currentUser.teamId && (
             <p className="text-sm text-slate-500">Showing events for {teams.find(t => t.id === currentUser.teamId)?.name}</p>
          )}
        </div>
        {currentUser.role === UserRole.COACH && (
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            <Plus size={18} />
            Add Event
          </button>
        )}
      </div>

      <div className="space-y-4">
        {displayedEvents.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-slate-100">
            <Calendar size={48} className="mx-auto text-slate-300 mb-4" />
            <p className="text-slate-500">No upcoming events scheduled.</p>
          </div>
        ) : (
          displayedEvents.sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map(event => {
            const stats = getStats(event.id);
            const myStatus = getMyStatus(event.id);
            const isPast = new Date(event.date) < new Date();
            const eventTeam = teams.find(t => t.id === event.teamId);

            return (
              <div key={event.id} className={`bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden ${isPast ? 'opacity-70' : ''}`}>
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex gap-4">
                      <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        event.type === EventType.MATCH ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'
                      }`}>
                        <Calendar size={24} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-lg text-slate-800">{event.title}</h3>
                          {currentUser.role === UserRole.COACH && (
                            <span className="text-[10px] uppercase bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full font-semibold">
                              {eventTeam?.name}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-4 text-sm text-slate-500 mt-1">
                          <span className="flex items-center gap-1"><Clock size={14} /> {new Date(event.date).toLocaleString()}</span>
                          <span className="flex items-center gap-1"><MapPin size={14} /> {event.location}</span>
                        </div>
                      </div>
                    </div>
                    {currentUser.role === UserRole.COACH && (
                      <button onClick={() => onDeleteEvent(event.id)} className="text-slate-400 hover:text-red-500 p-2">
                        <Trash2 size={18} />
                      </button>
                    )}
                  </div>

                  {event.description && (
                    <div className="bg-slate-50 p-3 rounded-lg text-sm text-slate-600 mb-4 whitespace-pre-wrap font-mono">
                      {event.description.length > 200 ? event.description.substring(0, 200) + '...' : event.description}
                    </div>
                  )}

                  <div className="flex flex-col md:flex-row justify-between items-center gap-4 pt-4 border-t border-slate-100">
                    
                    {/* Attendance Stats */}
                    <div className="flex gap-4 text-sm">
                      <div className="flex items-center gap-1 text-emerald-600 font-medium">
                        <Check size={16} /> {stats.yes} In
                      </div>
                      <div className="flex items-center gap-1 text-red-500 font-medium">
                        <X size={16} /> {stats.no} Out
                      </div>
                      <div className="flex items-center gap-1 text-amber-500 font-medium">
                        <HelpCircle size={16} /> {stats.maybe} Maybe
                      </div>
                    </div>

                    {/* Voting Buttons */}
                    {!isPast && (currentUser.role === UserRole.PLAYER || currentUser.role === UserRole.PARENT) && (
                      <div className="flex gap-2">
                        <button 
                          onClick={() => onVote(event.id, AttendanceStatus.YES)}
                          className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
                            myStatus === AttendanceStatus.YES 
                            ? 'bg-emerald-600 text-white border-emerald-600' 
                            : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-500 hover:text-emerald-500'
                          }`}
                        >
                          Going
                        </button>
                        <button 
                          onClick={() => onVote(event.id, AttendanceStatus.MAYBE)}
                          className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
                            myStatus === AttendanceStatus.MAYBE
                            ? 'bg-amber-500 text-white border-amber-500' 
                            : 'bg-white text-slate-600 border-slate-200 hover:border-amber-500 hover:text-amber-500'
                          }`}
                        >
                          Maybe
                        </button>
                        <button 
                          onClick={() => onVote(event.id, AttendanceStatus.NO)}
                          className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
                            myStatus === AttendanceStatus.NO
                            ? 'bg-red-500 text-white border-red-500' 
                            : 'bg-white text-slate-600 border-slate-200 hover:border-red-500 hover:text-red-500'
                          }`}
                        >
                          Out
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add Event Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-800">New Event</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                <input 
                  type="text" 
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  value={newEvent.title || ''}
                  onChange={e => setNewEvent({...newEvent, title: e.target.value})}
                  required
                  placeholder="e.g. Shooting Drills"
                />
              </div>
              
              <div>
                 <label className="block text-sm font-medium text-slate-700 mb-1">Assign to Team</label>
                 <select 
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                  value={newEvent.teamId}
                  onChange={e => setNewEvent({...newEvent, teamId: e.target.value})}
                  required
                 >
                   {teams.map(team => (
                     <option key={team.id} value={team.id}>{team.name}</option>
                   ))}
                 </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
                   <select 
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                    value={newEvent.type}
                    onChange={e => setNewEvent({...newEvent, type: e.target.value as EventType})}
                   >
                     <option value={EventType.TRAINING}>Training</option>
                     <option value={EventType.MATCH}>Match</option>
                     <option value={EventType.SOCIAL}>Social</option>
                   </select>
                </div>
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                   <input 
                    type="datetime-local" 
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                    value={newEvent.date}
                    onChange={e => setNewEvent({...newEvent, date: e.target.value})}
                    required
                   />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
                <input 
                  type="text" 
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  value={newEvent.location || ''}
                  onChange={e => setNewEvent({...newEvent, location: e.target.value})}
                />
              </div>
              <div>
                <div className="flex justify-between items-center mb-1">
                   <label className="block text-sm font-medium text-slate-700">Description / Plan</label>
                   <button 
                    type="button"
                    onClick={handleGeneratePlan}
                    disabled={isGenerating || !newEvent.title}
                    className="text-xs flex items-center gap-1 text-purple-600 hover:text-purple-800 disabled:opacity-50"
                   >
                     {isGenerating ? <Loader2 size={12} className="animate-spin" /> : <Wand2 size={12} />}
                     AI Generate
                   </button>
                </div>
                <textarea 
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none h-32 text-sm"
                  value={newEvent.description || ''}
                  onChange={e => setNewEvent({...newEvent, description: e.target.value})}
                  placeholder="Details about the session..."
                />
              </div>
              <button 
                type="submit" 
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-lg font-bold transition-colors shadow-sm"
              >
                Create Event
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};