import dayjs from 'dayjs';
import styled from '@emotion/styled';
import { Camera } from 'lucide-react';

import Box from '@/components/ui/Box';
import Flex from '@/components/ui/Flex';
import Text from '@/components/ui/atoms/Text/Text';
import { Divider, ImageCentered, ImageWrapper } from '@/styles/commonStyle';
import type { JournalActivity } from '@/types/journal.type';
import { JOURNAL_ACTIVITY_CONFIGS } from '@/constants/journalActivity.constants';
import { Link } from 'react-router-dom';
import { css } from '@emotion/react';

interface LatestActivitiesCardProps {
  reservationId: number;
  activities?: JournalActivity[];
}

export default function LatestActivitiesCard({ reservationId, activities = [] }: LatestActivitiesCardProps) {
  if (!activities.length) return null;

  return (
    <Box
      $p="md"
      $br="lg"
      css={(theme) => css`
        border: 1px solid ${theme.colors.border.default};
      `}
    >
      <Flex $dir="col" $gap="md">
        <Text $size="lg" $weight="bold">
          최근 돌봄 기록
        </Text>

        <ActivityList>
          {activities.map((activity) => {
            const config =
              JOURNAL_ACTIVITY_CONFIGS.find(({ type }) => type === activity.type) ??
              JOURNAL_ACTIVITY_CONFIGS.find(({ type }) => type === 'NOTE')!;
            const Icon = config.icon;

            return (
              <ActivityItem key={activity.id}>
                <ActivityIcon aria-hidden="true">
                  <Icon size={19} />
                </ActivityIcon>
                <Flex $dir="col" $gap="xs" css={{ width: '100%' }}>
                  <Flex $justify="between" $align="center" $gap="sm">
                    <Flex $align="center" $gap="xs">
                      <Text $weight="bold">{config.label}</Text>
                      <Text $size="sm" $color="secondary">
                        · {activity.pet?.name ?? '반려동물'}
                      </Text>
                    </Flex>
                    <Text $size="xs" $color="secondary">
                      {activity.recordedAt ? dayjs(activity.recordedAt).format('MM월 DD일 HH:mm') : ''}
                    </Text>
                  </Flex>
                  {activity.body && <ActivityBody>{activity.body}</ActivityBody>}
                  {activity.photos?.length > 0 && (
                    <PhotoList>
                      {activity.photos.slice(0, 3).map((photo, index) => (
                        <Photo key={`${photo}-${index}`}>
                          <ImageCentered src={photo} alt={`${config.label} 사진`} />
                        </Photo>
                      ))}
                      {activity.photos.length > 3 && (
                        <PhotoCount>
                          <Camera size={14} /> +{activity.photos.length - 3}
                        </PhotoCount>
                      )}
                    </PhotoList>
                  )}
                </Flex>
              </ActivityItem>
            );
          })}
        </ActivityList>

        <Divider />

        <Flex $justify="center">
          <Link to={`/reservations/${reservationId}/journal`}>전체 기록 보기</Link>
        </Flex>
      </Flex>
    </Box>
  );
}

const ActivityList = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.md};
`;

const ActivityItem = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  padding-bottom: ${({ theme }) => theme.spacing.md};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border.divider.default};
  &:last-child {
    padding-bottom: 0;
    border-bottom: 0;
  }
`;

const ActivityIcon = styled.div`
  display: grid;
  flex: 0 0 36px;
  width: 36px;
  height: 36px;
  place-items: center;
  color: ${({ theme }) => theme.colors.text.accent};
  background: ${({ theme }) => theme.colors.background.box.accent};
  border-radius: ${({ theme }) => theme.radius.md};
`;

const ActivityBody = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.text.primary};
  ${({ theme }) => theme.typography.scale.sm};
`;

const PhotoList = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.xs};
`;

const Photo = styled(ImageWrapper)`
  width: 64px;
  height: 64px;
  border-radius: ${({ theme }) => theme.radius.md};
`;

const PhotoCount = styled.div`
  display: flex;
  align-items: center;
  gap: 2px;
  color: ${({ theme }) => theme.colors.text.secondary};
  ${({ theme }) => theme.typography.scale.xs};
`;
