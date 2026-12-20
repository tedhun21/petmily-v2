import { Link } from 'react-router-dom';
import styled from '@emotion/styled';
import type { User } from '@/types/user.type';
import Text from '@/components/ui/atoms/Text/Text';
import { ImageCentered, ImageWrapper } from '@/styles/commonStyle';
import Box from '@/components/ui/Box';
import Flex from '@/components/ui/Flex';
import Button from '@/components/ui/atoms/Button/Button';
import { css } from '@emotion/react';

interface ClientCardProps {
  clientUser: User;
}

export default function ClientCard({ clientUser }: ClientCardProps) {
  const otherUserIds = [clientUser?.id];
  const params = new URLSearchParams();
  params.set('otherUserIds', otherUserIds.sort().join(','));

  return (
    <Box
      $p="lg"
      $br="lg"
      css={(theme) => css`
        border: 1px solid ${theme.colors.border.default};
        background-color: ${theme.colors.background.box.default};
      `}
    >
      <Flex $justify="between">
        <Flex $gap="sm">
          <ClientImage>
            <ImageCentered src={clientUser?.photo ?? '/imgs/user-profile.webp'} alt="client_photo" />
          </ClientImage>
          <Text $size="lg" $weight="bold">
            {clientUser?.nickname}
          </Text>
        </Flex>

        <Button asChild>
          <Link to={`/chats/temp?${params.toString()}`}>채팅하기</Link>
        </Button>
      </Flex>
    </Box>
  );
}

const ClientImage = styled(ImageWrapper)`
  width: 80px;
  height: 80px;
  border-radius: ${({ theme }) => theme.radius.md};
  border: 2px solid ${({ theme }) => theme.colors.border.default};
`;
