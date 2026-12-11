import NavHeader from '@/components/headers/NavigationHeader';
import Results from './components/Results';
import SearchBox from './components/SearchBox';

export default function SearchPage() {
  return (
    <>
      <NavHeader />

      <SearchBox />

      <Results />
    </>
  );
}
