
export interface Player {
  id: string;
  name: string;
  number: number;
  position: string;
}

export interface Goal {
  id: string;
  minute: number;
  half: 1 | 2;
  scorerId: string;
  assistId?: string;
}

export interface OpponentGoal {
  id: string;
  minute: number;
  half: 1 | 2;
}

export interface Card {
  id: string;
  type: 'yellow' | 'red';
  half: 1 | 2;
  playerId: string;
  minute: number;
}

export interface Substitution {
  id: string;
  playerInId: string;
  playerOutId: string;
  minute: number;
  half: 1 | 2;
}

export type MatchAttendanceStatus = 'Aanwezig' | 'Te laat' | 'Blessure' | 'Ziek' | 'Ander team' | 'Afwezig';

export interface Match {
  id: string;
  opponent: string;
  date: string;
  isHome: boolean;
  isFinished: boolean;
  isCanceled?: boolean;
  ourScore: number;
  opponentScore: number;
  attendance: Record<string, MatchAttendanceStatus>;
  goals: Goal[];
  opponentGoalDetails: OpponentGoal[];
  cards: Card[];
  substitutions?: Substitution[];
  duration: number; // Totaal geplande minuten
  lineup?: string[]; // Array van 11 player IDs
  formation?: string; // Bijv. '4-3-3', '4-4-2', etc.
}

export type TrainingAttendanceStatus = 'Aanwezig' | 'Blessure' | 'Ziekte' | 'School' | 'Ander team' | 'Afwezig';

export interface Training {
  id: string;
  date: string;
  attendance: Record<string, TrainingAttendanceStatus>;
  isCanceled?: boolean;
}

export interface TeamData {
  id: string;
  teamName: string;
  coachName: string;
  defaultMatchDuration: number;
  players: Player[];
  matches: Match[];
  trainings: Training[];
}

export interface RootData {
  activeTeamId: string;
  teams: TeamData[];
}
