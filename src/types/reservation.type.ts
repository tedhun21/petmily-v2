import type { CoreType } from './common.type';
import type { Journal } from './journal.type';
import type { Pet } from './pet.type';
import type { Review } from './review.type';
import type { User } from './user.type';

export const ReservationStatus = {
  DRAFT: 'draft',
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELED: 'canceled',
} as const;
export type ReservationStatus = (typeof ReservationStatus)[keyof typeof ReservationStatus];

export interface Reservation extends CoreType {
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  address: string;
  detailAddress: string;
  zipcode: string;
  status: ReservationStatus;
  clientUser: User;
  petsitterUser: User;
  body: string;
  pets: Pet[];
  review?: Review;
  journal?: Journal;
}
