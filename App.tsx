import React, { useEffect, useState } from 'react';
import { FloatingBalloons } from './components/FloatingBalloons';
import { FloatingBears } from './components/FloatingBears';
import { GiftBox } from './components/GiftBox';
import { GenderVote } from './components/GenderVote';
import { AdminPanel } from './components/AdminPanel';
import { WelcomeModal } from './components/WelcomeModal';
import { Calendar, MapPin, Gift, HeartHandshake, Lock, XCircle, CheckCircle2 } from 'lucide-react';
import { EventConfig, Guest, VoteStats } from './types';
import { api, GuestDTO, EventConfigDTO } from './services/api';
import { connectWs } from './services/ws';

// Default Data
const DEFAULT_CONFIG: EventConfig = {
  title: 'Baby Shower & Revelación de Género',
  hosts: 'Kevin & Quelyn',
  date: 'Sábado, 24 de Octubre',
  time: '4:00 PM - 9:00 PM',
  locationName: 'Jardín Las Rosas - Huancayo',
  address: 'Av. Principal #123, Huancayo, Huancayo',
  registry: 'Biberon\nRopa Neutral (0-6m)\nPañales Etapa 1'
};

const App: React.FC = () => {
  // --- STATE ---
  const [config, setConfig] = useState<EventConfig>(DEFAULT_CONFIG);
  const [guests, setGuests] = useState<Guest[]>([]);
  
  // View State
  const [currentGuest, setCurrentGuest] = useState<Guest | null>(null);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [adminAuth, setAdminAuth] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  
  // Invitation State (Unboxing)
  const [hasOpenedInvite, setHasOpenedInvite] = useState(false);

  // --- EFFECT: Load Data ---
  useEffect(() => {
    // Cargar desde backend
    const load = async () => {
      try {
        const cfg: EventConfigDTO = await api.getConfig();
        setConfig(cfg);
        const list: GuestDTO[] = await api.listGuests();
        const mapped = list.map(g => ({ id: String(g.id), name: g.name, rsvp: g.rsvp, vote: g.vote }));
        setGuests(mapped);
        // Check URL for Routing con datos cargados
        const params = new URLSearchParams(window.location.search);
        const mode = params.get('mode');
        const idParam = params.get('id');
        const guestNameParam = params.get('guest');
        if (mode === 'admin') {
          setIsAdminMode(true);
          setHasOpenedInvite(true);
        } else if (idParam) {
          const foundById = mapped.find(g => g.id === idParam);
          if (foundById) setCurrentGuest(foundById);
        } else if (guestNameParam) {
          const decodedName = decodeURIComponent(guestNameParam);
          const foundByName = mapped.find(g => g.name.toLowerCase() === decodedName.toLowerCase());
          if (foundByName) {
            setCurrentGuest(foundByName);
          } else {
            setCurrentGuest({ id: 'temp', name: decodedName, rsvp: 'pending', vote: null });
          }
        }
      } catch (e) {}
    };
    load();
    // WebSocket
    const ws = connectWs('web', (msg) => {
      if (msg.startsWith('config_updated')) {
        api.getConfig().then(setConfig).catch(() => {});
      } else if (msg.startsWith('guest_added') || msg.startsWith('guest_removed') || msg.startsWith('guest_updated')) {
        api.listGuests().then(list => setGuests(list.map(g => ({ id: String(g.id), name: g.name, rsvp: g.rsvp, vote: g.vote })))).catch(() => {});
      }
    });
    return () => { try { ws.close(); } catch {} };
  }, []);

  // --- ACTIONS ---

  const enterAdmin = () => {
    setIsAdminMode(true);
    setHasOpenedInvite(true);
    const url = new URL(window.location.href);
    url.searchParams.set('mode', 'admin');
    window.history.replaceState(null, '', url.toString());
  };

  const handleLogout = () => {
    setAdminAuth(false);
    setIsAdminMode(false);
    const url = new URL(window.location.href);
    url.searchParams.delete('mode');
    window.history.replaceState(null, '', url.pathname + (url.search || ''));
  };

  const updateConfig = async (newConfig: EventConfig) => {
    setConfig(newConfig);
    try {
      await api.updateConfig({
        title: newConfig.title,
        hosts: newConfig.hosts,
        date: newConfig.date,
        time: newConfig.time,
        locationName: newConfig.locationName,
        address: newConfig.address,
        registry: newConfig.registry,
      });
    } catch {}
  };

  const addGuest = async (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    try {
      const created = await api.addGuest(trimmed);
      const list = await api.listGuests();
      setGuests(list.map(g => ({ id: String(g.id), name: g.name, rsvp: g.rsvp, vote: g.vote })));
    } catch (e) {
      alert('No se pudo crear la invitación. Verifica que el backend está activo y accesible desde ' + window.location.origin);
    }
  };

  const removeGuest = async (id: string) => {
    try {
      await api.removeGuest(Number(id));
      setGuests(guests.filter(g => g.id !== id));
    } catch {}
  };

  const handleGuestAction = async (action: 'vote' | 'rsvp', value: string) => {
    if (!currentGuest) return;
    if (currentGuest.id === 'temp') {
      const existing = guests.find(g => g.name.toLowerCase() === currentGuest.name.toLowerCase());
      if (existing) {
        setCurrentGuest(existing);
      } else {
        const created = await api.addGuest(currentGuest.name);
        const newGuest: Guest = { id: String(created.id), name: created.name, rsvp: created.rsvp, vote: created.vote };
        setGuests([newGuest, ...guests]);
        setCurrentGuest(newGuest);
      }
    }

    let updated: Guest | null = null;
    try {
      if (action === 'rsvp') {
        const res = await api.setRsvp(Number(currentGuest.id), value as any);
        updated = { id: String(res.id), name: res.name, rsvp: res.rsvp, vote: res.vote };
      } else {
        const res = await api.setVote(Number(currentGuest.id), value as any);
        updated = { id: String(res.id), name: res.name, rsvp: res.rsvp, vote: res.vote };
      }
    } catch {}

    if (updated) {
      const updatedGuests = guests.map(g => g.id === updated!.id ? updated! : g);
      setGuests(updatedGuests);
      setCurrentGuest(updated);
    }
  };

  const calculateVoteStats = (): VoteStats => {
    return {
      boy: guests.filter(g => g.vote === 'boy').length,
      girl: guests.filter(g => g.vote === 'girl').length,
      total: guests.filter(g => g.vote).length
    };
  };

  // --- RENDER: ADMIN ---
  if (isAdminMode) {
    if (!adminAuth) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
          <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full border border-gray-100">
            <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">Administración</h2>
            <form onSubmit={(e) => { e.preventDefault(); if(adminPassword === 'baby2026kq') setAdminAuth(true); else alert('Incorrecto'); }} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Contraseña</label>
                <input
                  type="password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  placeholder="Ingresa la contraseña"
                />
              </div>
              <button type="submit" className="w-full bg-purple-600 text-white font-bold py-3 rounded-lg hover:bg-purple-700 transition-colors">
                Entrar
              </button>
            </form>
            <div className="mt-6 text-center">
              <button onClick={() => setIsAdminMode(false)} className="text-sm text-gray-400 hover:text-gray-600">← Volver a la invitación</button>
            </div>
          </div>
        </div>
      );
    }
    return (
      <AdminPanel 
        guests={guests}
        config={config}
        onUpdateConfig={updateConfig}
        onAddGuest={addGuest}
        onRemoveGuest={removeGuest}
        onLogout={handleLogout}
      />
    );
  }

  // --- RENDER: GUEST VIEW ---
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-pink-50 overflow-x-hidden font-sans">
      
      {/* Background Effects (Always visible behind modal) */}
      <FloatingBears />
      <FloatingBalloons />

      {/* Welcome Modal (Unboxing) */}
      {!hasOpenedInvite && !isAdminMode && (
        <WelcomeModal 
          guestName={currentGuest?.name || null} 
          onOpen={() => setHasOpenedInvite(true)} 
        />
      )}

      {/* Main Content (Hidden/Blurred until opened) */}
      <main className={`relative z-10 container mx-auto px-4 py-10 pb-20 transition-all duration-1000 ${!hasOpenedInvite ? 'blur-sm opacity-0 overflow-hidden h-screen' : 'opacity-100 blur-0'}`}>
        
        {/* Hero Section */}
        <header className="text-center mb-16 pt-10 animate-[fadeInDown_1s_ease-out]">
          <div className="inline-block bg-white/80 backdrop-blur px-6 py-2 rounded-full shadow-sm text-gray-500 text-sm font-bold uppercase tracking-widest mb-4 border border-gray-100">
            {currentGuest ? `¡Hola ${currentGuest.name}, estás invitado!` : '¡Estás invitado!'}
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-gray-800 mb-2 drop-shadow-sm leading-tight">
            {config.title.split('&').map((part, i) => (
              <span key={i}>
                {i > 0 && <span className="bg-gradient-to-r from-blue-400 to-pink-400 bg-clip-text text-transparent">&</span>}
                {part}
                {i === 0 && <br/>}
              </span>
            ))}
          </h1>
          <h2 className="text-2xl md:text-3xl text-gray-600 font-semibold mb-6 mt-4">
            {config.hosts}
          </h2>
          <p className="text-lg md:text-xl text-gray-600 max-w-lg mx-auto leading-relaxed">
            Acompáñanos a descubrir si será un príncipe o una princesa. ¡Habrá juegos, sorpresas y mucho amor!
          </p>
        </header>

        {/* Gender Vote Game Section */}
        <section>
          <GenderVote 
            stats={calculateVoteStats()}
            userVote={currentGuest?.vote || null}
            onVote={(vote) => handleGuestAction('vote', vote)}
          />
        </section>

        {/* Gift Boxes Reveal Section */}
        <section className="mb-20">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-700">Detalles del Evento</h2>
            <p className="text-gray-500">Abre los regalos para descubrir la información</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 gap-y-24 max-w-5xl mx-auto px-4 mt-8">
            <GiftBox 
              id="date"
              label="¿Cuándo?"
              color="blue"
              icon={<Calendar className="text-blue-500 w-12 h-12" />}
              lines={[config.date, config.time]}
            />
            <GiftBox 
              id="location"
              label="¿Dónde?"
              color="green"
              icon={<MapPin className="text-green-500 w-12 h-12" />}
              lines={[config.locationName, config.address]}
            />
            <GiftBox 
              id="registry"
              label="Regalos"
              color="pink"
              icon={<Gift className="text-pink-500 w-12 h-12" />}
              lines={config.registry.split('\n')}
            />
          </div>
        </section>

        

        {/* RSVP Section */}
        <section className="max-w-md mx-auto bg-white rounded-3xl shadow-xl p-8 border border-gray-100 text-center relative overflow-hidden transition-all hover:shadow-2xl">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-300 via-purple-300 to-pink-300"></div>
          <HeartHandshake className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Confirmar Asistencia</h2>
          
          {currentGuest?.rsvp === 'confirmed' ? (
             <div className="bg-green-50 text-green-700 p-4 rounded-xl mt-4 animate-[fadeIn_0.5s]">
               <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-green-500" />
               <p className="font-bold">¡Gracias por confirmar!</p>
               <p className="text-sm">Nos vemos pronto.</p>
               <button onClick={() => handleGuestAction('rsvp', 'pending')} className="text-xs underline mt-2 text-green-600 hover:text-green-800">Cambiar</button>
             </div>
          ) : currentGuest?.rsvp === 'declined' ? (
            <div className="bg-red-50 text-red-700 p-4 rounded-xl mt-4 animate-[fadeIn_0.5s]">
              <XCircle className="w-8 h-8 mx-auto mb-2 text-red-500" />
              <p className="font-bold">Lamentamos que no puedas ir.</p>
              <button onClick={() => handleGuestAction('rsvp', 'pending')} className="text-xs underline mt-2 text-red-600 hover:text-red-800">Cambiar</button>
            </div>
          ) : (
            <>
              <p className="text-gray-600 mb-6">Ayúdanos a preparar todo confirmando tu lugar.</p>
              <div className="flex gap-3">
                <button 
                  onClick={() => handleGuestAction('rsvp', 'confirmed')}
                  className="flex-1 bg-gray-800 text-white font-bold py-3 rounded-xl shadow-lg hover:bg-gray-900 transform transition-transform active:scale-95"
                >
                  ¡Sí, asistiré!
                </button>
                <button 
                  onClick={() => handleGuestAction('rsvp', 'declined')}
                  className="flex-1 bg-white border-2 border-gray-200 text-gray-500 font-bold py-3 rounded-xl hover:bg-gray-50 transform transition-transform active:scale-95"
                >
                  No podré ir
                </button>
              </div>
            </>
          )}
        </section>

        <footer className="text-center mt-20 text-gray-400 text-sm pb-4">
          <p className="mb-2">© 2026 {config.hosts}. ¡Esperamos verte ahí!</p>
          
          {/* Admin Link */}
          <button 
            onClick={enterAdmin} 
            className="mt-6 flex items-center justify-center gap-2 mx-auto text-gray-400 hover:text-purple-600 hover:bg-purple-50 px-4 py-2 rounded-lg transition-all border border-transparent hover:border-purple-100 opacity-60 hover:opacity-100"
            title="Entrar a Administración"
          >
            <Lock size={14} />
            <span className="font-semibold text-xs">Admin</span>
          </button>
        </footer>

      </main>
      
      {/* Global CSS for one-off animations */}
      <style>{`
        @keyframes fadeInDown {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default App;
