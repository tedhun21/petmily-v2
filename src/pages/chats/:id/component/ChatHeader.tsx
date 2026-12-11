import styled from '@emotion/styled';
import { Menu } from 'lucide-react';
import Text from '@/components/ui/atoms/Text/Text';
import { useChatRoomContext } from '../context/ChatProvider';
import Header from '@/components/headers/Header';
import { BackButton } from '@/components/ui/atoms/Button/Buttons';
import Button from '@/components/ui/atoms/Button/Button';
import Flex from '@/components/ui/Flex';
import Box from '@/components/ui/Box';
import { ImageCentered, ImageWrapper } from '@/styles/commonStyle';
import { Link } from 'react-router-dom';
import { Dialog } from '@/components/ui';
import { css } from '@emotion/react';
import { keyframes } from '@emotion/react';

export default function ChatHeader() {
  const { meMember, otherMembers } = useChatRoomContext();

  const title = otherMembers
    ?.map((member) => member.user.nickname)
    .filter(Boolean)
    .join(', ');

  const participantCount = otherMembers && otherMembers.length > 0 ? otherMembers.length + 1 : undefined;

  return (
    <Header
      css={(theme) => ({
        boxShadow: theme.shadow.dp01,
      })}
    >
      <Header.Left>
        <BackButton />
      </Header.Left>

      <Header.Center>
        <Text $size="xl">{title}</Text>
      </Header.Center>

      <Header.Right>
        <Dialog.Root>
          <Dialog.Trigger asChild>
            <Button type="button" variant="transparent">
              <Menu />
            </Button>
          </Dialog.Trigger>

          <Dialog.Portal>
            <Dialog.Overlay
              css={css`
                position: fixed;
                inset: 0;
                background: rgba(15, 23, 42, 0.48);
                opacity:0;
                animation:${fadeIn} 160ms ease-out forwards;
                &[data-state='closed'] {
                animation:${fadeOut} 120ms ease-in forwards;
              `}
            />
            <Dialog.Content
              css={css`
                position: fixed;
                top: 0;
                right: 0;
                height: 100%;
                width: 45%;
                transform: translateX(100%);
                animation: ${slideRightIn} 160ms ease-out forwards;
                &[data-state='closed'] {
                  animiation: ${slideRightOut} 120ms ease-in forwards;
                }
              `}
            >
              <Box $bg="default" $h="100%">
                <Flex>
                  <Text>참여자</Text>
                  <Text color="accent">{participantCount}</Text>
                </Flex>

                <Flex $dir="col">
                  {meMember && (
                    <Link to={`/users/${meMember.user.id}`}>
                      <Box $p="sm">
                        <Flex $align="center" $gap="sm">
                          <MemberImage>
                            <ImageCentered
                              src={meMember.user.photo ? `${meMember.user.photo}` : '/imgs/user-profile.webp'}
                            />
                          </MemberImage>
                          <span>me</span>
                        </Flex>
                      </Box>
                    </Link>
                  )}

                  {otherMembers?.map((member) => (
                    <Link to={`/users/${member.user.id}`} key={member.user.id}>
                      <Box $p="sm">
                        <Flex $align="center" $gap="sm">
                          <MemberImage>
                            <ImageCentered
                              src={member.user.photo ? `${member.user.photo}` : '/imgs/user-profile.webp'}
                            />
                          </MemberImage>
                          <span>{member.user.nickname || '알 수 없는 사용자'}</span>
                        </Flex>
                      </Box>
                    </Link>
                  ))}
                </Flex>
              </Box>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </Header.Right>
    </Header>
  );
}

const MemberImage = styled(ImageWrapper)`
  width: 40px;
  height: 40px;
  border-radius: ${({ theme }) => theme.radius.md};
`;

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const fadeOut = keyframes`
  from { opacity: 1; }
  to { opacity: 0; }
`;

const slideRightIn = keyframes`
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
`;

const slideRightOut = keyframes`
  from {
    transform: translateX(0);
    opacity: 1;
  }
  to {
    transform: translateX(100%);
    opacity: 0;
  }
`;
