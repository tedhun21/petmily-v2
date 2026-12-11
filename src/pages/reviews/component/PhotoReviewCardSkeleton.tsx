import Flex from '@/components/ui/Flex';
import Skeleton from '@/components/Skeleton';
import Box from '@/components/ui/Box';

export default function PhotoReviewCardSkeleton() {
  return (
    <article>
      <Flex $dir="col" $gap="lg">
        {/* 이미지 캐러셀 */}
        <Skeleton width="100%" height="auto" radius="lg">
          <Box $w="100%" css={{ aspectRatio: '1 / 1' }} />
        </Skeleton>

        {/* 리뷰어 정보 및 별점 */}
        <Flex $dir="col" $justify="between" $gap="xs">
          <Flex $align="center" $gap="xs">
            <Skeleton width={65} height={18} />

            <Flex $gap="xs">
              {Array.from({ length: 5 }).map((_, index) => (
                <Skeleton key={index} width={20} height={20} radius="sm" />
              ))}
            </Flex>
          </Flex>

          {/* 리뷰 본문 */}
          <Flex $dir="col" $gap="xs">
            <Skeleton height={16} />
            <Skeleton height={16} />
            <Skeleton width="75%" height={16} />
          </Flex>

          {/* 작성일 */}
          <Flex $justify="end">
            <Skeleton width={65} height={14} />
          </Flex>
        </Flex>

        {/* 펫시터 카드 */}
        <Box
          $p="md"
          $br="md"
          css={{
            border: '2px solid transparent',
          }}
        >
          <Flex $justify="between" $align="center" $gap="sm">
            <Flex $align="center" $gap="sm">
              <Skeleton width={40} height={40} radius="full" />
              <Skeleton width={110} height={16} />
            </Flex>

            <Skeleton width={90} height={36} radius="md" />
          </Flex>
        </Box>
      </Flex>
    </article>
  );
}
