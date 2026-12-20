import { useEffect } from 'react';
import styled from '@emotion/styled';
import { useInView } from 'react-intersection-observer';
import { useAuthSWRInfinite } from '@/hooks/authSWR';
import PetmilyCard from './PetmilyCard';
import { fetcher } from '@/api';
import Spinner from '@/components/Spinner';
import type { Pet } from '@/types/pet.type';
import type { OffsetResponse } from '@/types/common.type';
import Flex from '@/components/ui/Flex';
import Button from '@/components/ui/atoms/Button/Button';
import { Link } from 'react-router-dom';
import { PetmilyCardSkeleton } from './PetmilyCardSkeleton';

const LIMIT = 5;

export default function MyPetContainer() {
  const { ref, inView } = useInView();

  const getKey = (pageIndex: number, previousPageData: OffsetResponse<Pet> | null) => {
    if (previousPageData && !previousPageData.results.length) return null;
    return `/pets?page=${pageIndex + 1}&limit=${LIMIT}`;
  };

  const { data, setSize, isLoading, isValidating, error } = useAuthSWRInfinite(getKey, fetcher);

  const isEmpty = data?.[0]?.results?.length === 0;

  const lastPage = data?.[data.length - 1];
  const isEnd = lastPage?.pagination ? lastPage.pagination.page >= lastPage.pagination.totalPages : false;

  useEffect(() => {
    if (inView && !isEnd && !isValidating && !error) {
      setSize((prev) => prev + 1);
    }
  }, [inView, setSize, isEnd, isValidating, error]);

  if (error) {
    return (
      <Flex $justify="center" $align="center">
        <span>데이터를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</span>
      </Flex>
    );
  }

  if (isLoading) {
    return (
      <CardContainer>
        {Array.from({ length: LIMIT }).map((_, index) => (
          <PetmilyCardSkeleton key={index} />
        ))}
      </CardContainer>
    );
  }

  if (isEmpty) {
    return (
      <Flex $dir="col" $align="center">
        <span>등록된 펫밀리가 없습니다.</span>
        <span>프로필을 등록하면 빠른 예약이 가능해요!</span>
        <Button asChild>
          <Link to="/me/register">등록 하기</Link>
        </Button>
      </Flex>
    );
  }

  return (
    <CardContainer>
      {data &&
        Array.isArray(data) &&
        data?.map((page) => page?.results.map((pet: Pet) => <PetmilyCard key={pet.id} pet={pet} />))}

      {!isEnd && (
        <Flex ref={ref} $justify="center" $align="center">
          <Spinner color="#279EFF" />
        </Flex>
      )}
    </CardContainer>
  );
}

const CardContainer = styled.ul`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  grid-gap: ${({ theme }) => theme.spacing.md};
  width: 100%;
`;
