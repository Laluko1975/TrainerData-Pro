
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { loadData, saveData, formatDate } from '../utils';
import { TeamData, Match } from '../types';

export const Matches: React.FC = () => {
  const [data, setData] = useState<TeamData>(loadData());
  const [isAdding, setIsAdding] = useState(false);
  const [newMatch, setNewMatch] = useState<Partial<Match>>({
    opponent: '',
    date: new Date().toISOString().split('T')[0],
    isHome: true,
    duration: data.defaultMatchDuration || 90
  });

  const addMatch = (e: React.FormEvent) => {
    e.preventDefault();
    const match: Match = {
      id: Math.random().toString(36).substr(2, 9),
      opponent: newMatch.opponent || 'Onbekende Tegenstander',
      date: newMatch.date || new Date().toISOString(),
      isHome: newMatch.isHome ?? true,
      isFinished: false,
      isCanceled: false,
      ourScore: 0,
      opponentScore: 0,
      attendance: {},
      goals: [],
      opponentGoalDetails: [],
      cards: [],
      duration: newMatch.duration || data.defaultMatchDuration || 90
    };

    const newData = { ...data, matches: [...data.matches, match] };
    setData(newData);
    saveData(newData);
    setIsAdding(false);
    setNewMatch({ 
      opponent: '', 
      date: new Date().toISOString().split('T')[0], 
      isHome: true, 
      duration: data.defaultMatchDuration || 90 
    });
  };

  const toggleCancel = (e: React.MouseEvent, matchId: string) => {
    e.preventDefault();
    e.stopPropagation();
    const match = data.matches.find(m => m.id === matchId);
    if (!match) return;

    const status = match.isCanceled ? 'hervatten' : 'afgelasten';
    if (window.confirm(`Weet je zeker dat je de wedstrijd tegen ${match.opponent} wilt ${status}?`)) {
      const newData = {
        ...data,
        matches: data.matches.map(m => 
          m.id === matchId ? { ...m, isCanceled: !m.isCanceled } : m
        )
      };
      setData(newData);
      saveData(newData);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-slate-900">Wedstrijden</h2>
        <button
          onClick={() => setIsAdding(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-md"
        >
          + Nieuwe Wedstrijd
        </button>
      </div>

      {isAdding && (
        <form onSubmit={addMatch} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">Tegenstander</label>
              <input
                autoFocus
                type="text"
                required
                placeholder="Naam tegenstander"
                className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-slate-50 p-2 border"
                value={newMatch.opponent}
                onChange={e => setNewMatch({ ...newMatch, opponent: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Datum</label>
              <input
                type="date"
                required
                className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-slate-50 p-2 border"
                value={newMatch.date}
                onChange={e => setNewMatch({ ...newMatch, date: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Wedstrijdduur (min)</label>
              <input
                type="number"
                required
                className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-slate-50 p-2 border"
                value={newMatch.duration}
                onChange={e => setNewMatch({ ...newMatch, duration: parseInt(e.target.value) || 90 })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Locatie</label>
              <div className="mt-1 flex gap-2">
                <button
                  type="button"
                  onClick={() => setNewMatch({ ...newMatch, isHome: true })}
                  className={`flex-1 py-2 rounded-md border text-sm font-medium transition-all ${newMatch.isHome ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 border-slate-200 text-slate-600'}`}
                >
                  Thuis
                </button>
                <button
                  type="button"
                  onClick={() => setNewMatch({ ...newMatch, isHome: false })}
                  className={`flex-1 py-2 rounded-md border text-sm font-medium transition-all ${!newMatch.isHome ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 border-slate-200 text-slate-600'}`}
                >
                  Uit
                </button>
              </div>
            </div>
          </div>
          <div className="flex justify-end space-x-2">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="px-4 py-2 text-slate-600 hover:text-slate-800"
            >
              Annuleren
            </button>
            <button
              type="submit"
              className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium"
            >
              Opslaan
            </button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {data.matches.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-2xl border border-slate-200">
            <p className="text-slate-500">Geen wedstrijden gepland.</p>
          </div>
        ) : (
          data.matches.slice().reverse().map((match) => (
            <Link
              key={match.id}
              to={`/matches/${match.id}`}
              className={`block bg-white p-6 rounded-xl shadow-sm border transition-all group relative overflow-hidden ${match.isCanceled ? 'opacity-70 border-red-200 bg-red-50/10' : 'hover:border-blue-300 border-slate-200'}`}
            >
              {match.isCanceled && (
                <div className="absolute top-0 right-0 p-1 bg-red-600 text-white text-[8px] font-black uppercase tracking-tighter px-3">
                  AFGELAST
                </div>
              )}
              
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center space-x-4">
                  {match.opponent && (
                    <img 
                      src={`https://api.dicebear.com/7.x/initials/svg?seed=${match.opponent}&backgroundColor=2563eb`} 
                      alt="Logo" 
                      className={`w-12 h-12 rounded-full border border-slate-100 shadow-sm ${match.isCanceled ? 'grayscale' : ''}`}
                    />
                  )}
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{formatDate(match.date)}</p>
                    <h3 className={`text-xl font-bold transition-colors ${match.isCanceled ? 'text-red-900 line-through' : 'text-slate-900 group-hover:text-blue-600'}`}>
                      {match.isHome ? `${data.teamName} vs ${match.opponent}` : `${match.opponent} vs ${data.teamName}`}
                    </h3>
                  </div>
                </div>
                
                <div className="flex items-center space-x-4 md:space-x-8">
                  {!match.isCanceled && (
                    <div className="text-center hidden sm:block">
                      <span className="text-[10px] text-slate-400 block mb-0.5 uppercase font-bold">Score</span>
                      <span className="text-xl font-black text-slate-900">
                        {match.isHome ? `${match.ourScore} - ${match.opponentScore}` : `${match.opponentScore} - ${match.ourScore}`}
                      </span>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-3">
                    <button
                      onClick={(e) => toggleCancel(e, match.id)}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all border ${match.isCanceled ? 'bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-200' : 'bg-red-50 text-red-600 border-red-100 hover:bg-red-100'}`}
                    >
                      {match.isCanceled ? '🔄 Hervatten' : '🚫 Afgelasten'}
                    </button>
                    
                    <div className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase ${match.isFinished ? 'bg-slate-100 text-slate-500' : 'bg-blue-100 text-blue-700'}`}>
                      {match.isFinished ? 'Afgelopen' : 'Details'}
                    </div>
                    
                    <div className="text-slate-300 group-hover:text-blue-500 transition-colors text-xl">
                      →
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
};
