import { fetcher } from '@/api';
import { useAuthSWRInfinite } from '@/hooks/authSWR';
import PetItem from './PetItem';
import type { Pet } from '@/types/pet.type';
import type { OffsetResponse } from '@/types/common.type';
import Flex from '@/components/ui/Flex';

const LIMIT = 5;

export default function SelectPets() {
  const getKey = (pageIndex: number, previousPageData: OffsetResponse<Pet> | null) => {
    if (previousPageData && previousPageData.results.length === 0) return null;
    return `/pets?page=${pageIndex + 1}&limit=${LIMIT}`;
  };

  const { data, size, setSize, error } = useAuthSWRInfinite(getKey, fetcher);
  const isEnd = data && data[data.length - 1]?.results?.length < LIMIT;

  if (error) {
    return (
      <Flex $justify="center" $align="center">
        <span>데이터를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</span>
      </Flex>
    );
  }

  return (
    <>
      {data && data[0].results?.length > 0 && (
        <Flex as="ul" $gap="lg">
          {data &&
            data[0].results?.length > 0 &&
            data?.map((page) => page?.results.map((pet: Pet) => <PetItem key={pet.id} pet={pet} />))}

          {!isEnd && (
            <Flex $justify="center" $align="center">
              <button onClick={() => setSize(size + 1)}>
                {/* TODO */}
                {/* <FiMoreHorizontal size="40px" color="#279EFF" /> */}
              </button>
            </Flex>
          )}
        </Flex>
      )}
    </>
  );
}
