import React from 'react';
import { TeamEvent, AttendanceRecord, Fine, User, UserRole, AttendanceStatus } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { DollarSign, Users, AlertTriangle, CheckCircle } from 'lucide-react';

interface DashboardProps {
  events: TeamEvent[];
  attendance: AttendanceRecord[];
  fines: Fine[];
  users: User[];
  currentUser: User;
}

const COLORS = ['#10b981', '#ef4444', '#f59e0b', '#cbd5e1']; // Emerald, Red, Amber, Slate

export const Dashboard: React.FC<DashboardProps> = ({ events, attendance, fines, users, currentUser }) => {
  
  // Calculate Stats
  const nextEvent = events.filter(e => new Date(e.date) > new Date()).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0];
  
  const totalFineAmount = fines.reduce((sum, f) => sum + f.amount, 0);
  const unpaidFineAmount = fines.filter(f => !f.isPaid).reduce((sum, f) => sum + f.amount, 0);
  
  // My Stats (if player)
  const myFines = fines.filter(f => f.userId === currentUser.id);
  const myUnpaid = myFines.filter(f => !f.isPaid).reduce((sum, f) => sum + f.amount, 0);

  // Attendance for next event
  const nextEventAttendance = nextEvent ? attendance.filter(a => a.eventId === nextEvent.id) : [];
  const attendingCount = nextEventAttendance.filter(a => a.status === AttendanceStatus.YES).length;
  const notAttendingCount = nextEventAttendance.filter(a => a.status === AttendanceStatus.NO).length;
  const unknownCount = users.filter(u => u.role === UserRole.PLAYER).length - attendingCount - notAttendingCount;

  const attendanceData = [
    { name: 'Attending', value: attendingCount },
    { name: 'Not Coming', value: notAttendingCount },
    { name: 'Pending', value: unknownCount < 0 ? 0 : unknownCount },
  ];

  // Fine Leaders (for Coach or leaderboard)
  const fineLeaders = users
    .filter(u => u.role === UserRole.PLAYER)
    .map(user => ({
      name: user.name.split(' ')[0], // First name
      amount: fines.filter(f => f.userId === user.id).reduce((sum, f) => sum + f.amount, 0)
    }))
    .filter(item => item.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
        <h2 className="text-2xl font-bold text-slate-800">Welcome back, {currentUser.name}!</h2>
        <p className="text-slate-500">
          {currentUser.role === UserRole.COACH 
            ? "Here's the team overview for the week." 
            : "Get ready for the next match. Check your schedule."}
        </p>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-4">
          <div className="p-3 bg-blue-50 rounded-lg text-blue-600">
            <CalendarWidget />
          </div>
          <div>
            <p className="text-sm text-slate-500">Next Event</p>
            <p className="font-semibold text-slate-800 truncate w-32">{nextEvent ? nextEvent.title : 'None'}</p>
          </div>
        </div>

        {currentUser.role === UserRole.COACH ? (
           <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-4">
            <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600">
               <DollarSign size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Outstanding Fines</p>
              <p className="font-bold text-xl text-slate-800">${unpaidFineAmount}</p>
            </div>
          </div>
        ) : (
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-4">
            <div className={`p-3 rounded-lg ${myUnpaid > 0 ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>
               <DollarSign size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500">You Owe</p>
              <p className="font-bold text-xl text-slate-800">${myUnpaid}</p>
            </div>
          </div>
        )}

        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-4">
          <div className="p-3 bg-purple-50 rounded-lg text-purple-600">
             <Users size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500">Active Players</p>
            <p className="font-bold text-xl text-slate-800">{users.filter(u => u.role === UserRole.PLAYER).length}</p>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Attendance Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="font-semibold text-lg text-slate-800 mb-4 flex items-center gap-2">
            <CheckCircle size={18} className="text-emerald-500" />
            Attendance: {nextEvent ? nextEvent.title : 'Next Event'}
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={attendanceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {attendanceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Fine Stats */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="font-semibold text-lg text-slate-800 mb-4 flex items-center gap-2">
            <AlertTriangle size={18} className="text-amber-500" />
            Fine Leaderboard
          </h3>
          <div className="h-64">
             {fineLeaders.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                <BarChart data={fineLeaders}>
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val}`} />
                  <Tooltip cursor={{fill: '#f1f5f9'}} />
                  <Bar dataKey="amount" fill="#f59e0b" radius={[4, 4, 0, 0]} barSize={30} />
                </BarChart>
              </ResponsiveContainer>
             ) : (
               <div className="h-full flex items-center justify-center text-slate-400">
                 No fines recorded yet. Good job team!
               </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

const CalendarWidget = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
    <line x1="16" y1="2" x2="16" y2="6"></line>
    <line x1="8" y1="2" x2="8" y2="6"></line>
    <line x1="3" y1="10" x2="21" y2="10"></line>
  </svg>
);
