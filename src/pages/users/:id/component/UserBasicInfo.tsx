import styled from '@emotion/styled';
import { ImageCentered, ImageWrapper } from '@/styles/commonStyle';
import { UserRole, type User } from '@/types/user.type';
import Box from '@/components/ui/Box';
import Flex from '@/components/ui/Flex';
import Text from '@/components/ui/atoms/Text/Text';
import Spinner from '@/components/Spinner';
import { Star } from 'lucide-react';
import { css } from '@emotion/react';

interface IProps {
  user: User;
}

export default function UserBasicInfo({ user }: IProps) {
  // TODO: Skeleton
  if (!user) {
    return <Spinner />;
  }

  return (
    <Box $w="100%">
      <Flex $dir="col" $gap="sm">
        <Flex $gap="lg">
          <UserImageWrapper>
            <ImageCentered src={user.photo ?? '/imgs/user-profile.webp'} alt="user_photo" />
          </UserImageWrapper>

          <Flex $dir="col" $gap="xs">
            <Text $size="base">{user?.nickname}</Text>
            <Text $size="xs" $color="secondary">
              {user.role === UserRole.PETSITTER ? '펫시터' : '일반 회원'}
            </Text>
            {user.role === UserRole.PETSITTER ? (
              <Flex $align="center" $gap="sm">
                <Star
                  fill="currentColor"
                  css={(theme) => css`
                    color: ${theme.colors.text.accent};
                  `}
                />
                <Text $size="lg">{user?.petsitterProfile?.star ? user?.petsitterProfile?.star.toFixed(1) : '-'}</Text>
                <Text $size="sm">({`${user?.petsitterProfile?.reviewCount}개`})</Text>
              </Flex>
            ) : null}
          </Flex>
        </Flex>
        <Body>{user.body}</Body>
      </Flex>
    </Box>
  );
}

const UserImageWrapper = styled(ImageWrapper)`
  width: 80px;
  height: 80px;
  border-radius: ${({ theme }) => theme.radius.md};
`;

const Body = styled.p`
  ${({ theme }) => theme.typography.scale.sm};
`;
