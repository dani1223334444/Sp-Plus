export enum UserRole {
  COACH = 'COACH',
  PLAYER = 'PLAYER',
  PARENT = 'PARENT'
}

export enum EventType {
  TRAINING = 'TRAINING',
  MATCH = 'MATCH',
  SOCIAL = 'SOCIAL'
}

export enum AttendanceStatus {
  UNKNOWN = 'UNKNOWN',
  YES = 'YES',
  NO = 'NO',
  MAYBE = 'MAYBE'
}

export interface Club {
  id: string;
  name: string;
  code: string; // Unique code for players to join
  adminId: string;
  logo?: string;
}

export interface Team {
  id: string;
  clubId: string;
  name: string; // e.g. "U10", "First Team"
}

export interface User {
  id: string;
  email: string;
  password?: string;
  name: string;
  role: UserRole;
  avatar: string;
  position?: string;
  number?: number;
  clubId?: string; // Links user to a club
  teamId?: string; // Links user to a specific team (U10, etc.)
  childName?: string; // For parents
}

export interface TeamEvent {
  id: string;
  clubId: string; 
  teamId: string; // Events belong to a specific team
  title: string;
  type: EventType;
  date: string; // ISO string
  location: string;
  description?: string;
}

export interface AttendanceRecord {
  eventId: string;
  userId: string;
  status: AttendanceStatus;
}

export interface Fine {
  id: string;
  clubId: string;
  userId: string;
  amount: number;
  reason: string;
  date: string;
  isPaid: boolean;
}