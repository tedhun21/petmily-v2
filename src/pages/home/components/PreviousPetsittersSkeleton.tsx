import Flex from '@/components/ui/Flex';
import Skeleton from '@/components/Skeleton';

export default function UsedPetsittersSkeleton() {
  return (
    <Flex $gap="sm">
      <Skeleton width={60} height={60} radius="full" />

      <Flex $dir="col" $justify="between">
        <Skeleton width="80%" height={12} />
        <Skeleton width="85%" height={12} />
        <Skeleton width="70%" height={12} />
      </Flex>
    </Flex>
  );
}
