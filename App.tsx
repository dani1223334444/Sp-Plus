import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { ScheduleView } from './components/ScheduleView';
import { FineManager } from './components/FineManager';
import { TeamManager } from './components/TeamManager';
import { Auth } from './components/Auth';
import { ClubOnboarding } from './components/ClubOnboarding';
import { MOCK_USERS, INITIAL_EVENTS, INITIAL_ATTENDANCE, INITIAL_FINES, INITIAL_CLUBS, INITIAL_TEAMS } from './constants';
import { User, UserRole, TeamEvent, AttendanceRecord, Fine, AttendanceStatus, Club, Team } from './types';

// Helper to load from local storage or fallback to initial data
const loadFromStorage = <T,>(key: string, fallback: T): T => {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch (e) {
    console.error(`Error loading ${key}`, e);
    return fallback;
  }
};

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // --- Global State ---
  const [users, setUsers] = useState<User[]>(() => loadFromStorage('pp_users', MOCK_USERS));
  const [clubs, setClubs] = useState<Club[]>(() => loadFromStorage('pp_clubs', INITIAL_CLUBS));
  const [teams, setTeams] = useState<Team[]>(() => loadFromStorage('pp_teams', INITIAL_TEAMS));
  const [events, setEvents] = useState<TeamEvent[]>(() => loadFromStorage('pp_events', INITIAL_EVENTS));
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(() => loadFromStorage('pp_attendance', INITIAL_ATTENDANCE));
  const [fines, setFines] = useState<Fine[]>(() => loadFromStorage('pp_fines', INITIAL_FINES));

  // --- Auth State ---
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  // Persistence Effects
  useEffect(() => { localStorage.setItem('pp_users', JSON.stringify(users)); }, [users]);
  useEffect(() => { localStorage.setItem('pp_clubs', JSON.stringify(clubs)); }, [clubs]);
  useEffect(() => { localStorage.setItem('pp_teams', JSON.stringify(teams)); }, [teams]);
  useEffect(() => { localStorage.setItem('pp_events', JSON.stringify(events)); }, [events]);
  useEffect(() => { localStorage.setItem('pp_attendance', JSON.stringify(attendance)); }, [attendance]);
  useEffect(() => { localStorage.setItem('pp_fines', JSON.stringify(fines)); }, [fines]);

  // Restore session
  useEffect(() => {
    const sessionUserId = localStorage.getItem('pp_session_user');
    if (sessionUserId) {
      const user = users.find(u => u.id === sessionUserId);
      if (user) setCurrentUser(user);
    }
  }, []);

  // --- Derived State (Multi-tenancy) ---
  const currentClub = clubs.find(c => c.id === currentUser?.clubId);
  const clubTeams = teams.filter(t => t.clubId === currentClub?.id);
  const clubUsers = users.filter(u => u.clubId === currentClub?.id);
  const clubEvents = events.filter(e => e.clubId === currentClub?.id);
  const clubFines = fines.filter(f => f.clubId === currentClub?.id);
  // Attendance records don't have clubId directly but are linked via events or users. 
  const clubAttendance = attendance.filter(a => {
    const event = events.find(e => e.id === a.eventId);
    return event && event.clubId === currentClub?.id;
  });

  // --- Auth Actions ---
  const handleLogin = async (email: string, pass: string) => {
    setIsLoading(true);
    setAuthError('');
    await new Promise(r => setTimeout(r, 800));
    
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === pass);
    if (user) {
      setCurrentUser(user);
      localStorage.setItem('pp_session_user', user.id);
    } else {
      setAuthError('Invalid email or password');
    }
    setIsLoading(false);
  };

  const handleSignup = async (name: string, email: string, pass: string, role: UserRole, childName?: string) => {
    setIsLoading(true);
    setAuthError('');
    await new Promise(r => setTimeout(r, 800));

    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
      setAuthError('Email already in use');
      setIsLoading(false);
      return;
    }

    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      email,
      password: pass,
      role,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random`,
      childName
    };

    setUsers([...users, newUser]);
    setCurrentUser(newUser);
    localStorage.setItem('pp_session_user', newUser.id);
    setIsLoading(false);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('pp_session_user');
    setActiveTab('dashboard');
  };

  // --- Club & Team Actions ---
  const handleCreateClub = (name: string) => {
    if (!currentUser) return;
    const newClubId = Math.random().toString(36).substr(2, 9);
    const newClub: Club = {
      id: newClubId,
      name,
      code: Math.random().toString(36).substr(2, 6).toUpperCase(),
      adminId: currentUser.id
    };
    
    // Create default team for the club
    const defaultTeam: Team = {
      id: Math.random().toString(36).substr(2, 9),
      clubId: newClubId,
      name: 'First Team'
    };

    setClubs([...clubs, newClub]);
    setTeams([...teams, defaultTeam]);
    
    // Update user to belong to this club and default team
    const updatedUser = { ...currentUser, clubId: newClub.id, teamId: defaultTeam.id };
    updateUser(updatedUser);
  };

  const handleValidateClubCode = (code: string): Club | null => {
    return clubs.find(c => c.code === code) || null;
  };

  const handleGetClubTeams = (clubId: string): Team[] => {
    return teams.filter(t => t.clubId === clubId);
  };

  const handleJoinTeam = (clubId: string, teamId: string) => {
    if (!currentUser) return;
    const updatedUser = { ...currentUser, clubId, teamId };
    updateUser(updatedUser);
  };

  const handleAddTeam = (name: string) => {
    if (!currentClub) return;
    const newTeam: Team = {
      id: Math.random().toString(36).substr(2, 9),
      clubId: currentClub.id,
      name
    };
    setTeams([...teams, newTeam]);
  };

  const handleDeleteTeam = (id: string) => {
    setTeams(teams.filter(t => t.id !== id));
  };

  const updateUser = (updatedUser: User) => {
    setUsers(users.map(u => u.id === updatedUser.id ? updatedUser : u));
    setCurrentUser(updatedUser);
  };

  // --- Data Actions ---
  const handleAddEvent = (event: Omit<TeamEvent, 'clubId'>) => {
    if (!currentClub) return;
    const eventWithClub = { ...event, clubId: currentClub.id };
    setEvents([...events, eventWithClub]);
  };

  const handleDeleteEvent = (id: string) => {
    setEvents(events.filter(e => e.id !== id));
    setAttendance(attendance.filter(a => a.eventId !== id));
  };

  const handleVote = (eventId: string, status: AttendanceStatus) => {
    if (!currentUser) return;
    setAttendance(prev => {
      const filtered = prev.filter(a => !(a.eventId === eventId && a.userId === currentUser.id));
      return [...filtered, { eventId, userId: currentUser.id, status }];
    });
  };

  const handleAddFine = (fine: Omit<Fine, 'clubId'>) => {
    if (!currentClub) return;
    const fineWithClub = { ...fine, clubId: currentClub.id };
    setFines([fineWithClub, ...fines]);
  };

  const handlePayFine = (id: string) => {
    setFines(fines.map(f => f.id === id ? { ...f, isPaid: true } : f));
  };

  const handleDeleteFine = (id: string) => {
    setFines(fines.filter(f => f.id !== id));
  };

  // --- Render Logic ---

  if (!currentUser) {
    return (
      <Auth 
        onLogin={handleLogin} 
        onSignup={handleSignup} 
        isLoading={isLoading} 
        error={authError}
      />
    );
  }

  if (!currentUser.clubId || !currentUser.teamId) {
    return (
      <ClubOnboarding 
        user={currentUser}
        onValidateCode={handleValidateClubCode}
        onGetTeams={handleGetClubTeams}
        onCreateClub={handleCreateClub}
        onJoinTeam={handleJoinTeam}
        onLogout={handleLogout}
        error={authError}
      />
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard 
            events={clubEvents}
            attendance={clubAttendance}
            fines={clubFines}
            users={clubUsers}
            currentUser={currentUser}
          />
        );
      case 'schedule':
        return (
          <ScheduleView 
            events={clubEvents}
            teams={clubTeams}
            users={clubUsers}
            attendance={clubAttendance}
            currentUser={currentUser}
            onAddEvent={handleAddEvent}
            onDeleteEvent={handleDeleteEvent}
            onVote={handleVote}
          />
        );
      case 'fines':
        return (
          <FineManager 
            fines={clubFines}
            users={clubUsers}
            currentUser={currentUser}
            onAddFine={handleAddFine}
            onPayFine={handlePayFine}
            onDeleteFine={handleDeleteFine}
          />
        );
      case 'teams':
        return (
          <TeamManager 
             teams={clubTeams}
             users={clubUsers}
             onAddTeam={handleAddTeam}
             onDeleteTeam={handleDeleteTeam}
          />
        );
      default:
        return <div>Not Found</div>;
    }
  };

  return (
    <Layout 
      activeTab={activeTab} 
      onTabChange={setActiveTab} 
      currentUser={currentUser}
      currentClub={currentClub}
      onLogout={handleLogout}
    >
      {renderContent()}
    </Layout>
  );
}

export default App;