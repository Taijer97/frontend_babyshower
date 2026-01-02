const API_BASE = '/api';

export interface GuestDTO {
  id: number;
  name: string;
  rsvp: 'pending' | 'confirmed' | 'declined';
  vote: 'boy' | 'girl' | null;
  created_at: string;
}

export interface EventConfigDTO {
  id: number;
  title: string;
  hosts: string;
  date: string;
  time: string;
  locationName: string;
  address: string;
  registry: string;
}

export const api = {
  async getConfig(): Promise<EventConfigDTO> {
    const res = await fetch(`${API_BASE}/config`);
    if (!res.ok) throw new Error('Error obteniendo configuración');
    return res.json();
  },
  async updateConfig(cfg: Omit<EventConfigDTO, 'id'>): Promise<EventConfigDTO> {
    const res = await fetch(`${API_BASE}/config`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cfg)
    });
    if (!res.ok) throw new Error('Error actualizando configuración');
    return res.json();
  },
  async listGuests(): Promise<GuestDTO[]> {
    const res = await fetch(`${API_BASE}/guests`);
    if (!res.ok) throw new Error('Error listando invitados');
    return res.json();
  },
  async addGuest(name: string): Promise<GuestDTO> {
    const res = await fetch(`${API_BASE}/guests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name })
    });
    if (!res.ok) throw new Error('Error agregando invitado');
    return res.json();
  },
  async removeGuest(id: number): Promise<void> {
    const res = await fetch(`${API_BASE}/guests/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Error eliminando invitado');
  },
  async setRsvp(id: number, rsvp: 'pending' | 'confirmed' | 'declined'): Promise<GuestDTO> {
    const res = await fetch(`${API_BASE}/guests/${id}/rsvp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rsvp })
    });
    if (!res.ok) throw new Error('Error actualizando RSVP');
    return res.json();
  },
  async setVote(id: number, vote: 'boy' | 'girl' | null): Promise<GuestDTO> {
    const res = await fetch(`${API_BASE}/guests/${id}/vote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ vote })
    });
    if (!res.ok) throw new Error('Error actualizando voto');
    return res.json();
  },
};
