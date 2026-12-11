import ReservationContainer from './components/ReservationContainer';
import NavigationHeader from '@/components/headers/NavigationHeader';
import ReservationFilter from './components/ReservationFilter';

export default function ReservationsPage() {
  return (
    <>
      <NavigationHeader />
      <ReservationFilter />
      <ReservationContainer />
    </>
  );
}
