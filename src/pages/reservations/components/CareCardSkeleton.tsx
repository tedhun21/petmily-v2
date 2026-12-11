import Skeleton from '@/components/Skeleton';
import Box from '@/components/ui/Box';
import Flex from '@/components/ui/Flex';

export default function CareCardSkeleton() {
  return (
    <Box $p="md" $br="lg" $shadow="dp01">
      <Flex $dir="col" $gap="sm">
        {/* 프로필 및 예약 상태 */}
        <Flex $justify="between">
          <Flex $align="center" $gap="sm">
            <Skeleton width={40} height={40} radius="full" />
            <Skeleton width={90} height={16} />
          </Flex>

          <Skeleton width={55} height={20} />
        </Flex>

        {/* 예약 정보 */}
        <Flex $dir="col" $gap="xs">
          <Flex $align="center" $gap="xs">
            <Skeleton width={35} height={14} />
            <Skeleton width={130} height={14} />
          </Flex>

          <Flex $align="center" $gap="xs">
            <Skeleton width={35} height={14} />
            <Skeleton width={100} height={14} />
          </Flex>

          <Flex $align="center" $gap="xs">
            <Skeleton width={65} height={14} />
            <Flex $gap="xs">
              <Skeleton width={35} height={14} />
              <Skeleton width={35} height={14} />
              <Skeleton width={35} height={14} />
            </Flex>
          </Flex>
        </Flex>
      </Flex>
    </Box>
  );
}
