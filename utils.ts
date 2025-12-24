
import { TeamData, RootData } from './types';

const STORAGE_KEY = 'teammanager_data_v1';

export const createNewTeamData = (name: string = 'Mijn Voetbalteam', coach: string = 'Trainer', duration: number = 90): TeamData => ({
  id: Math.random().toString(36).substr(2, 9),
  teamName: name,
  coachName: coach,
  defaultMatchDuration: duration,
  players: [],
  matches: [],
  trainings: []
});

export const initialData: TeamData = createNewTeamData();

export const loadRootData = (): RootData => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return { activeTeamId: initialData.id, teams: [initialData] };
  
  try {
    const parsed = JSON.parse(stored);
    
    // Migratie van oud enkel-team formaat naar nieuw RootData formaat
    if (!parsed.teams) {
      const migratedTeam: TeamData = {
        ...initialData,
        ...parsed,
        id: parsed.id || 'migrated-default',
        defaultMatchDuration: parsed.defaultMatchDuration || 90
      };
      return { activeTeamId: migratedTeam.id, teams: [migratedTeam] };
    }

    // Zorg dat elk team een defaultMatchDuration heeft als die ontbreekt (oudere versies)
    const teamsWithDuration = parsed.teams.map((t: any) => ({
      ...t,
      defaultMatchDuration: t.defaultMatchDuration || 90
    }));
    
    return { ...parsed, teams: teamsWithDuration } as RootData;
  } catch (e) {
    return { activeTeamId: initialData.id, teams: [initialData] };
  }
};

export const saveRootData = (data: RootData) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

// Bestaande loadData en saveData functies die nu op het actieve team werken
export const loadData = (): TeamData => {
  const root = loadRootData();
  return root.teams.find(t => t.id === root.activeTeamId) || root.teams[0];
};

export const saveData = (activeTeam: TeamData) => {
  const root = loadRootData();
  root.teams = root.teams.map(t => t.id === activeTeam.id ? activeTeam : t);
  saveRootData(root);
};

export const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString('nl-NL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
};
