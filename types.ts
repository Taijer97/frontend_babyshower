import React from 'react';

export interface BalloonData {
  id: number;
  color: string;
  left: number;
  delay: number;
  speed: number;
  scale: number;
}

export interface GiftBoxProps {
  id: string;
  label: string;
  icon: React.ReactNode;
  lines: string[]; // Changed from 'details' to 'lines' for generic usage
  color: 'blue' | 'pink' | 'yellow' | 'green';
}

export enum OracleMode {
  WISH = 'Deseo',
  NAME = 'Nombres',
  JOKE = 'Chiste',
  ADVICE = 'Consejo'
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

// Data Models
export interface EventConfig {
  title: string;
  hosts: string; // e.g. "Katerin & Kevin"
  date: string;
  time: string;
  locationName: string;
  address: string;
  registry: string; // Store as simple string, split by newlines for display
}

export interface Guest {
  id: string;
  name: string;
  rsvp: 'pending' | 'confirmed' | 'declined';
  vote: 'boy' | 'girl' | null;
}

export interface VoteStats {
  boy: number;
  girl: number;
  total: number;
}

export interface RsvpStats {
  confirmed: number;
  declined: number;
  pending: number;
  total: number;
}