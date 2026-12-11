import type { CoreType, DayOfWeek } from './common.type';
import type { Pet, PetSpecies } from './pet.type';

export const UserRole = {
  USER: 'user',
  CLIENT: 'client',
  PETSITTER: 'petsitter',
} as const;
export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export interface User extends CoreType {
  username: string;
  nickname: string;
  email: string;
  role: UserRole;
  zipcode: string;
  address: string;
  detailAddress: string;
  phone: string;
  photo?: string;
  body?: string;
  petsitterProfile?: Petsitter;
  clientProfile?: Client;
}

export interface Client {
  user: User;
  pets: Pet[];
}

export interface Petsitter {
  user: User;
  possibleStartTime?: string;
  possibleEndTime?: string;
  possibleDays?: DayOfWeek[];
  possibleLocations?: string[];
  possiblePetSpecies?: PetSpecies[];
  star?: number;
  reviewCount?: number;
  distribution?: { star: number; count: number }[];
}
