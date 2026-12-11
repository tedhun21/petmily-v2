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
import { Cat, Dog, SquarePen, Star } from 'lucide-react';
import { PetSpecies } from '@/types/pet.type';
import { ImageCentered, ImageWrapper } from '@/styles/commonStyle';
import styled from '@emotion/styled';
import type { RootState } from '@/store';
import { css } from '@emotion/react';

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
    <Box>
      {data && (
        <section>
          <Flex $dir="col" $gap="lg">
            {data?.map((page) =>
              page?.results?.map((user: User) => (
                <Card key={user.id} to={`/users/${user.id}`}>
                  <PetsitterImageWrapper>
                    <ImageCentered src={user?.photo ?? '/imgs/user-profile.webp'} alt="petsitter_photo" />
                  </PetsitterImageWrapper>

                  <Flex $dir="col" $gap="sm">
                    <span>{user.nickname}</span>

                    <Flex $gap="lg">
                      <Flex $align="center" $gap="xs">
                        <Star
                          size={20}
                          fill="currentColor"
                          css={(theme) => css`
                            color: ${theme.colors.background.accent};
                          `}
                        />
                        <span>{user?.petsitterProfile?.star ? user.petsitterProfile.star.toFixed(1) : '-'}</span>
                      </Flex>
                      <Flex $align="center" $gap="xs">
                        <SquarePen />
                        <span>{user?.petsitterProfile?.reviewCount}</span>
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
                </Card>
              )),
            )}
          </Flex>
        </section>
      )}

      {data && !isEnd && (
        <Flex $justify="center" $align="center">
          <Spinner ref={ref} color="#279EFF" />
        </Flex>
      )}
    </Box>
  );
}

const Card = styled(Link)`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.lg};
  padding: ${({ theme }) => theme.space.lg};
  border-radius: ${({ theme }) => theme.space.xl};
  box-shadow: ${({ theme }) => theme.shadow.dp01};
`;

const PetsitterImageWrapper = styled(ImageWrapper)`
  width: 60px;
  height: 60px;
  border-radius: ${({ theme }) => theme.radius.md};
`;
