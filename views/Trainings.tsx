
import React, { useState } from 'react';
import { loadData, saveData, formatDate } from '../utils';
import { TeamData, Training, TrainingAttendanceStatus } from '../types';

const STATUS_CONFIG: Record<TrainingAttendanceStatus, { color: string; label: string; textColor: string }> = {
  'Aanwezig': { color: 'bg-blue-600', label: 'Aanwezig', textColor: 'text-white' },
  'Blessure': { color: 'bg-orange-500', label: 'Blessure', textColor: 'text-white' },
  'Ziekte': { color: 'bg-amber-400', label: 'Ziekte', textColor: 'text-amber-900' },
  'School': { color: 'bg-sky-400', label: 'School', textColor: 'text-white' },
  'Ander team': { color: 'bg-green-500', label: 'Ander team', textColor: 'text-white' },
  'Afwezig': { color: 'bg-red-600', label: 'Afwezig', textColor: 'text-white' }
};

export const Trainings: React.FC = () => {
  const [data, setData] = useState<TeamData>(loadData());
  const [isAdding, setIsAdding] = useState(false);
  const [selectedTrainingId, setSelectedTrainingId] = useState<string | null>(null);
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);

  const addTraining = () => {
    const training: Training = {
      id: Math.random().toString(36).substr(2, 9),
      date: newDate,
      attendance: {},
      isCanceled: false
    };

    const newData = { ...data, trainings: [...data.trainings, training] };
    setData(newData);
    saveData(newData);
    setIsAdding(false);
    setSelectedTrainingId(training.id);
  };

  const setAttendance = (trainingId: string, playerId: string, status: TrainingAttendanceStatus) => {
    const newData = {
      ...data,
      trainings: data.trainings.map(t => {
        if (t.id === trainingId) {
          const newAttendance = { ...t.attendance };
          if (newAttendance[playerId] === status) {
            delete newAttendance[playerId];
          } else {
            newAttendance[playerId] = status;
          }
          return { ...t, attendance: newAttendance };
        }
        return t;
      })
    };
    setData(newData);
    saveData(newData);
  };

  const toggleCancel = (trainingId: string) => {
    const newData = {
      ...data,
      trainings: data.trainings.map(t => 
        t.id === trainingId ? { ...t, isCanceled: !t.isCanceled } : t
      )
    };
    setData(newData);
    saveData(newData);
  };

  const deleteTraining = (id: string) => {
    if (window.confirm("Weet je zeker dat je deze training wilt verwijderen?")) {
      const newData = { ...data, trainings: data.trainings.filter(t => t.id !== id) };
      setData(newData);
      saveData(newData);
      if (selectedTrainingId === id) setSelectedTrainingId(null);
    }
  };

  const selectedTraining = data.trainings.find(t => t.id === selectedTrainingId);
  const statuses = Object.keys(STATUS_CONFIG) as TrainingAttendanceStatus[];

  if (selectedTraining) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center space-x-2 text-slate-400 mb-2">
          <button 
            onClick={() => setSelectedTrainingId(null)} 
            className="hover:text-blue-600 transition-colors flex items-center font-medium"
          >
            <span className="mr-2">←</span> Terug naar overzicht
          </button>
        </div>

        <div className={`bg-white p-6 rounded-2xl shadow-sm border transition-all ${selectedTraining.isCanceled ? 'border-red-200' : 'border-slate-200'}`}>
          <div className="flex items-center justify-between mb-8 border-b pb-6">
            <div>
              <h2 className={`text-2xl font-black ${selectedTraining.isCanceled ? 'text-red-600' : 'text-slate-900'}`}>
                Training {formatDate(selectedTraining.date)}
              </h2>
              {selectedTraining.isCanceled && (
                <span className="text-red-600 font-bold uppercase text-xs tracking-widest mt-1 block">AFGELAST</span>
              )}
            </div>
            <div className="flex gap-3">
              <button 
                onClick={() => toggleCancel(selectedTraining.id)}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase transition-all border ${selectedTraining.isCanceled ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-600 border-red-100'}`}
              >
                {selectedTraining.isCanceled ? 'Hervatten' : 'Afgelasten'}
              </button>
              <button 
                onClick={() => deleteTraining(selectedTraining.id)}
                className="bg-slate-100 text-slate-400 hover:text-red-600 p-2 rounded-xl transition-colors"
              >
                🗑️
              </button>
            </div>
          </div>

          {!selectedTraining.isCanceled ? (
            <div className="space-y-6">
              {data.players.length === 0 ? (
                <p className="text-center text-slate-500 py-8">Geen spelers gevonden.</p>
              ) : (
                data.players.map(player => {
                  const currentStatus = selectedTraining.attendance[player.id];
                  return (
                    <div key={player.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 transition-all">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <span className="w-8 h-8 flex items-center justify-center rounded-lg bg-white border border-slate-200 text-xs font-black text-slate-600">
                            {player.number}
                          </span>
                          <span className="text-sm font-bold text-slate-900">{player.name}</span>
                        </div>
                        {currentStatus && (
                          <span className={`text-[10px] px-3 py-1 rounded-full font-black uppercase tracking-wider ${STATUS_CONFIG[currentStatus].color} ${STATUS_CONFIG[currentStatus].textColor}`}>
                            {STATUS_CONFIG[currentStatus].label}
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                        {statuses.map(s => (
                          <button 
                            key={s} 
                            onClick={() => setAttendance(selectedTraining.id, player.id, s)} 
                            className={`text-[10px] font-black px-2 py-2.5 rounded-xl transition-all border-2 ${
                              currentStatus === s 
                                ? `${STATUS_CONFIG[s].color} border-transparent ${STATUS_CONFIG[s].textColor} shadow-md transform scale-[1.02]` 
                                : 'bg-white border-slate-100 text-slate-400 hover:border-slate-300'
                            }`}
                          >
                            {STATUS_CONFIG[s].label}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          ) : (
            <div className="py-20 text-center space-y-4">
              <div className="text-4xl">🚫</div>
              <p className="text-slate-500 font-medium">Deze training is afgelast.</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-slate-900">Trainingen</h2>
        <button
          onClick={() => setIsAdding(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-xl font-bold shadow-lg transition-all"
        >
          + Nieuwe Training
        </button>
      </div>

      {isAdding && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 animate-in fade-in slide-in-from-top-4 duration-200">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Selecteer Datum</label>
              <input
                type="date"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                value={newDate}
                onChange={e => setNewDate(e.target.value)}
              />
            </div>
            <div className="flex justify-end space-x-3 pt-2">
              <button onClick={() => setIsAdding(false)} className="px-6 py-3 text-slate-500 font-bold hover:bg-slate-50 rounded-xl">Annuleren</button>
              <button onClick={addTraining} className="bg-blue-600 text-white px-8 py-3 rounded-xl font-black uppercase tracking-wider">Aanmaken</button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        {data.trainings.length === 0 ? (
          <div className="text-center text-slate-500 p-20 bg-white rounded-2xl border border-dashed border-slate-300">
            <div className="text-4xl mb-4">📅</div>
            <p className="font-medium">Nog geen trainingen gepland.</p>
          </div>
        ) : (
          data.trainings.slice().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(training => {
            const attendanceValues = Object.values(training.attendance);
            const totalPlayers = data.players.length;
            const filledCount = attendanceValues.length;

            const counts = statuses.reduce((acc, status) => {
              acc[status] = attendanceValues.filter(v => v === status).length;
              return acc;
            }, {} as Record<TrainingAttendanceStatus, number>);

            return (
              <button
                key={training.id}
                onClick={() => setSelectedTrainingId(training.id)}
                className={`group text-left bg-white p-6 rounded-2xl shadow-sm border transition-all hover:border-blue-300 hover:shadow-md ${
                  training.isCanceled ? 'border-red-100 opacity-75' : 'border-slate-200'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className={`font-black text-xl ${training.isCanceled ? 'text-red-600 line-through' : 'text-slate-900 group-hover:text-blue-600'}`}>
                        {formatDate(training.date)}
                      </h3>
                      {training.isCanceled && (
                        <span className="bg-red-50 text-red-600 text-[10px] font-black px-2 py-1 rounded uppercase tracking-tighter">AFGELAST</span>
                      )}
                    </div>
                    
                    {!training.isCanceled && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mt-4">
                        {statuses.map(s => (
                          <div key={s} className="flex flex-col items-center p-2 rounded-xl bg-slate-50 border border-slate-100">
                            <span className={`w-2 h-2 rounded-full mb-1 ${STATUS_CONFIG[s].color}`}></span>
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter mb-1">{STATUS_CONFIG[s].label}</span>
                            <span className="text-lg font-black text-slate-900">{counts[s] || 0}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col items-center md:items-end justify-center min-w-[140px] border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-6">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl transition-all ${
                      training.isCanceled ? 'bg-red-50' : filledCount === totalPlayers && totalPlayers > 0 ? 'bg-emerald-50 text-emerald-500' : 'bg-blue-50 text-blue-500 group-hover:bg-blue-600 group-hover:text-white'
                    }`}>
                      {training.isCanceled ? '🚫' : filledCount === totalPlayers && totalPlayers > 0 ? '✅' : '→'}
                    </div>
                    <p className="text-[10px] font-black uppercase text-slate-400 mt-2">
                      {filledCount} / {totalPlayers} ingevuld
                    </p>
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
