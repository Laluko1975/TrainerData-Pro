
import React, { useState } from 'react';
import { loadRootData, saveRootData, createNewTeamData } from '../utils';
import { RootData, TeamData } from '../types';

export const Settings: React.FC = () => {
  const [root, setRoot] = useState<RootData>(loadRootData());
  const [success, setSuccess] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [newTeam, setNewTeam] = useState({ name: '', coach: '', duration: 90 });

  const activeTeam = root.teams.find(t => t.id === root.activeTeamId) || root.teams[0];

  const handleUpdateActiveTeam = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedTeams = root.teams.map(t => t.id === activeTeam.id ? { ...t, ...activeTeam } : t);
    const newRoot = { ...root, teams: updatedTeams };
    saveRootData(newRoot);
    setRoot(newRoot);
    setShowEditForm(false);
    showSuccess("Teamgegevens bijgewerkt!");
  };

  const handleCreateTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeam.name) return;
    const created = createNewTeamData(newTeam.name, newTeam.coach || 'Trainer', newTeam.duration);
    const newRoot = {
      ...root,
      teams: [...root.teams, created],
      activeTeamId: created.id
    };
    saveRootData(newRoot);
    setRoot(newRoot);
    setShowCreateForm(false);
    setNewTeam({ name: '', coach: '', duration: 90 });
    showSuccess("Nieuw team aangemaakt en geactiveerd!");
  };

  const handleSwitchTeam = (id: string) => {
    const newRoot = { ...root, activeTeamId: id };
    saveRootData(newRoot);
    setRoot(newRoot);
    showSuccess(`Gezwitched naar team: ${root.teams.find(t => t.id === id)?.teamName}`);
  };

  const handleDeleteTeam = (id: string) => {
    if (root.teams.length <= 1) {
      alert("Je moet minimaal één team behouden.");
      return;
    }
    if (window.confirm("Weet je zeker dat je dit team VOLLEDIG wilt verwijderen? Alle spelers, wedstrijden en trainingen gaan verloren.")) {
      const newTeams = root.teams.filter(t => t.id !== id);
      const newActiveId = id === root.activeTeamId ? newTeams[0].id : root.activeTeamId;
      const newRoot = { teams: newTeams, activeTeamId: newActiveId };
      saveRootData(newRoot);
      setRoot(newRoot);
      showSuccess("Team succesvol verwijderd.");
    }
  };

  const showSuccess = (msg: string) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(null), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-24">
      <header className="border-b border-slate-200 pb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tight uppercase italic flex items-center gap-3">
            <span className="text-blue-600">👤</span> Team Trainer / Coach
          </h2>
          <p className="text-slate-500 font-medium mt-1">Beheer je verschillende teams en configuraties.</p>
        </div>
        <div className="flex gap-4">
          <button
            onClick={() => setShowEditForm(true)}
            className="bg-white border-2 border-slate-900 text-slate-900 hover:bg-slate-50 font-black px-6 py-3 rounded-2xl transition-all flex items-center gap-2 uppercase text-xs tracking-widest"
          >
            <span>👤</span> Actief Team Bewerken
          </button>
          <button
            onClick={() => setShowCreateForm(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-black px-8 py-3 rounded-2xl shadow-lg shadow-blue-200 transition-all flex items-center gap-2 uppercase text-xs tracking-widest"
          >
            <span>➕</span> Team Aanmaken
          </button>
        </div>
      </header>

      {/* SUCCESS MESSAGE */}
      {success && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[110] animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="bg-emerald-500 text-white px-6 py-3 rounded-full shadow-2xl font-black text-xs uppercase tracking-widest flex items-center gap-3">
            <span>✅</span> {success}
          </div>
        </div>
      )}

      <div className="space-y-6">
        <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2 mb-2">
          📋 Mijn Teams ({root.teams.length})
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {root.teams.map(team => {
            const isActive = team.id === root.activeTeamId;
            return (
              <div 
                key={team.id}
                className={`relative p-6 rounded-[2rem] border-2 transition-all ${isActive ? 'bg-blue-50 border-blue-200 shadow-xl shadow-blue-100/30' : 'bg-white border-slate-100 hover:border-slate-200 hover:shadow-lg'}`}
              >
                {isActive && (
                  <div className="absolute -top-3 left-6 bg-blue-600 text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-tighter">
                    Huidig Actief
                  </div>
                )}
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="font-black text-xl text-slate-900 leading-tight">{team.teamName}</h4>
                    <p className="text-xs font-medium text-slate-500 mt-1 italic">Coach: {team.coachName}</p>
                    <p className="text-[10px] font-bold text-slate-400 mt-1">Standaard: {team.defaultMatchDuration} min.</p>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Leden</span>
                    <span className="font-black text-slate-900">{team.players.length}</span>
                  </div>
                </div>
                <div className="flex gap-2 mt-6">
                  {!isActive ? (
                    <button 
                      onClick={() => handleSwitchTeam(team.id)}
                      className="flex-1 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold py-2.5 rounded-xl text-xs transition-all uppercase tracking-widest"
                    >
                      Wisselen
                    </button>
                  ) : (
                    <div className="flex-1 bg-emerald-100 text-emerald-700 font-black py-2.5 rounded-xl text-xs text-center uppercase tracking-widest">
                      Geselecteerd
                    </div>
                  )}
                  <button 
                    onClick={() => handleDeleteTeam(team.id)}
                    className="p-2.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                    title="Team verwijderen"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* EDIT TEAM MODAL */}
      {showEditForm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-[100] p-4">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300 border border-white/20">
            <div className="bg-slate-900 p-8 text-white">
              <h3 className="text-2xl font-black uppercase italic tracking-tighter">Team Aanpassen</h3>
              <p className="text-slate-400 text-sm mt-1">Wijzig de naam van het team of de coach.</p>
            </div>
            <form onSubmit={handleUpdateActiveTeam} className="p-8 space-y-6">
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Team Naam</label>
                  <input
                    type="text"
                    required
                    className="w-full px-5 py-4 rounded-2xl border-2 border-slate-100 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-blue-50 focus:border-blue-500 transition-all outline-none font-bold text-slate-700"
                    value={activeTeam.teamName}
                    onChange={(e) => {
                      const newTeams = root.teams.map(t => t.id === activeTeam.id ? { ...t, teamName: e.target.value } : t);
                      setRoot({ ...root, teams: newTeams });
                    }}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Trainer / Coach</label>
                  <input
                    type="text"
                    required
                    className="w-full px-5 py-4 rounded-2xl border-2 border-slate-100 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-blue-50 focus:border-blue-500 transition-all outline-none font-bold text-slate-700"
                    value={activeTeam.coachName}
                    onChange={(e) => {
                      const newTeams = root.teams.map(t => t.id === activeTeam.id ? { ...t, coachName: e.target.value } : t);
                      setRoot({ ...root, teams: newTeams });
                    }}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Standaard Wedstrijdduur (min)</label>
                  <input
                    type="number"
                    required
                    className="w-full px-5 py-4 rounded-2xl border-2 border-slate-100 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-blue-50 focus:border-blue-500 transition-all outline-none font-bold text-slate-700"
                    value={activeTeam.defaultMatchDuration}
                    onChange={(e) => {
                      const newTeams = root.teams.map(t => t.id === activeTeam.id ? { ...t, defaultMatchDuration: parseInt(e.target.value) || 90 } : t);
                      setRoot({ ...root, teams: newTeams });
                    }}
                  />
                </div>
              </div>
              <div className="flex gap-4 pt-4">
                <button 
                  type="button" 
                  onClick={() => setShowEditForm(false)} 
                  className="flex-1 px-4 py-4 text-slate-500 font-bold hover:bg-slate-100 rounded-2xl transition-all"
                >
                  Annuleren
                </button>
                <button 
                  type="submit" 
                  className="flex-[2] bg-slate-900 text-white px-6 py-4 rounded-2xl font-black uppercase tracking-wider shadow-xl transition-all transform active:scale-95"
                >
                  💾 Opslaan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE TEAM MODAL */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-[100] p-4">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300 border border-white/20">
            <div className="bg-slate-900 p-8 text-white">
              <h3 className="text-2xl font-black uppercase italic tracking-tighter">Nieuw Team Aanmaken</h3>
              <p className="text-slate-400 text-sm mt-1">Start een nieuw seizoen met een vers team.</p>
            </div>
            <form onSubmit={handleCreateTeam} className="p-8 space-y-6">
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Team Naam</label>
                  <input
                    autoFocus
                    type="text"
                    required
                    placeholder="Bijv. O-19 Selectie"
                    className="w-full px-5 py-4 rounded-2xl border-2 border-slate-100 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-blue-50 focus:border-blue-500 transition-all outline-none font-bold text-slate-700"
                    value={newTeam.name}
                    onChange={e => setNewTeam({ ...newTeam, name: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Naam Trainer</label>
                  <input
                    type="text"
                    required
                    placeholder="Jouw naam"
                    className="w-full px-5 py-4 rounded-2xl border-2 border-slate-100 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-blue-50 focus:border-blue-500 transition-all outline-none font-bold text-slate-700"
                    value={newTeam.coach}
                    onChange={e => setNewTeam({ ...newTeam, coach: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Wedstrijdduur (min)</label>
                  <input
                    type="number"
                    required
                    placeholder="Bijv. 90 of 60"
                    className="w-full px-5 py-4 rounded-2xl border-2 border-slate-100 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-blue-50 focus:border-blue-500 transition-all outline-none font-bold text-slate-700"
                    value={newTeam.duration}
                    onChange={e => setNewTeam({ ...newTeam, duration: parseInt(e.target.value) || 90 })}
                  />
                </div>
              </div>
              <div className="flex gap-4 pt-4">
                <button 
                  type="button" 
                  onClick={() => setShowCreateForm(false)} 
                  className="flex-1 px-4 py-4 text-slate-500 font-bold hover:bg-slate-100 rounded-2xl transition-all"
                >
                  Annuleren
                </button>
                <button 
                  type="submit" 
                  className="flex-[2] bg-blue-600 text-white px-6 py-4 rounded-2xl font-black uppercase tracking-wider shadow-xl shadow-blue-200 transition-all transform active:scale-95"
                >
                  🚀 Team Starten
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
