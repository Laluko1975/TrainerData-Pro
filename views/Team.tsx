
import React, { useState, useMemo } from 'react';
import { loadData, saveData } from '../utils';
import { TeamData, Player } from '../types';

export const Team: React.FC = () => {
  const [data, setData] = useState<TeamData>(loadData());
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [playerForm, setPlayerForm] = useState<Partial<Player>>({ name: '', number: undefined, position: 'Verdediger' });

  const positionOrder: Record<string, number> = {
    'Keeper': 1,
    'Verdediger': 2,
    'Middenvelder': 3,
    'Aanvaller': 4
  };

  const sortedPlayers = useMemo(() => {
    return [...data.players].sort((a, b) => 
      (positionOrder[a.position] || 99) - (positionOrder[b.position] || 99) || 
      a.number - b.number
    );
  }, [data.players]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!playerForm.name) return;
    
    let updatedPlayers: Player[];

    if (editingId) {
      updatedPlayers = data.players.map(p => 
        p.id === editingId ? { ...p, ...playerForm } as Player : p
      );
    } else {
      const player: Player = {
        id: Math.random().toString(36).substr(2, 9),
        name: playerForm.name!,
        number: playerForm.number || 0,
        position: playerForm.position || 'Verdediger'
      };
      updatedPlayers = [...data.players, player];
    }

    const newData = { ...data, players: updatedPlayers };
    setData(newData);
    saveData(newData);
    resetForm();
  };

  const startEdit = (player: Player) => {
    setEditingId(player.id);
    setPlayerForm({ name: player.name, number: player.number, position: player.position });
    setIsFormVisible(true);
  };

  const resetForm = () => {
    setIsFormVisible(false);
    setEditingId(null);
    setPlayerForm({ name: '', number: undefined, position: 'Verdediger' });
  };

  const removePlayer = (id: string) => {
    if (window.confirm('Weet je zeker dat je deze speler wilt verwijderen uit de selectie?')) {
      const updatedPlayers = data.players.filter(p => p.id !== id);
      const newData = { ...data, players: updatedPlayers };
      setData(newData);
      saveData(newData);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-slate-900">Selectie</h2>
        {!isFormVisible && (
          <button
            onClick={() => setIsFormVisible(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-sm"
          >
            + Nieuwe Speler
          </button>
        )}
      </div>

      {isFormVisible && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-md border border-blue-100 space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
          <h3 className="text-lg font-bold text-slate-800 border-b pb-2 mb-4">
            {editingId ? 'Speler Bewerken' : 'Nieuwe Speler Toevoegen'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Naam</label>
              <input
                autoFocus
                type="text"
                required
                className="w-full rounded-md border-slate-200 shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-slate-50 p-2.5 border outline-none font-medium"
                value={playerForm.name}
                onChange={e => setPlayerForm({ ...playerForm, name: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Rugnummer</label>
              <input
                type="number"
                className="w-full rounded-md border-slate-200 shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-slate-50 p-2.5 border outline-none font-medium"
                value={playerForm.number ?? ''}
                onChange={e => setPlayerForm({ ...playerForm, number: parseInt(e.target.value) || 0 })}
              />
            </div>
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Positie</label>
              <select
                className="w-full rounded-md border-slate-200 shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-slate-50 p-2.5 border outline-none font-medium"
                value={playerForm.position}
                onChange={e => setPlayerForm({ ...playerForm, position: e.target.value })}
              >
                <option value="Keeper">Keeper</option>
                <option value="Verdediger">Verdediger</option>
                <option value="Middenvelder">Middenvelder</option>
                <option value="Aanvaller">Aanvaller</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end space-x-3 pt-2">
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 text-slate-500 hover:text-slate-800 font-bold text-sm uppercase"
            >
              Annuleren
            </button>
            <button
              type="submit"
              className="bg-blue-600 text-white px-8 py-2.5 rounded-xl font-black uppercase text-sm tracking-widest shadow-lg shadow-blue-100 active:scale-95 transition-transform"
            >
              {editingId ? '💾 Opslaan' : '➕ Toevoegen'}
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="min-w-full divide-y divide-slate-100">
          <thead className="bg-slate-50/50">
            <tr>
              <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">#</th>
              <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Naam</th>
              <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Positie</th>
              <th className="px-6 py-4"></th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-100">
            {sortedPlayers.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-slate-400 italic font-medium">Nog geen spelers toegevoegd aan de selectie.</td>
              </tr>
            ) : (
              sortedPlayers.map((player) => (
                <tr key={player.id} className="hover:bg-blue-50/30 transition-colors group">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-black text-slate-400">{player.number}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-900">{player.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-tighter ${
                      player.position === 'Keeper' ? 'bg-amber-100 text-amber-700' :
                      player.position === 'Verdediger' ? 'bg-blue-100 text-blue-700' :
                      player.position === 'Middenvelder' ? 'bg-emerald-100 text-emerald-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {player.position}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end items-center gap-2 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => startEdit(player)}
                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                        title="Bewerken"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        onClick={() => removePlayer(player.id)}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                        title="Verwijderen"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
