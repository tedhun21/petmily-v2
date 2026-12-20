import { useFormContext, useWatch } from 'react-hook-form';
import useSWR from 'swr';

import Text from '@/components/ui/atoms/Text/Text';
import { useDebounceValue } from '@/hooks/useDebounce';
import { fetcher } from '@/api';
import Flex from '@/components/ui/Flex';
import Box from '@/components/ui/Box';
import Spinner from '@/components/Spinner';
import { MapPin, X } from 'lucide-react';
import Button from '@/components/ui/atoms/Button/Button';
import { useState } from 'react';
import { deleteRecentSearch, getRecentSearches } from '@/utils/localStorage';
import { css } from '@emotion/react';

interface LocationContentProps {
  moveToNextEmptyField: () => void;
}

type RecentLocationSearch = {
  id: number;
  name: string;
};

export default function LocationContent({ moveToNextEmptyField }: LocationContentProps) {
  const { setValue } = useFormContext();
  const [recentSearches, setRecentSearches] = useState<RecentLocationSearch[]>(getRecentSearches('recentSearches'));

  const inputValue = useWatch({ name: 'location' });
  const debouncedInput = useDebounceValue(inputValue, 300);
  const hasInput = Boolean(debouncedInput?.length);

  const { data: suggestData, isLoading: isSuggestDataLoading } = useSWR(
    hasInput ? `/search?index=locations&query=district:${debouncedInput}&size=5` : null,
    fetcher,
  );

  const { data: countLocations } = useSWR('/search/location-count?size=12', fetcher);

  const hasPopularLocations = countLocations?.length > 0;

  const handleSelect = (value: string) => {
    setValue('location', value);
    moveToNextEmptyField();
  };

  const handleDeleteRecent = (id: number) => {
    deleteRecentSearch('recentSearches', id);
    setRecentSearches((prev) => prev.filter((item: RecentLocationSearch) => item.id !== id));
  };

  return (
    <Box $w="100%">
      {hasInput ? (
        <div>
          {isSuggestDataLoading ? (
            <Flex $justify="center" $align="center">
              <Spinner />
            </Flex>
          ) : (
            <Flex as="li" $dir="col">
              {suggestData?.map((location: string, index: number) => (
                <Button key={index} onClick={() => handleSelect(location)} variant="transparent" size="xl" fullWidth>
                  <MapPin />
                  <Text $size="lg">{location}</Text>
                </Button>
              ))}
            </Flex>
          )}
        </div>
      ) : (
        <Flex $dir="col" $gap="sm">
          {/* 최근 검색 */}
          <Box>
            <Text $size="xs" $color="secondary">
              최근 검색 내역
            </Text>
            <Flex $wrap="wrap">
              {recentSearches.length > 0 ? (
                recentSearches.map((search: RecentLocationSearch) => (
                  <Box as="li" key={search.id} $p="xs" $br="md">
                    <Flex $justify="between" $align="center">
                      <Button type="button" onClick={() => handleSelect(search.name)} variant="transparent">
                        <Text $size="sm">{search.name}</Text>
                      </Button>
                      <Button
                        type="button"
                        onClick={() => handleDeleteRecent(search.id)}
                        variant="transparent"
                        size="icon-sm"
                      >
                        <X />
                      </Button>
                    </Flex>
                  </Box>
                ))
              ) : (
                <Text>최근 검색한 동네가 없어요</Text>
              )}
            </Flex>
          </Box>

          {/* 인기 지역 */}
          {hasPopularLocations && (
            <Box $mt="md">
              <Text $size="xs" $color="secondary">
                인기 지역
              </Text>
              <Flex $dir="col" $gap="lg">
                <Text $size="xs">서울</Text>
                <Flex
                  as="ul"
                  $wrap="wrap"
                  $gap="sm"
                  css={css`
                    width: 100%;
                  `}
                >
                  {countLocations.map((location: string) => (
                    <Button key={location} onClick={() => handleSelect(location)} size="xs">
                      {location}
                    </Button>
                  ))}
                </Flex>
              </Flex>
            </Box>
          )}
        </Flex>
      )}
    </Box>
  );
}

