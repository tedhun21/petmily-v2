import { useEffect, useMemo } from 'react';
import useSWRInfinite from 'swr/infinite';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useInView } from 'react-intersection-observer';
import { fetcher } from '@/api';
import Spinner from '@/components/Spinner';
import type { Petsitter, User } from '@/types/user.type';
import type { OffsetResponse } from '@/types/common.type';
import Flex from '@/components/ui/Flex';
import Box from '@/components/ui/Box';
import { Cat, Dog, MapPin, Star } from 'lucide-react';
import { PetSpecies } from '@/types/pet.type';
import { ImageCentered, ImageWrapper } from '@/styles/commonStyle';
import styled from '@emotion/styled';
import type { RootState } from '@/store';
import { css } from '@emotion/react';
import Text from '@/components/ui/atoms/Text/Text';

const LIMIT = 10;

export default function Results() {
  const search = useSelector((state: RootState) => state.search);
  const searchQuery = useMemo(() => {
    return Object.entries(search)
      .filter((entry): entry is [string, string] => Boolean(entry[1]))
      .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
      .join('&');
  }, [search]);

  const { ref, inView } = useInView();

  const getKey = (pageIndex: number, previousPageData: OffsetResponse<Petsitter> | null) => {
    if (!searchQuery) return null;

    if (previousPageData && previousPageData.results?.length === 0) return null;

    return `/users/petsitters/possible?${searchQuery}&page=${pageIndex + 1}&limit=${LIMIT}`;
  };

  const { isLoading, isValidating, data, setSize, error } = useSWRInfinite(getKey, fetcher);

  // const isEmpty = data?.[0]?.results?.length === 0;
  const lastPage = data?.[data.length - 1];
  const isEnd = lastPage?.pagination ? lastPage.pagination.page >= lastPage.pagination.totalPages : false;

  useEffect(() => {
    if (inView && !isEnd && !isValidating && !error) {
      setSize((prev) => prev + 1);
    }
  }, [inView, isEnd, isValidating, setSize, error]);

  if (isLoading) {
    return (
      <Flex $justify="center" $align="center">
        <Spinner
          css={(theme) => css`
            color: ${theme.colors.text.accent};
          `}
        />
      </Flex>
    );
  }

  if (error) {
    return <div>데이터를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</div>;
  }

  return (
    <>
      {data && (
        <Flex $dir="col" $gap="lg">
          {data?.map((page) =>
            page?.results?.map((user: User) => (
              <Link key={user.id} to={`/users/${user.id}`}>
                <Box
                  $p="lg"
                  $br="xl"
                  $shadow="md"
                  css={(theme) => css`
                    border: 1px solid ${theme.colors.border.default};
                    transition:
                      box-shadow 180ms ease,
                      transform 0.2s ease;

                    &:hover {
                      transform: translateY(-2px);
                      box-shadow: ${theme.shadow.md};
                    }
                  `}
                >
                  <Flex $justify="between" css={{ width: '100%' }}>
                    <Flex $gap="md">
                      <PetsitterImageWrapper>
                        <ImageCentered src={user?.photo ?? '/imgs/user-profile.webp'} alt="petsitter_photo" />
                      </PetsitterImageWrapper>

                      <Flex $dir="col" $justify="between">
                        <span>{user.nickname}</span>

                        <Flex $gap="sm">
                          <Flex $align="center" $gap="xs">
                            <Star
                              size={16}
                              fill="currentColor"
                              css={(theme) => css`
                                color: ${theme.colors.background.accent};
                              `}
                            />
                            <Text $size="lg" $weight="bold">
                              {user?.petsitterProfile?.star ? user.petsitterProfile.star.toFixed(1) : '-'}
                            </Text>
                          </Flex>
                          <Flex $align="center" $gap="xs">
                            <Text $size="xs" $color="secondary">
                              (리뷰 {user?.petsitterProfile?.reviewCount}개)
                            </Text>
                          </Flex>
                        </Flex>

                        <Flex $align="center" $gap="xs">
                          <MapPin size={16} />
                          <LocationList>
                            {user?.petsitterProfile?.possibleLocations?.map((location) => (
                              <Text key={location} $size="xs" $color="secondary">
                                {location}
                              </Text>
                            ))}
                          </LocationList>
                        </Flex>
                      </Flex>
                    </Flex>

                    <ul>
                      <Flex $gap="xs">
                        {user?.petsitterProfile?.possiblePetSpecies?.map((species: PetSpecies) => (
                          <li key={species}>
                            {species === PetSpecies.DOG ? <Dog /> : species === PetSpecies.CAT ? <Cat /> : null}
                          </li>
                        ))}
                      </Flex>
                    </ul>
                  </Flex>
                </Box>
              </Link>
            )),
          )}
        </Flex>
      )}

      {data && !isEnd && (
        <Flex $justify="center" $align="center">
          <Spinner ref={ref} color="#279EFF" />
        </Flex>
      )}
    </>
  );
}

const PetsitterImageWrapper = styled(ImageWrapper)`
  width: 80px;
  height: 80px;
  border-radius: ${({ theme }) => theme.radius.md};
`;

const LocationList = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;

  /* 마지막 요소를 제외한 요소 뒤에 가운데 점 추가 */
  & > *:not(:last-child)::after {
    content: '·';
    margin-left: 6px;
    color: inherit; /* 또는 원하는 색상 코드 (예: #999) */
  }
`;
