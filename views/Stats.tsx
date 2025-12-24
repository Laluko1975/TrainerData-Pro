
import React, { useState, useMemo } from 'react';
import { loadData } from '../utils';
import { TeamData, Player, TrainingAttendanceStatus, Match } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';

type Tab = 'matches' | 'trainings';

export const Stats: React.FC = () => {
  const [data] = useState<TeamData>(loadData());
  const [activeTab, setActiveTab] = useState<Tab>('matches');

  const COLORS = ['#2563eb', '#f59e0b', '#fbbf24', '#38bdf8', '#22c55e', '#ef4444'];
  const STATUS_LABELS: Record<TrainingAttendanceStatus, string> = {
    'Aanwezig': 'Aanwezig',
    'Blessure': 'Blessure',
    'Ziekte': 'Ziekte',
    'School': 'School',
    'Ander team': 'Ander team',
    'Afwezig': 'Afwezig'
  };

  const validTrainings = useMemo(() => data.trainings.filter(t => !t.isCanceled), [data.trainings]);
  const validMatches = useMemo(() => data.matches.filter(m => !m.isCanceled), [data.matches]);

  const playerStats = useMemo(() => {
    return data.players.map(player => {
      const goals = validMatches.reduce((sum, m) => sum + m.goals.filter(g => g.scorerId === player.id).length, 0);
      const assists = validMatches.reduce((sum, m) => sum + m.goals.filter(g => g.assistId === player.id).length, 0);
      
      let yellowCards = 0;
      let redCards = 0;
      let yellowRedCards = 0;
      let totalMinutes = 0;

      validMatches.forEach(m => {
        const playerCards = (m.cards || []).filter(c => c.playerId === player.id);
        const yellowCount = playerCards.filter(c => c.type === 'yellow').length;
        const redCount = playerCards.filter(c => c.type === 'red').length;
        if (yellowCount >= 2) yellowRedCards += 1;
        else if (yellowCount === 1) yellowCards += 1;
        redCards += redCount;

        const lineup = m.lineup || [];
        const duration = m.duration || 90;
        const subs = (m.substitutions || []).sort((a, b) => a.minute - b.minute);
        
        let onFieldMinute: number | null = lineup.includes(player.id) ? 0 : null;
        let matchMinutes = 0;

        subs.forEach(s => {
          if (s.playerInId === player.id) {
            onFieldMinute = s.minute;
          } else if (s.playerOutId === player.id && onFieldMinute !== null) {
            matchMinutes += (s.minute - onFieldMinute);
            onFieldMinute = null;
          }
        });

        if (onFieldMinute !== null) {
          matchMinutes += (duration - onFieldMinute);
        }
        totalMinutes += Math.max(0, matchMinutes);
      });
      
      const starts = validMatches.filter(m => m.lineup && m.lineup.includes(player.id)).length;
      
      const trainingAttendanceCount = validTrainings.filter(t => t.attendance[player.id] === 'Aanwezig').length;
      const trainingInjuryCount = validTrainings.filter(t => t.attendance[player.id] === 'Blessure').length;
      const trainingSickCount = validTrainings.filter(t => t.attendance[player.id] === 'Ziekte').length;
      const trainingSchoolCount = validTrainings.filter(t => t.attendance[player.id] === 'School').length;
      const trainingOtherTeamCount = validTrainings.filter(t => t.attendance[player.id] === 'Ander team').length;
      const trainingAbsentCount = validTrainings.filter(t => t.attendance[player.id] === 'Afwezig').length;
      const trainingRate = validTrainings.length ? Math.round((trainingAttendanceCount / validTrainings.length) * 100) : 0;

      return {
        id: player.id,
        name: player.name,
        number: player.number,
        goals,
        assists,
        yellowCards,
        redCards,
        yellowRedCards,
        minutes: totalMinutes,
        starts,
        trainingRate,
        trainingAttendanceCount,
        trainingInjuryCount,
        trainingSickCount,
        trainingSchoolCount,
        trainingOtherTeamCount,
        trainingAbsentCount,
        totalPoints: goals + assists
      };
    });
  }, [data.players, validMatches, validTrainings]);

  const matchStats = useMemo(() => {
    const finishedMatches = validMatches.filter(m => m.isFinished);
    const wins = finishedMatches.filter(m => m.ourScore > m.opponentScore).length;
    const draws = finishedMatches.filter(m => m.ourScore === m.opponentScore).length;
    const losses = finishedMatches.filter(m => m.ourScore < m.opponentScore).length;
    const totalGoalsScored = finishedMatches.reduce((sum, m) => sum + m.ourScore, 0);
    const totalGoalsConceded = finishedMatches.reduce((sum, m) => sum + m.opponentScore, 0);
    const totalYellow = finishedMatches.reduce((sum, m) => sum + (m.cards || []).filter(c => c.type === 'yellow').length, 0);
    const totalRed = finishedMatches.reduce((sum, m) => sum + (m.cards || []).filter(c => c.type === 'red').length, 0);

    return { wins, draws, losses, totalGoalsScored, totalGoalsConceded, totalYellow, totalRed };
  }, [validMatches]);

  const trainingOverview = useMemo(() => {
    const allAttendance = validTrainings.flatMap(t => Object.values(t.attendance));
    const counts = allAttendance.reduce((acc, status) => {
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(counts).map(([name, value]) => ({
      name: STATUS_LABELS[name as TrainingAttendanceStatus] || name,
      value
    }));
  }, [validTrainings]);

  const renderMatchTab = () => (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold mb-4 italic uppercase tracking-tighter">Topscorers</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[...playerStats].sort((a, b) => b.goals - a.goals).slice(0, 5)} layout="vertical">
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 12, fontWeight: 'bold' }} />
                <Tooltip cursor={{ fill: '#f8fafc' }} />
                <Bar dataKey="goals" fill="#2563eb" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold mb-4 italic uppercase tracking-tighter">Assists Koning</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[...playerStats].sort((a, b) => b.assists - a.assists).slice(0, 5)} layout="vertical">
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 12, fontWeight: 'bold' }} />
                <Tooltip cursor={{ fill: '#f8fafc' }} />
                <Bar dataKey="assists" fill="#10b981" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-center">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Gewonnen</p>
          <p className="text-4xl font-black text-emerald-500">{matchStats.wins}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-center">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Gelijk</p>
          <p className="text-4xl font-black text-amber-500">{matchStats.draws}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-center">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Verloren</p>
          <p className="text-4xl font-black text-red-500">{matchStats.losses}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-black text-slate-900 mb-6 text-center italic uppercase tracking-tighter">Doelpuntensaldo</h3>
          <div className="flex items-center justify-around">
            <div className="text-center">
              <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Voor</p>
              <p className="text-5xl font-black text-blue-600">{matchStats.totalGoalsScored}</p>
            </div>
            <div className="text-center">
              <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Tegen</p>
              <p className="text-5xl font-black text-red-400">{matchStats.totalGoalsConceded}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-black text-slate-900 mb-6 text-center italic uppercase tracking-tighter">Team Discipline Totaal</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-6 bg-amber-50 rounded-2xl border-2 border-amber-100 text-center transition-all hover:bg-amber-100">
              <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-1">Totaal Geel</p>
              <p className="text-4xl font-black text-amber-600">{matchStats.totalYellow}</p>
            </div>
            <div className="p-6 bg-red-50 rounded-2xl border-2 border-red-100 text-center transition-all hover:bg-red-100">
              <p className="text-[10px] font-black text-red-600 uppercase tracking-widest mb-1">Totaal Rood</p>
              <p className="text-4xl font-black text-red-600">{matchStats.totalRed}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-slate-100 bg-slate-50/50">
          <h3 className="text-xl font-black italic uppercase tracking-tighter">Individuele wedstrijdstatistieken</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Speler</th>
                <th className="px-6 py-4 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">Minuten</th>
                <th className="px-6 py-4 text-center text-[10px] font-black text-slate-800 uppercase tracking-widest bg-blue-50/50">Basis</th>
                <th className="px-6 py-4 text-center text-[10px] font-black text-blue-600 uppercase tracking-widest">Goals</th>
                <th className="px-6 py-4 text-center text-[10px] font-black text-emerald-600 uppercase tracking-widest">Assists</th>
                <th className="px-6 py-4 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">Geel</th>
                <th className="px-6 py-4 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">Rood</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {playerStats.sort((a, b) => b.totalPoints - a.totalPoints || b.minutes - a.minutes).map(p => (
                <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <span className="w-6 text-xs font-bold text-slate-400">{p.number}</span>
                      <span className="font-bold text-slate-900">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center font-bold text-slate-600">{p.minutes}'</td>
                  <td className="px-6 py-4 text-center font-black text-slate-900 bg-blue-50/20">{p.starts}</td>
                  <td className="px-6 py-4 text-center font-black text-blue-600">{p.goals}</td>
                  <td className="px-6 py-4 text-center font-black text-emerald-600">{p.assists}</td>
                  <td className="px-6 py-4 text-center font-bold text-amber-500">{p.yellowCards || '-'}</td>
                  <td className="px-6 py-4 text-center font-bold text-red-600">{(p.redCards + p.yellowRedCards) || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderTrainingTab = () => (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold mb-6 text-center italic uppercase tracking-tighter">Aanwezigheid Verdeling</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={trainingOverview} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
                  {trainingOverview.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold mb-6 italic uppercase tracking-tighter">Trainingsopkomst (Top 5)</h3>
          <div className="space-y-4">
            {playerStats.sort((a, b) => b.trainingRate - a.trainingRate).slice(0, 5).map((p, i) => (
              <div key={p.id} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-100 transition-all hover:bg-white hover:border-blue-200 hover:shadow-sm">
                <span className="font-black text-slate-800 uppercase tracking-tighter text-sm">{p.name}</span>
                <span className="text-sm font-black text-blue-600">{p.trainingRate}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-slate-100 bg-slate-50/50">
          <h3 className="text-xl font-black italic uppercase tracking-tighter">Individuele Trainingsopkomst</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Speler</th>
                <th className="px-6 py-4 text-center text-[10px] font-black text-slate-800 uppercase tracking-widest">Aanwezig</th>
                <th className="px-6 py-4 text-center text-[10px] font-black text-orange-600 uppercase tracking-widest">Blessure</th>
                <th className="px-6 py-4 text-center text-[10px] font-black text-amber-500 uppercase tracking-widest">Ziekte</th>
                <th className="px-6 py-4 text-center text-[10px] font-black text-sky-500 uppercase tracking-widest">School</th>
                <th className="px-6 py-4 text-center text-[10px] font-black text-green-600 uppercase tracking-widest">Ander team</th>
                <th className="px-6 py-4 text-center text-[10px] font-black text-red-500 uppercase tracking-widest">Afwezig</th>
                <th className="px-6 py-4 text-center text-[10px] font-black text-blue-600 uppercase tracking-widest">Percentage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {playerStats.sort((a, b) => b.trainingRate - a.trainingRate).map(p => (
                <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="font-bold text-slate-900">{p.name}</span>
                  </td>
                  <td className="px-6 py-4 text-center font-black text-slate-800">{p.trainingAttendanceCount}</td>
                  <td className="px-6 py-4 text-center font-bold text-orange-600">{p.trainingInjuryCount || '-'}</td>
                  <td className="px-6 py-4 text-center font-bold text-amber-500">{p.trainingSickCount || '-'}</td>
                  <td className="px-6 py-4 text-center font-bold text-sky-500">{p.trainingSchoolCount || '-'}</td>
                  <td className="px-6 py-4 text-center font-bold text-green-600">{p.trainingOtherTeamCount || '-'}</td>
                  <td className="px-6 py-4 text-center font-bold text-red-500">{p.trainingAbsentCount || '-'}</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-tighter ${p.trainingRate >= 80 ? 'bg-emerald-100 text-emerald-700' : p.trainingRate >= 50 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>
                      {p.trainingRate}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <h2 className="text-3xl font-black text-slate-900 tracking-tight uppercase italic">Statistieken</h2>
        <div className="flex bg-white p-1 rounded-2xl border border-slate-200 shadow-sm">
          {(['matches', 'trainings'] as Tab[]).map(t => (
            <button key={t} onClick={() => setActiveTab(t)} className={`px-6 py-2 rounded-xl text-xs font-black uppercase transition-all ${activeTab === t ? 'bg-blue-600 text-white' : 'text-slate-500'}`}>
              {t === 'matches' ? '⚽ Wedstrijden' : '🏃 Trainingen'}
            </button>
          ))}
        </div>
      </header>
      {activeTab === 'matches' && renderMatchTab()}
      {activeTab === 'trainings' && renderTrainingTab()}
    </div>
  );
};
