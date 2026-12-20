import styled from '@emotion/styled';

import { useAuthSWR } from '@/hooks/authSWR';

import { fetcher } from '@/api';
import MyPetmily from '@/pages/me/components/MyPetmily';
import { ImageCentered, ImageWrapper } from '@/styles/commonStyle';
import MyPetsitterProfile from './components/MyPetsitterProfile';
import { UserRole } from '@/types/user.type';
import Text from '@/components/ui/atoms/Text/Text';
import Header from '@/components/headers/Header';
import Box from '@/components/ui/Box';
import Flex from '@/components/ui/Flex';
import { Link } from 'react-router-dom';
import Button from '@/components/ui/atoms/Button/Button';
import { ArrowLeft } from 'lucide-react';
import { css } from '@emotion/react';

export default function MyPage() {
  const { data: me } = useAuthSWR('/users/me', fetcher);

  return (
    <>
      <Header>
        <Header.Left>
          <Button variant="transparent" size="icon-lg" asChild>
            <Link
              to="/"
              css={css`
                display: flex;
                justify-content: center;
                align-items: center;
              `}
            >
              <ArrowLeft />
            </Link>
          </Button>
        </Header.Left>
        <Header.Center>
          <Text $size="lg">내 정보</Text>
        </Header.Center>
      </Header>

      <>
        <Box $p="md">
          <Flex $justify="between" $align="center">
            <Flex $gap="lg">
              <MyImage>
                <ImageCentered src={me?.photo ?? '/imgs/user-profile.webp'} alt="user profile image" />
              </MyImage>

              <Flex $dir="col">
                <Text $size="base" $weight="bold">
                  안녕하세요!
                </Text>
                {me?.nickname ? (
                  <Text $size="base" $weight="bold">{`${me?.nickname} 님`}</Text>
                ) : (
                  <Text $size="sm">닉네임을 설정해주세요</Text>
                )}
              </Flex>
            </Flex>
            <Button asChild>
              <Link to="/me/edit">내 정보 수정</Link>
            </Button>
          </Flex>
        </Box>

        {me?.role === UserRole.CLIENT ? (
          <MyPetmily />
        ) : me?.role === UserRole.PETSITTER ? (
          <MyPetsitterProfile petsitter={me.petsitter} />
        ) : null}
      </>
    </>
  );
}

const MyImage = styled(ImageWrapper)`
  width: 60px;
  height: 60px;
  border-radius: ${({ theme }) => theme.radius.md};
  border: 2px solid ${({ theme }) => theme.colors.border.default};
`;
