import { User, UserRole, TeamEvent, EventType, AttendanceRecord, Fine, AttendanceStatus, Club, Team } from './types';

export const INITIAL_CLUBS: Club[] = [
  { id: 'c1', name: 'FC Demo United', code: 'DEMO123', adminId: 'u1', logo: '⚽' }
];

export const INITIAL_TEAMS: Team[] = [
  { id: 't1', clubId: 'c1', name: 'First Team' },
  { id: 't2', clubId: 'c1', name: 'U12 Academy' }
];

export const MOCK_USERS: User[] = [
  { id: 'u1', email: 'coach@demo.com', password: 'password', name: 'Coach Carter', role: UserRole.COACH, avatar: 'https://picsum.photos/seed/coach/100/100', clubId: 'c1' },
  { id: 'u2', email: 'leo@demo.com', password: 'password', name: 'Leo Messi', role: UserRole.PLAYER, avatar: 'https://picsum.photos/seed/leo/100/100', position: 'FW', number: 10, clubId: 'c1', teamId: 't1' },
  { id: 'u3', email: 'cr7@demo.com', password: 'password', name: 'Cristiano', role: UserRole.PLAYER, avatar: 'https://picsum.photos/seed/cris/100/100', position: 'FW', number: 7, clubId: 'c1', teamId: 't1' },
  { id: 'u4', email: 'vvd@demo.com', password: 'password', name: 'Virgil', role: UserRole.PLAYER, avatar: 'https://picsum.photos/seed/virg/100/100', position: 'CB', number: 4, clubId: 'c1', teamId: 't1' },
  { id: 'u5', email: 'kid@demo.com', password: 'password', name: 'Timmy Turner', role: UserRole.PLAYER, avatar: 'https://picsum.photos/seed/timmy/100/100', position: 'MF', number: 8, clubId: 'c1', teamId: 't2' },
  { id: 'u6', email: 'mom@demo.com', password: 'password', name: 'Mrs. Turner', role: UserRole.PARENT, avatar: 'https://picsum.photos/seed/mom/100/100', clubId: 'c1', teamId: 't2', childName: 'Timmy' },
];

export const INITIAL_EVENTS: TeamEvent[] = [
  {
    id: 'e1',
    clubId: 'c1',
    teamId: 't1',
    title: 'First Team Training',
    type: EventType.TRAINING,
    date: new Date(Date.now() + 86400000).toISOString(),
    location: 'Main Pitch',
    description: 'Focus on defensive transitions.'
  },
  {
    id: 'e2',
    clubId: 'c1',
    teamId: 't1',
    title: 'League Match vs. Tigers',
    type: EventType.MATCH,
    date: new Date(Date.now() + 172800000).toISOString(),
    location: 'City Stadium',
    description: 'Away game. Bus leaves at 14:00.'
  },
  {
    id: 'e3',
    clubId: 'c1',
    teamId: 't2',
    title: 'U12 Practice',
    type: EventType.TRAINING,
    date: new Date(Date.now() + 90000000).toISOString(),
    location: 'Academy Field',
    description: 'Passing drills and mini-games.'
  }
];

export const INITIAL_ATTENDANCE: AttendanceRecord[] = [
  { eventId: 'e1', userId: 'u2', status: AttendanceStatus.YES },
  { eventId: 'e1', userId: 'u3', status: AttendanceStatus.NO },
  { eventId: 'e2', userId: 'u2', status: AttendanceStatus.YES },
  { eventId: 'e2', userId: 'u3', status: AttendanceStatus.YES },
  { eventId: 'e2', userId: 'u4', status: AttendanceStatus.YES },
];

export const INITIAL_FINES: Fine[] = [
  { id: 'f1', clubId: 'c1', userId: 'u3', amount: 50, reason: 'Late to training', date: new Date(Date.now() - 604800000).toISOString(), isPaid: false },
  { id: 'f2', clubId: 'c1', userId: 'u4', amount: 20, reason: 'Forgot shin guards', date: new Date(Date.now() - 1209600000).toISOString(), isPaid: true },
];