import type { LucideIcon } from 'lucide-react';
import type { CoreType } from './common.type';
import type { Pet } from './pet.type';
import type { Reservation } from './reservation.type';

export type JournalActivityType =
  | 'MEAL'
  | 'WATER'
  | 'TOILET'
  | 'WALK'
  | 'PLAY'
  | 'REST'
  | 'GROOMING'
  | 'HEALTH'
  | 'TRAINING'
  | 'NOTE';

export interface Journal extends CoreType {
  reservation: Reservation;
  activities: JournalActivity[];
  body: string | null;
}

export interface JournalActivity extends CoreType {
  pet: Pet;
  type: JournalActivityType;
  photos: string[];
  body?: string;
  recordedAt: Date;
}

export type JournalActivityConfig = {
  type: JournalActivityType;
  label: string;
  icon: LucideIcon;
  requiresPet: boolean;
  optionLabel?: string;
  optionType?: 'single' | 'multiple';
  options?: JournalActivityOption[];
};

export type JournalActivityOption = {
  label: string;
  value: string | number;
};
