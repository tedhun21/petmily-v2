import ReservationContainer from './components/ReservationContainer';
import NavigationHeader from '@/components/headers/NavigationHeader';
import ReservationFilter from './components/ReservationFilter';
import Box from '@/components/ui/Box';

export default function ReservationsPage() {
  return (
    <>
      <NavigationHeader />
      <Box $p="sm">
        <ReservationFilter />
      </Box>

      <Box $p="sm">
        <ReservationContainer />
      </Box>
    </>
  );
}
