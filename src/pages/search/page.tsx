import NavHeader from '@/components/headers/NavigationHeader';
import Results from './components/Results';
import SearchBox from './components/SearchBox';
import Box from '@/components/ui/Box';

export default function SearchPage() {
  return (
    <>
      <NavHeader />

      <Box $p="md">
        <SearchBox />
      </Box>

      <Box $p="md">
        <Results />
      </Box>
    </>
  );
}
