
import React, { useState, useEffect } from 'react';
import { loadData, formatDate } from '../utils';
import { TeamData } from '../types';
import { Link } from 'react-router-dom';

export const Dashboard: React.FC = () => {
  const [data, setData] = useState<TeamData>(loadData());

  useEffect(() => {
    setData(loadData());
  }, []);

  const totalPlayers = data.players.length;
  const totalMatches = data.matches.length;
  const totalTrainings = data.trainings.length;
  const lastMatch = data.matches[data.matches.length - 1];
  
  const isTeamSetup = data.teamName && data.teamName !== 'Mijn Voetbalteam';

  // Bepaal de volgorde voor de weergave van de laatste wedstrijd
  const leftTeamName = lastMatch?.isHome ? data.teamName : lastMatch?.opponent;
  const rightTeamName = lastMatch?.isHome ? lastMatch?.opponent : data.teamName;
  const leftScore = lastMatch?.isHome ? lastMatch?.ourScore : lastMatch?.opponentScore;
  const rightScore = lastMatch?.isHome ? lastMatch?.opponentScore : lastMatch?.ourScore;

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tight uppercase italic leading-none">
            {data.coachName ? `Hallo, ${data.coachName}` : 'Welkom Trainer'}
          </h2>
          <p className="text-slate-500 font-medium mt-2 flex items-center">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 mr-2"></span>
            Actief Team: <span className="text-blue-600 font-bold ml-1">{data.teamName}</span>
          </p>
        </div>
        {!isTeamSetup && (
          <Link to="/settings" className="bg-amber-100 text-amber-700 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-tighter animate-pulse">
            ⚠️ Configureer je team
          </Link>
        )}
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="group bg-white p-8 rounded-3xl shadow-sm border border-slate-100 hover:border-blue-200 transition-all hover:shadow-xl hover:shadow-blue-50">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Selectie</p>
          <div className="flex items-end justify-between mt-2">
            <p className="text-5xl font-black text-slate-900">{totalPlayers}</p>
            <span className="text-2xl opacity-20 group-hover:opacity-100 transition-opacity">👥</span>
          </div>
        </div>
        <div className="group bg-white p-8 rounded-3xl shadow-sm border border-slate-100 hover:border-blue-200 transition-all hover:shadow-xl hover:shadow-blue-50">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Wedstrijden</p>
          <div className="flex items-end justify-between mt-2">
            <p className="text-5xl font-black text-slate-900">{totalMatches}</p>
            <span className="text-2xl opacity-20 group-hover:opacity-100 transition-opacity">⚽</span>
          </div>
        </div>
        <div className="group bg-white p-8 rounded-3xl shadow-sm border border-slate-100 hover:border-blue-200 transition-all hover:shadow-xl hover:shadow-blue-50">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Trainingen</p>
          <div className="flex items-end justify-between mt-2">
            <p className="text-5xl font-black text-slate-900">{totalTrainings}</p>
            <span className="text-2xl opacity-20 group-hover:opacity-100 transition-opacity">🏃</span>
          </div>
        </div>
      </div>

      {lastMatch && (
        <div className="bg-slate-900 rounded-[2.5rem] shadow-2xl p-10 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10 text-9xl font-black italic">SCORE</div>
          <div className="relative z-10">
            <h3 className="text-xs font-black text-blue-400 uppercase tracking-[0.3em] mb-8 border-b border-white/10 pb-4">Laatste Resultaat</h3>
            <div className="flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="text-center flex-1 w-full overflow-hidden">
                <p className="text-xl font-black tracking-tight uppercase truncate">{leftTeamName}</p>
                <p className="text-8xl font-black mt-4 tabular-nums text-blue-500">{leftScore}</p>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-xs font-black text-white/40">VS</div>
              </div>
              <div className="text-center flex-1 w-full overflow-hidden">
                <p className="text-xl font-black tracking-tight uppercase truncate">{rightTeamName}</p>
                <p className="text-8xl font-black mt-4 tabular-nums text-slate-400">{rightScore}</p>
              </div>
            </div>
            <div className="mt-10 pt-6 border-t border-white/5 text-center">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{formatDate(lastMatch.date)}</p>
            </div>
          </div>
        </div>
      )}

      {!lastMatch && (
        <div className="bg-white p-12 text-center rounded-[2.5rem] border-4 border-dashed border-slate-100 flex flex-col items-center">
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center text-4xl mb-6 shadow-inner">👟</div>
          <h3 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter">Klaar voor de aftrap?</h3>
          <p className="text-slate-500 mt-2 font-medium max-w-xs">Start met het toevoegen van spelers en plan je eerste wedstrijd of training.</p>
          <div className="mt-8 flex gap-4">
            <Link to="/team" className="bg-blue-600 text-white px-6 py-3 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-blue-700 transition-colors">
              + Spelers
            </Link>
            <Link to="/matches" className="bg-slate-900 text-white px-6 py-3 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-slate-800 transition-colors">
              + Match
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
