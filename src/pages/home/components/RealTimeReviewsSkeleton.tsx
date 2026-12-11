import Flex from '@/components/ui/Flex';
import Box from '@/components/ui/Box';
import Skeleton from '@/components/Skeleton';

export default function RealTimeReviewCardSkeleton() {
  return (
    <Box $p="lg" $bg="default" $br="lg">
      <Flex $dir="col" $gap="md">
        {/* 프로필 및 별점 */}
        <Flex $dir="row" $justify="between" $align="start">
          <Flex $align="center" $gap="xs">
            <Skeleton width={36} height={36} radius="full" />
            <Skeleton width={65} height={14} />
          </Flex>

          <Flex $align="center" $gap="xs">
            <Skeleton width={20} height={20} radius="sm" />
            <Skeleton width={24} height={14} />
          </Flex>
        </Flex>

        {/* 리뷰 내용 및 작성일 */}
        <Flex $dir="col" $gap="2xl">
          <Flex $dir="col" $gap="xs">
            <Skeleton height={14} />
            <Skeleton height={14} />
            <Skeleton width="75%" height={14} />
          </Flex>

          <Flex $justify="end">
            <Skeleton width={65} height={12} />
          </Flex>
        </Flex>
      </Flex>
    </Box>
  );
}
