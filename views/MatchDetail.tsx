
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { loadData, saveData } from '../utils';
import { TeamData, Match, Player, Goal, OpponentGoal, Card, Substitution, MatchAttendanceStatus } from '../types';

type MatchTab = 'live' | 'lineup' | 'attendance';

interface FormationConfig {
  name: string;
  labels: string[];
  spots: { top: string; left: string }[];
}

const FORMATIONS: Record<string, FormationConfig> = {
  '4-3-3-PNA': {
    name: '1-4-3-3 (Punt naar achteren)',
    labels: ['K', 'LB', 'CVL', 'CVR', 'RB', 'CVM', 'ML', 'MR', 'LVA', 'SP', 'RVA'],
    spots: [
      { top: '90%', left: '50%' },
      { top: '72%', left: '15%' }, { top: '75%', left: '38%' }, { top: '75%', left: '62%' }, { top: '72%', left: '85%' },
      { top: '55%', left: '50%' }, { top: '50%', left: '25%' }, { top: '50%', left: '75%' },
      { top: '25%', left: '20%' }, { top: '15%', left: '50%' }, { top: '25%', left: '80%' }
    ]
  },
  '4-3-3-PNV': {
    name: '1-4-3-3 (Punt naar voren)',
    labels: ['K', 'LB', 'CVL', 'CVR', 'RB', 'ML', 'MR', 'AM', 'LVA', 'SP', 'RVA'],
    spots: [
      { top: '90%', left: '50%' },
      { top: '72%', left: '15%' }, { top: '75%', left: '38%' }, { top: '75%', left: '62%' }, { top: '72%', left: '85%' },
      { top: '50%', left: '30%' }, { top: '50%', left: '70%' }, { top: '38%', left: '50%' },
      { top: '22%', left: '20%' }, { top: '15%', left: '50%' }, { top: '22%', left: '80%' }
    ]
  },
  '4-4-2': {
    name: '1-4-4-2',
    labels: ['K', 'LB', 'CVL', 'CVR', 'RB', 'LM', 'CML', 'CMR', 'RM', 'SPL', 'SPR'],
    spots: [
      { top: '90%', left: '50%' },
      { top: '72%', left: '15%' }, { top: '75%', left: '38%' }, { top: '75%', left: '62%' }, { top: '72%', left: '85%' },
      { top: '48%', left: '15%' }, { top: '52%', left: '40%' }, { top: '52%', left: '60%' }, { top: '48%', left: '85%' },
      { top: '20%', left: '35%' }, { top: '20%', left: '65%' }
    ]
  },
  '5-3-2': {
    name: '1-5-3-2',
    labels: ['K', 'LVB', 'CVL', 'CVM', 'CVR', 'RVB', 'ML', 'MC', 'MR', 'SPL', 'SPR'],
    spots: [
      { top: '90%', left: '50%' },
      { top: '78%', left: '12%' }, { top: '80%', left: '31%' }, { top: '82%', left: '50%' }, { top: '80%', left: '69%' }, { top: '78%', left: '88%' },
      { top: '55%', left: '25%' }, { top: '58%', left: '50%' }, { top: '55%', left: '75%' },
      { top: '20%', left: '35%' }, { top: '20%', left: '65%' }
    ]
  }
};

const MATCH_STATUS_CONFIG: Record<MatchAttendanceStatus, { color: string; label: string }> = {
  'Aanwezig': { color: 'bg-blue-600', label: 'Aanwezig' },
  'Te laat': { color: 'bg-blue-600', label: 'Te laat' },
  'Blessure': { color: 'bg-orange-500', label: 'Blessure' },
  'Ziek': { color: 'bg-amber-400', label: 'Ziek' },
  'Ander team': { color: 'bg-green-500', label: 'Ander team' },
  'Afwezig': { color: 'bg-red-600', label: 'Afwezig' }
};

const CardIcon: React.FC<{ type: 'yellow' | 'red' }> = ({ type }) => (
  <div className={`w-2.5 h-3.5 rounded-sm border border-black/10 shadow-sm ${type === 'yellow' ? 'bg-amber-400' : 'bg-red-600'}`} />
);

export const MatchDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState<TeamData>(loadData());
  const [activeTab, setActiveTab] = useState<MatchTab>('live');
  
  const match = data.matches.find(m => m.id === id);
  
  const [currentHalf, setCurrentHalf] = useState<1 | 2>(1);
  const [secondsH1, setSecondsH1] = useState(0);
  const [secondsH2, setSecondsH2] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const timerRef = useRef<number | null>(null);

  const [showGoalModal, setShowGoalModal] = useState(false);
  const [showCardModal, setShowCardModal] = useState(false);
  const [showSubModal, setShowSubModal] = useState(false);
  const [newGoal, setNewGoal] = useState<{ scorerId: string; assistId: string }>({ scorerId: '', assistId: '' });
  const [newCard, setNewCard] = useState<{ type: 'yellow' | 'red'; playerId: string }>({ type: 'yellow', playerId: '' });
  const [newSub, setNewSub] = useState<{ playerInId: string; playerOutId: string }>({ playerInId: '', playerOutId: '' });

  useEffect(() => {
    if (isRunning && !match?.isFinished && !match?.isCanceled) {
      timerRef.current = window.setInterval(() => {
        if (currentHalf === 1) setSecondsH1(prev => prev + 1);
        else setSecondsH2(prev => prev + 1);
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isRunning, currentHalf, match?.isFinished, match?.isCanceled]);

  const currentOnFieldIds = useMemo(() => {
    if (!match) return new Set<string>();
    const onField = new Set<string>(match.lineup || []);
    const subs = [...(match.substitutions || [])].sort((a, b) => a.minute - b.minute);
    subs.forEach(s => {
      onField.delete(s.playerOutId);
      onField.add(s.playerInId);
    });
    return onField;
  }, [match]);

  if (!match) return <div className="p-8 text-center text-slate-500">Wedstrijd niet gevonden.</div>;

  const standardHalfDuration = Math.floor(match.duration / 2) || 45;
  const currentSeconds = currentHalf === 1 ? secondsH1 : secondsH2;
  const currentHalfMinute = Math.ceil(currentSeconds / 60) || (currentSeconds === 0 ? 0 : 1);
  const displayMinute = currentHalf === 1 
    ? (currentHalfMinute === 0 ? 1 : currentHalfMinute) 
    : standardHalfDuration + (currentHalfMinute === 0 ? 1 : currentHalfMinute);

  const updateMatch = (updates: Partial<Match>) => {
    const newMatches = data.matches.map(m => m.id === id ? { ...m, ...updates } : m);
    const newData = { ...data, matches: newMatches };
    setData(newData);
    saveData(newData);
  };

  const deleteEvent = (eventId: string, category: string) => {
    if (window.confirm("Wil je deze actie verwijderen?")) {
      const updates: Partial<Match> = {};
      if (category === 'goal_us') {
        updates.goals = match.goals.filter(g => g.id !== eventId);
        updates.ourScore = Math.max(0, match.ourScore - 1);
      } else if (category === 'goal_them') {
        updates.opponentGoalDetails = (match.opponentGoalDetails || []).filter(g => g.id !== eventId);
        updates.opponentScore = Math.max(0, match.opponentScore - 1);
      } else if (category === 'card') {
        updates.cards = (match.cards || []).filter(c => c.id !== eventId);
      } else if (category === 'sub') {
        updates.substitutions = (match.substitutions || []).filter(s => s.id !== eventId);
      }
      updateMatch(updates);
    }
  };

  const getPlayerCardInfo = (playerId: string) => {
    const playerCards = (match.cards || []).filter(c => c.playerId === playerId);
    const yellowCount = playerCards.filter(c => c.type === 'yellow').length;
    const redCount = playerCards.filter(c => c.type === 'red').length;
    const isRed = redCount >= 1 || yellowCount >= 2;
    const isSecondYellow = yellowCount === 2;
    return { yellowCount, redCount, isRed, isSecondYellow };
  };

  const getPlayerGoals = (playerId: string) => (match.goals || []).filter(g => g.scorerId === playerId).length;
  const getPlayerName = (id: string) => data.players.find(p => p.id === id)?.name || 'Onbekend';

  const isAvailablePlayers = data.players.filter(p => {
    const status = match.attendance[p.id];
    const { isRed } = getPlayerCardInfo(p.id);
    return (status === 'Aanwezig' || status === 'Te laat') && !isRed;
  });

  const eligibleForStartingLineup = data.players.filter(p => {
    const status = match.attendance[p.id];
    return (status === 'Aanwezig' || status === 'Te laat');
  });

  const playersOnFieldNow = isAvailablePlayers.filter(p => currentOnFieldIds.has(p.id));
  const playersOnBankNow = isAvailablePlayers.filter(p => !currentOnFieldIds.has(p.id));

  // Toon alle fysiek aanwezige spelers die niet in de basis staan in de banklijst
  const playersForBankList = data.players.filter(p => {
    const status = match.attendance[p.id];
    return (status === 'Aanwezig' || status === 'Te laat') && !(match.lineup || []).includes(p.id);
  });

  const events = [
    ...(match.goals || []).map(g => ({ ...g, category: 'goal_us' })),
    ...(match.opponentGoalDetails || []).map(g => ({ ...g, category: 'goal_them' })),
    ...(match.substitutions || []).map(s => ({ ...s, category: 'sub' })),
    ...(match.cards || []).map(c => {
      const playerCardsAtThisPoint = (match.cards || []).filter(otherC => otherC.playerId === c.playerId).sort((a, b) => a.minute - b.minute);
      const cardIndex = playerCardsAtThisPoint.findIndex(otherC => otherC.id === c.id);
      const yellowCountToThisPoint = playerCardsAtThisPoint.slice(0, cardIndex + 1).filter(otherC => otherC.type === 'yellow').length;
      return { ...c, category: 'card', isSecondYellow: c.type === 'yellow' && yellowCountToThisPoint === 2 };
    })
  ].sort((a, b) => b.minute - a.minute);

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const PlayerStatsIcons = ({ playerId, inline = false }: { playerId: string, inline?: boolean }) => {
    const { yellowCount, redCount, isRed, isSecondYellow } = getPlayerCardInfo(playerId);
    const goals = getPlayerGoals(playerId);
    return (
      <div className={`flex items-center gap-1 ${inline ? 'ml-2' : 'mt-1'}`}>
        {Array.from({ length: goals }).map((_, i) => <span key={i} className="text-xs">⚽</span>)}
        {yellowCount === 1 && !isRed && <div className="w-2 h-3 bg-amber-400 rounded-sm border border-black/10" />}
        {isSecondYellow && <div className="w-4 h-3 bg-gradient-to-r from-amber-400 to-red-600 rounded-sm border border-black/10" />}
        {redCount > 0 && !isSecondYellow && <div className="w-2 h-3 bg-red-600 rounded-sm border border-black/10" />}
      </div>
    );
  };

  const statuses = Object.keys(MATCH_STATUS_CONFIG) as MatchAttendanceStatus[];

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-24">
      <div className="flex items-center justify-between">
        <button onClick={() => navigate('/matches')} className="text-slate-400 hover:text-blue-600 font-medium flex items-center text-sm transition-colors">
          <span className="mr-2">←</span> Wedstrijden
        </button>
        <div className="flex bg-white p-1 rounded-2xl border border-slate-200 shadow-sm">
          {(['live', 'lineup', 'attendance'] as MatchTab[]).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === tab ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}>
              {tab === 'live' ? '⚽ Live' : tab === 'lineup' ? '📋 Opstelling' : '👥 Aanwezig'}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-slate-900 text-white p-6 md:p-10 rounded-[2.5rem] shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex-1 text-center md:text-right">
            <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight">{match.isHome ? data.teamName : match.opponent}</h3>
            <p className="text-6xl md:text-8xl font-black mt-2 tabular-nums text-blue-500">{match.isHome ? match.ourScore : match.opponentScore}</p>
          </div>
          <div className="flex flex-col items-center bg-white/5 p-6 rounded-3xl border border-white/10 min-w-[240px]">
            <div className="flex w-full bg-slate-800 p-1 rounded-xl mb-4">
              <button onClick={() => { setCurrentHalf(1); setIsRunning(false); }} className={`flex-1 py-1 rounded-lg text-[9px] font-black uppercase transition-all ${currentHalf === 1 ? 'bg-blue-600 text-white' : 'text-slate-500'}`}>1e Helft</button>
              <button onClick={() => { setCurrentHalf(2); setIsRunning(false); }} className={`flex-1 py-1 rounded-lg text-[9px] font-black uppercase transition-all ${currentHalf === 2 ? 'bg-blue-600 text-white' : 'text-slate-500'}`}>2e Helft</button>
            </div>
            <div className="text-4xl font-mono font-bold text-white tabular-nums mb-1">{formatTime(currentSeconds)}</div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Totaal: {displayMinute}'</p>
            <div className="flex gap-2 w-full">
              {!match.isFinished && !match.isCanceled && (
                <>
                  <button onClick={() => setIsRunning(!isRunning)} className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase transition-all shadow-sm ${isRunning ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'}`}>
                    {isRunning ? 'Stop' : 'Start'}
                  </button>
                  <button onClick={() => currentHalf === 1 ? setSecondsH1(0) : setSecondsH2(0)} title="Reset klok voor huidige helft" className="px-4 bg-slate-700 rounded-xl text-[10px] font-black text-white hover:bg-slate-600">⟳</button>
                </>
              )}
            </div>
          </div>
          <div className="flex-1 text-center md:text-left">
            <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight">{match.isHome ? match.opponent : data.teamName}</h3>
            <p className="text-6xl md:text-8xl font-black mt-2 tabular-nums text-slate-400">{match.isHome ? match.opponentScore : match.ourScore}</p>
          </div>
        </div>
      </div>

      <div className="animate-in fade-in duration-300">
        {activeTab === 'attendance' && (
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
            <h4 className="text-lg font-black uppercase italic mb-6">Wie zijn er vandaag?</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {data.players.map(player => {
                const { isRed } = getPlayerCardInfo(player.id);
                const status = match.attendance[player.id];
                return (
                  <div key={player.id} className={`p-4 rounded-2xl border flex flex-col transition-all ${status ? 'bg-blue-50/50 border-blue-200' : 'bg-white border-slate-100'}`}>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 flex items-center justify-center rounded-lg bg-white border border-slate-200 text-xs font-black text-slate-400">{player.number}</span>
                        <div className="flex items-center gap-2">
                          <span className={`font-bold transition-all ${isRed ? 'text-red-600 line-through decoration-red-600 decoration-4' : 'text-slate-800'}`}>{player.name}</span>
                          <PlayerStatsIcons playerId={player.id} inline />
                        </div>
                      </div>
                      {status && (
                        <span className={`text-[10px] font-black px-2.5 py-1 rounded-full text-white uppercase tracking-wider ${MATCH_STATUS_CONFIG[status].color}`}>
                          {MATCH_STATUS_CONFIG[status].label}
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {statuses.map(s => (
                        <button
                          key={s}
                          onClick={() => updateMatch({ attendance: { ...match.attendance, [player.id]: s } })}
                          className={`px-1 py-2 rounded-lg text-[9px] font-black uppercase transition-all border-2 ${
                            status === s
                              ? `${MATCH_STATUS_CONFIG[s].color} border-transparent text-white shadow-sm`
                              : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200'
                          }`}
                        >
                          {MATCH_STATUS_CONFIG[s].label}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'lineup' && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-3">
              <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-200 mb-4 flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Formuleert Basis</span>
                  <select value={match.formation || '4-3-3-PNA'} onChange={(e) => updateMatch({ formation: e.target.value })} className="bg-transparent text-sm font-bold text-slate-800 outline-none">
                    {Object.keys(FORMATIONS).map(key => <option key={key} value={key}>{FORMATIONS[key].name}</option>)}
                  </select>
                </div>
                <div className="text-[10px] font-bold text-slate-400 uppercase italic">Basisopstelling (alleen aanwezige spelers)</div>
              </div>
              
              <div className="relative aspect-[4/5] bg-emerald-600 rounded-[2.5rem] border-[12px] border-emerald-700 shadow-2xl overflow-hidden p-4">
                <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-40">
                  <div className="absolute top-0 left-0 w-full h-1 bg-white/60"></div>
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[160px] h-[160px] border-2 border-white/60 rounded-full -translate-y-1/2"></div>
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[60%] h-[20%] border-2 border-white/60 border-b-0"></div>
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[30%] h-[6%] border-2 border-white/60 border-b-0"></div>
                </div>

                {FORMATIONS[match.formation || '4-3-3-PNA'].spots.map((pos, idx) => {
                  const playerId = (match.lineup || [])[idx];
                  const { isRed } = getPlayerCardInfo(playerId);
                  return (
                    <div key={idx} className="absolute -translate-x-1/2 -translate-y-1/2 z-10 w-28 sm:w-32" style={{ top: pos.top, left: pos.left }}>
                      <div className="bg-emerald-900/40 backdrop-blur-sm text-center py-0.5 rounded text-[8px] font-black text-white/90 uppercase mb-1 flex items-center justify-center">
                        {FORMATIONS[match.formation || '4-3-3-PNA'].labels[idx]}
                        <PlayerStatsIcons playerId={playerId} inline />
                      </div>
                      <select
                        className={`w-full bg-white/95 border-2 rounded-xl px-2 py-1.5 text-[10px] font-bold outline-none shadow-lg appearance-none text-center ${isRed ? 'border-red-500 text-red-600 line-through decoration-red-600 decoration-2' : 'border-emerald-700/50 text-slate-800'}`}
                        value={playerId || ''}
                        onChange={(e) => {
                          const newLineup = [...(match.lineup || Array(11).fill(''))];
                          newLineup[idx] = e.target.value;
                          updateMatch({ lineup: newLineup });
                        }}
                      >
                        <option value="">Leeg</option>
                        {eligibleForStartingLineup.filter(p => !(match.lineup || []).includes(p.id) || playerId === p.id).map(p => <option key={p.id} value={p.id}>{p.number}. {p.name}</option>)}
                      </select>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-1 bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm flex flex-col h-full">
              <h4 className="text-lg font-black uppercase italic border-b pb-4 mb-4">Wissels (Bank)</h4>
              <div className="flex-1 space-y-2 overflow-y-auto pr-1 max-h-[600px]">
                {playersForBankList.length === 0 ? <p className="text-xs text-slate-400 italic text-center py-10">Geen bankspelers</p> : playersForBankList.map(p => {
                  const { isRed } = getPlayerCardInfo(p.id);
                  return (
                    <div key={p.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 truncate">
                        <span className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-[10px] font-black text-slate-500 shrink-0">{p.number}</span>
                        <div className="truncate">
                          <p className={`text-xs font-bold leading-tight truncate ${isRed ? 'text-red-600 line-through decoration-red-600 decoration-2' : 'text-slate-800'}`}>{p.name}</p>
                          <p className="text-[8px] text-slate-400 uppercase font-black">{p.position}</p>
                        </div>
                      </div>
                      <PlayerStatsIcons playerId={p.id} />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'live' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-200">
                <h4 className="text-xl font-black uppercase italic mb-8">Live Acties</h4>
                <div className="grid grid-cols-2 gap-4">
                  <button disabled={playersOnFieldNow.length === 0 || !isRunning} onClick={() => setShowGoalModal(true)} className="p-6 rounded-3xl bg-blue-600 text-white shadow-lg flex flex-col items-center justify-center group active:scale-95 transition-all disabled:opacity-50">
                    <span className="text-3xl mb-2">⚽</span>
                    <span className="text-xs font-black uppercase tracking-widest">Goal Ons</span>
                  </button>
                  <button disabled={!isRunning} onClick={() => {
                    const oppGoal: OpponentGoal = { id: Math.random().toString(36).substr(2, 9), minute: displayMinute, half: currentHalf };
                    updateMatch({ opponentScore: match.opponentScore + 1, opponentGoalDetails: [...(match.opponentGoalDetails || []), oppGoal] });
                  }} className="p-6 rounded-3xl bg-red-600 text-white shadow-lg flex flex-col items-center justify-center group active:scale-95 transition-all disabled:opacity-50">
                    <span className="text-3xl mb-2">⚽</span>
                    <span className="text-xs font-black uppercase tracking-widest">GOAL! ⚽</span>
                  </button>
                  <button disabled={playersOnFieldNow.length === 0 || !isRunning} onClick={() => setShowCardModal(true)} className="p-6 rounded-3xl bg-amber-400 text-slate-900 shadow-lg flex flex-col items-center justify-center group active:scale-95 transition-all disabled:opacity-50">
                    <span className="text-3xl mb-2">🟨</span>
                    <span className="text-xs font-black uppercase tracking-widest">Kaart</span>
                  </button>
                  <button disabled={playersOnBankNow.length === 0 || !isRunning} onClick={() => setShowSubModal(true)} className="p-6 rounded-3xl bg-slate-800 text-white shadow-lg flex flex-col items-center justify-center group active:scale-95 transition-all disabled:opacity-50">
                    <span className="text-3xl mb-2">🔄</span>
                    <span className="text-xs font-black uppercase tracking-widest">Wissel</span>
                  </button>
                </div>
                {!match.isFinished && (
                  <button onClick={() => { if(window.confirm("Wedstrijd beëindigen?")) { setIsRunning(false); updateMatch({ isFinished: true }); } }} className="w-full mt-8 py-4 rounded-2xl border-2 border-slate-100 text-slate-400 hover:text-blue-600 hover:border-blue-100 text-xs font-black uppercase tracking-widest transition-all">🏁 Wedstrijd Beëindigen</button>
                )}
              </div>
            </div>

            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-200 flex flex-col max-h-[700px]">
              <h4 className="text-xl font-black uppercase italic mb-8">Wedstrijdverloop</h4>
              <div className="flex-1 overflow-y-auto pr-2 space-y-4">
                {events.map((event: any) => (
                  <div key={event.id} className="flex gap-4 group">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 ${event.category === 'goal_us' ? 'bg-blue-600 text-white' : event.category === 'goal_them' ? 'bg-red-600 text-white' : event.category === 'sub' ? 'bg-slate-700 text-white' : (event.type === 'yellow' || event.isSecondYellow) ? 'bg-amber-400 text-white' : 'bg-red-600 text-white'}`}>{event.minute}'</div>
                    <div className="flex-1 bg-slate-50 rounded-2xl p-4 border border-slate-100 flex items-center justify-between transition-all group-hover:bg-slate-100 group-hover:border-slate-200">
                      <div>
                        <p className="text-sm font-bold text-slate-900 flex items-center gap-2">
                          {event.category === 'goal_us' ? 'GOAL! ⚽' : event.category === 'goal_them' ? 'GOAL! ⚽' : event.category === 'sub' ? 'WISSEL 🔄' : event.isSecondYellow ? '2e Geel (Rood)' : event.type === 'yellow' ? 'Geel' : 'Rood'}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          {event.category === 'goal_us' ? `${getPlayerName(event.scorerId)} ${event.assistId ? `(Assist: ${getPlayerName(event.assistId)})` : ''}` : event.category === 'sub' ? `IN: ${getPlayerName(event.playerInId)} | UIT: ${getPlayerName(event.playerOutId)}` : event.category === 'card' ? getPlayerName(event.playerId) : `Tegenstander: ${match.opponent}`}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {event.category === 'card' && <div className="flex gap-0.5">{event.isSecondYellow ? <><CardIcon type="yellow" /><CardIcon type="red" /></> : <CardIcon type={event.type} />}</div>}
                        <button onClick={() => deleteEvent(event.id, event.category)} title="Verwijder actie" className="p-2 bg-white rounded-lg shadow-sm border border-slate-100 text-slate-300 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100">🗑️</button>
                      </div>
                    </div>
                  </div>
                ))}
                {events.length === 0 && <p className="text-center text-slate-400 text-sm py-20 italic">Geen gebeurtenissen...</p>}
              </div>
            </div>
          </div>
        )}
      </div>

      {showGoalModal && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] p-8 shadow-2xl">
            <h3 className="text-2xl font-black uppercase italic mb-6">Goal voor {data.teamName}</h3>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Wie scoorde?</label>
                <select className="w-full p-4 rounded-2xl bg-slate-50 font-bold border-none outline-none" value={newGoal.scorerId} onChange={e => setNewGoal({...newGoal, scorerId: e.target.value})}>
                  <option value="">Kies speler...</option>
                  {playersOnFieldNow.map(p => <option key={p.id} value={p.id}>{p.number}. {p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Assist door (optioneel)</label>
                <select className="w-full p-4 rounded-2xl bg-slate-50 font-bold border-none outline-none" value={newGoal.assistId} onChange={e => setNewGoal({...newGoal, assistId: e.target.value})}>
                  <option value="">Geen assist</option>
                  {playersOnFieldNow.filter(p => p.id !== newGoal.scorerId).map(p => <option key={p.id} value={p.id}>{p.number}. {p.name}</option>)}
                </select>
              </div>
              <button disabled={!newGoal.scorerId} onClick={() => {
                const goal: Goal = { id: Math.random().toString(36).substr(2, 9), minute: displayMinute, half: currentHalf, scorerId: newGoal.scorerId, assistId: newGoal.assistId || undefined };
                updateMatch({ ourScore: match.ourScore + 1, goals: [...(match.goals || []), goal] });
                setShowGoalModal(false);
                setNewGoal({ scorerId: '', assistId: '' });
              }} className="w-full py-5 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest mt-4 disabled:opacity-50">Opslaan</button>
              <button onClick={() => setShowGoalModal(false)} className="w-full py-2 text-slate-400 font-black uppercase text-xs">Annuleren</button>
            </div>
          </div>
        </div>
      )}

      {showCardModal && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] p-8 shadow-2xl">
            <h3 className="text-2xl font-black uppercase italic mb-6">Kaart Uitdelen</h3>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <button onClick={() => setNewCard({...newCard, type: 'yellow'})} className={`py-4 rounded-2xl font-black ${newCard.type === 'yellow' ? 'bg-amber-400 text-slate-900 shadow-inner' : 'bg-slate-100 text-slate-400'}`}>GEEL 🟨</button>
              <button onClick={() => setNewCard({...newCard, type: 'red'})} className={`py-4 rounded-2xl font-black ${newCard.type === 'red' ? 'bg-red-600 text-white shadow-inner' : 'bg-slate-100 text-slate-400'}`}>ROOD 🟥</button>
            </div>
            <div className="space-y-4">
              <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Voor speler</label>
              <select className="w-full p-4 rounded-2xl bg-slate-50 font-bold border-none outline-none" value={newCard.playerId} onChange={e => setNewCard({...newCard, playerId: e.target.value})}>
                <option value="">Kies speler...</option>
                {playersOnFieldNow.map(p => <option key={p.id} value={p.id}>{p.number}. {p.name}</option>)}
              </select>
              <button disabled={!newCard.playerId} onClick={() => {
                const card: Card = { id: Math.random().toString(36).substr(2, 9), type: newCard.type as 'yellow' | 'red', half: currentHalf, playerId: newCard.playerId, minute: displayMinute };
                updateMatch({ cards: [...(match.cards || []), card] });
                setShowCardModal(false);
                setNewCard({ type: 'yellow', playerId: '' });
              }} className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest mt-4 disabled:opacity-50">Bevestig</button>
              <button onClick={() => setShowCardModal(false)} className="w-full py-2 text-slate-400 font-black uppercase text-xs">Annuleren</button>
            </div>
          </div>
        </div>
      )}

      {showSubModal && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] p-8 shadow-2xl">
            <h3 className="text-2xl font-black uppercase italic mb-6">Wissel Doorbereiden</h3>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase ml-1">ERUIT (Veld)</label>
                <select className="w-full p-4 rounded-2xl bg-slate-50 font-bold border-none outline-none" value={newSub.playerOutId} onChange={e => setNewSub({...newSub, playerOutId: e.target.value})}>
                  <option value="">Kies speler...</option>
                  {playersOnFieldNow.map(p => <option key={p.id} value={p.id}>{p.number}. {p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase ml-1">ERIN (Bank)</label>
                <select className="w-full p-4 rounded-2xl bg-slate-50 font-bold border-none outline-none" value={newSub.playerInId} onChange={e => setNewSub({...newSub, playerInId: e.target.value})}>
                  <option value="">Kies speler...</option>
                  {playersOnBankNow.map(p => <option key={p.id} value={p.id}>{p.number}. {p.name}</option>)}
                </select>
              </div>
              <button disabled={!newSub.playerInId || !newSub.playerOutId} onClick={() => {
                const sub: Substitution = { id: Math.random().toString(36).substr(2, 9), playerInId: newSub.playerInId, playerOutId: newSub.playerOutId, minute: displayMinute, half: currentHalf };
                updateMatch({ substitutions: [...(match.substitutions || []), sub] });
                setShowSubModal(false);
                setNewSub({ playerInId: '', playerOutId: '' });
              }} className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest mt-4 disabled:opacity-50">Bevestig Wissel</button>
              <button onClick={() => setShowSubModal(false)} className="w-full py-2 text-slate-400 font-black uppercase text-xs">Annuleren</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
