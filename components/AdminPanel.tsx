import React, { useState } from 'react';
import { Link, Copy, Check, Trash2, LogOut, Plus, Settings, Users, BarChart3, Save } from 'lucide-react';
import { EventConfig, Guest, VoteStats, RsvpStats } from '../types';

interface AdminPanelProps {
  guests: Guest[];
  config: EventConfig;
  onUpdateConfig: (newConfig: EventConfig) => void;
  onAddGuest: (name: string) => void;
  onRemoveGuest: (id: string) => void;
  onLogout: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ 
  guests, 
  config, 
  onUpdateConfig, 
  onAddGuest, 
  onRemoveGuest,
  onLogout 
}) => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'guests' | 'config'>('dashboard');
  const [newGuestName, setNewGuestName] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  // Local config state for editing
  const [tempConfig, setTempConfig] = useState<EventConfig>(config);

  // Stats Calculation
  const voteStats: VoteStats = {
    boy: guests.filter(g => g.vote === 'boy').length,
    girl: guests.filter(g => g.vote === 'girl').length,
    total: guests.filter(g => g.vote).length
  };

  const rsvpStats: RsvpStats = {
    confirmed: guests.filter(g => g.rsvp === 'confirmed').length,
    declined: guests.filter(g => g.rsvp === 'declined').length,
    pending: guests.filter(g => g.rsvp === 'pending').length,
    total: guests.length
  };

  const generateLink = (id: string) => {
    const baseUrl = window.location.origin + window.location.pathname;
    return `${baseUrl}?id=${encodeURIComponent(id)}`;
  };

  const copyToClipboard = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  const handleConfigSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateConfig(tempConfig);
    alert('¡Configuración guardada exitosamente!');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-gray-800">Panel de Administración</h1>
            <p className="text-xs text-gray-500">Baby Shower de {config.hosts}</p>
          </div>
          <button 
            onClick={onLogout}
            className="flex items-center gap-2 text-red-500 hover:text-red-700 font-medium px-4 py-2 rounded-lg hover:bg-red-50 transition-colors"
          >
            <LogOut size={18} /> <span className="hidden sm:inline">Salir</span>
          </button>
        </div>
        
        {/* Tabs */}
        <div className="max-w-6xl mx-auto px-4 flex gap-6 overflow-x-auto">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`pb-3 px-2 text-sm font-semibold flex items-center gap-2 border-b-2 transition-colors ${activeTab === 'dashboard' ? 'border-purple-600 text-purple-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
          >
            <BarChart3 size={18} /> Dashboard
          </button>
          <button 
            onClick={() => setActiveTab('guests')}
            className={`pb-3 px-2 text-sm font-semibold flex items-center gap-2 border-b-2 transition-colors ${activeTab === 'guests' ? 'border-purple-600 text-purple-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
          >
            <Users size={18} /> Invitados ({guests.length})
          </button>
          <button 
            onClick={() => setActiveTab('config')}
            className={`pb-3 px-2 text-sm font-semibold flex items-center gap-2 border-b-2 transition-colors ${activeTab === 'config' ? 'border-purple-600 text-purple-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
          >
            <Settings size={18} /> Configuración
          </button>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 max-w-6xl mx-auto w-full p-4 sm:p-6">
        
        {/* DASHBOARD TAB */}
        {activeTab === 'dashboard' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-[fadeIn_0.3s_ease-out]">
            {/* Voting Stats */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h3 className="text-lg font-bold text-gray-800 mb-6">Votación de Género</h3>
              <div className="flex items-center justify-center mb-6">
                <div className="w-48 h-48 rounded-full bg-gray-100 relative" style={{
                  background: voteStats.total > 0 
                    ? `conic-gradient(#60A5FA 0% ${(voteStats.boy/voteStats.total)*100}%, #F472B6 ${(voteStats.boy/voteStats.total)*100}% 100%)`
                    : '#f3f4f6'
                }}>
                  <div className="absolute inset-4 bg-white rounded-full flex flex-col items-center justify-center">
                    <span className="text-2xl font-bold text-gray-700">{voteStats.total}</span>
                    <span className="text-xs text-gray-500">Votos</span>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="p-3 bg-blue-50 rounded-lg">
                  <div className="text-blue-600 font-bold text-xl">{voteStats.boy}</div>
                  <div className="text-blue-800 text-sm">Niño 💙</div>
                </div>
                <div className="p-3 bg-pink-50 rounded-lg">
                  <div className="text-pink-600 font-bold text-xl">{voteStats.girl}</div>
                  <div className="text-pink-800 text-sm">Niña 💖</div>
                </div>
              </div>
            </div>

            {/* RSVP Stats */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h3 className="text-lg font-bold text-gray-800 mb-6">Asistencia (RSVP)</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-semibold text-green-700">Confirmados</span>
                    <span className="text-gray-600">{rsvpStats.confirmed}</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-3">
                    <div className="bg-green-500 h-3 rounded-full" style={{ width: `${(rsvpStats.confirmed / Math.max(rsvpStats.total, 1)) * 100}%` }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-semibold text-red-700">Rechazados</span>
                    <span className="text-gray-600">{rsvpStats.declined}</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-3">
                    <div className="bg-red-500 h-3 rounded-full" style={{ width: `${(rsvpStats.declined / Math.max(rsvpStats.total, 1)) * 100}%` }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-semibold text-gray-600">Pendientes</span>
                    <span className="text-gray-600">{rsvpStats.pending}</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-3">
                    <div className="bg-gray-400 h-3 rounded-full" style={{ width: `${(rsvpStats.pending / Math.max(rsvpStats.total, 1)) * 100}%` }}></div>
                  </div>
                </div>
              </div>
              <div className="mt-8 p-4 bg-gray-50 rounded-lg text-center">
                <span className="block text-3xl font-bold text-purple-600">{rsvpStats.confirmed}</span>
                <span className="text-sm text-gray-500">Total Asistentes Confirmados</span>
              </div>
            </div>
          </div>
        )}

        {/* GUESTS TAB */}
        {activeTab === 'guests' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-[fadeIn_0.3s_ease-out]">
             {/* Add Guest */}
             <div className="md:col-span-1">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 sticky top-20">
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Plus size={20} className="text-purple-600" /> Nuevo Invitado
                </h3>
                <form onSubmit={(e) => { e.preventDefault(); onAddGuest(newGuestName); setNewGuestName(''); }}>
                  <label className="block text-sm text-gray-500 mb-2">Nombre y Apellido</label>
                  <input
                    type="text"
                    value={newGuestName}
                    onChange={(e) => setNewGuestName(e.target.value)}
                    placeholder="Ej: Tía María Pérez"
                    className="w-full px-4 py-2 border rounded-lg mb-4 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!newGuestName.trim()}
                    className="w-full bg-purple-600 text-white font-bold py-2 rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Agregar
                  </button>
                </form>
              </div>
            </div>

            {/* List */}
            <div className="md:col-span-2 space-y-3">
              {guests.length === 0 ? (
                <div className="text-center py-10 bg-white rounded-xl border border-gray-100">
                  <p className="text-gray-400">No hay invitados aún.</p>
                </div>
              ) : (
                guests.map((guest) => (
                  <div key={guest.id} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-gray-800">{guest.name}</span>
                        {/* Status Badges */}
                        {guest.rsvp === 'confirmed' && <span className="bg-green-100 text-green-700 text-[10px] px-2 py-0.5 rounded-full uppercase font-bold">Asistirá</span>}
                        {guest.rsvp === 'declined' && <span className="bg-red-100 text-red-700 text-[10px] px-2 py-0.5 rounded-full uppercase font-bold">No Asistirá</span>}
                        {guest.rsvp === 'pending' && <span className="bg-gray-100 text-gray-500 text-[10px] px-2 py-0.5 rounded-full uppercase font-bold">Pendiente</span>}
                      </div>
                      <div className="text-sm text-gray-500 flex items-center gap-2">
                        {guest.vote === 'boy' && <span className="text-blue-500">Votó: Niño 💙</span>}
                        {guest.vote === 'girl' && <span className="text-pink-500">Votó: Niña 💖</span>}
                        {!guest.vote && <span className="text-gray-300">Sin voto</span>}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-auto">
                      <button
                        onClick={() => copyToClipboard(guest.id, generateLink(guest.id))}
                        className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                          copiedId === guest.id 
                            ? 'bg-green-100 text-green-700' 
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {copiedId === guest.id ? <Check size={16} /> : <Copy size={16} />}
                        {copiedId === guest.id ? 'Copiado' : 'Link'}
                      </button>
                      <button
                        onClick={() => onRemoveGuest(guest.id)}
                        className="p-2 text-gray-400 hover:text-red-500 rounded-full hover:bg-red-50 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* CONFIG TAB */}
        {activeTab === 'config' && (
          <div className="max-w-2xl mx-auto bg-white p-6 rounded-xl shadow-sm border border-gray-100 animate-[fadeIn_0.3s_ease-out]">
            <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
              <Settings size={20} className="text-purple-600" /> Datos del Evento
            </h3>
            <form onSubmit={handleConfigSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Título</label>
                <input
                  type="text"
                  value={tempConfig.title}
                  onChange={(e) => setTempConfig({...tempConfig, title: e.target.value})}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombres de los Papás</label>
                <input
                  type="text"
                  value={tempConfig.hosts}
                  onChange={(e) => setTempConfig({...tempConfig, hosts: e.target.value})}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Fecha</label>
                  <input
                    type="text"
                    value={tempConfig.date}
                    onChange={(e) => setTempConfig({...tempConfig, date: e.target.value})}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Hora</label>
                  <input
                    type="text"
                    value={tempConfig.time}
                    onChange={(e) => setTempConfig({...tempConfig, time: e.target.value})}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Lugar (Nombre)</label>
                <input
                  type="text"
                  value={tempConfig.locationName}
                  onChange={(e) => setTempConfig({...tempConfig, locationName: e.target.value})}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Dirección Exacta</label>
                <input
                  type="text"
                  value={tempConfig.address}
                  onChange={(e) => setTempConfig({...tempConfig, address: e.target.value})}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Regalos Sugeridos (Uno por línea)</label>
                <textarea
                  value={tempConfig.registry}
                  onChange={(e) => setTempConfig({...tempConfig, registry: e.target.value})}
                  rows={4}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>
              <div className="pt-4">
                <button
                  type="submit"
                  className="w-full bg-purple-600 text-white font-bold py-3 rounded-lg hover:bg-purple-700 flex justify-center items-center gap-2 transition-colors"
                >
                  <Save size={20} /> Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
};
