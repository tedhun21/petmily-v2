import Flex from '@/components/ui/Flex';
import { SquarePen } from 'lucide-react';

interface IProps {
  totalStarSum: number | null;
  reviewCount: number | null;
}

export function PetsitterFeedback({ totalStarSum, reviewCount }: IProps) {
  const average =
    typeof totalStarSum === 'number' && typeof reviewCount === 'number' && reviewCount > 0
      ? Math.round((totalStarSum / reviewCount) * 10) / 10
      : null;
  return (
    <Flex $align="center" $gap="4xl">
      <Flex $dir="col" $align="center" $gap="sm">
        <span>{average ?? '-'}</span>
        {/* TODO */}
        {/* <ReadOnlyRating size="20px" value={average ?? 0} /> */}
      </Flex>
      <Flex $dir="col" $align="center" $gap="sm">
        <span>{reviewCount}</span>
        <SquarePen />
      </Flex>
    </Flex>
  );
}
