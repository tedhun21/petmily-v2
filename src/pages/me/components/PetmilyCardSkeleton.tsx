import Skeleton from '@/components/Skeleton';
import Box from '@/components/ui/Box';
import Flex from '@/components/ui/Flex';

function PetmilyCardSkeleton() {
  return (
    <Box $p="md" $br="md">
      <Flex $dir="col" $gap="lg">
        <Skeleton height="100%" />
        <Skeleton height="100%" radius={8} />
        <Skeleton width="50%" height="1.5rem" />
        <Skeleton width="80%" height="1.25rem" />
      </Flex>
    </Box>
  );
}

export { PetmilyCardSkeleton };
