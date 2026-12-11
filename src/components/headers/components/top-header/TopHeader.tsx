import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import styled from '@emotion/styled';
import { Sun, Moon, Send } from 'lucide-react';
import { useAuthSWR, useAuthSWRMutation } from '@/hooks/authSWR';
import { fetcher, poster } from '@/api';
import { ThemeContext } from '../../../../contexts/ThemeProvider';
import Text from '@/components/ui/atoms/Text/Text';
import Flex from '../../../ui/Flex';
import Button from '../../../ui/atoms/Button/Button';
import { DropdownMenu } from '../../../ui';
import { clearAccessToken } from '@/store/slices/authSlice';
import { toast } from '../../../toast/toast';
import { ImageCentered, ImageWrapper } from '@/styles/commonStyle';
import Box from '../../../ui/Box';
import NotificationDropdown from './NotificationDropdown';
import Header from '../../Header';

export default function TopHeader() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isDarkMode, setIsDarkMode } = useContext(ThemeContext);

  const { data: me } = useAuthSWR('/users/me', fetcher);

  // TODO: socket하고 연결
  const { data: hasUnreadNotification } = useAuthSWR('/notifications/unread', fetcher);

  const { data: unreadMessageCount } = useAuthSWR<Record<number, number>>('/chats/unread-count', fetcher);
  const totalUnreadMessageCount = Object.values(unreadMessageCount ?? {}).reduce((total, count) => total + count, 0);

  const { trigger } = useAuthSWRMutation('/auth/signout', poster, {
    onSuccess: () => {
      dispatch(clearAccessToken());
      toast.success('로그아웃 되었어요.');
      navigate('/');
    },
    onError: () => {
      toast.error('로그아웃에 실패했어요. 다시 시도해주세요.');
      dispatch(clearAccessToken());
      navigate('/');
    },
  });

  const handleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };

  // 로그아웃 처리
  const handleLogout = () => {
    trigger();
  };

  return (
    <Header>
      <Header.Left>
        <Link to="/">
          <img src="/imgs/Logo.svg" />
        </Link>
      </Header.Left>

      <Header.Right>
        <Flex $gap="sm">
          <Flex $align="center" $gap="xs">
            <Button type="button" onClick={handleDarkMode} variant="transparent" size="icon-lg">
              {isDarkMode ? <Sun /> : <Moon />}
            </Button>

            {me && (
              <>
                <div style={{ position: 'relative' }}>
                  <NotificationDropdown />

                  {/* {hasUnreadNotification > 0 && (
                    <UnreadCountContainer>
                      <RedBg />
                    </UnreadCountContainer>
                  )} */}
                </div>

                <div style={{ position: 'relative' }}>
                  <Button variant="transparent" size="icon-lg" asChild>
                    <Link to="/chats">
                      <Send />
                    </Link>
                  </Button>

                  {totalUnreadMessageCount > 0 && (
                    <UnreadCountContainer>
                      <RedBg>
                        <Text $size="xs" $color="white">
                          {totalUnreadMessageCount}
                        </Text>
                      </RedBg>
                    </UnreadCountContainer>
                  )}
                </div>
              </>
            )}
          </Flex>

          <Flex $align="center">
            {me ? (
              <DropdownMenu.Root>
                <DropdownMenu.Trigger>
                  <UserImage>
                    <ImageCentered src={me?.photo ? `${me?.photo}` : '/imgs/user-profile.webp'} alt="user_photo" />
                  </UserImage>
                </DropdownMenu.Trigger>

                <DropdownMenu.Portal>
                  <DropdownMenu.Content
                    side="bottom"
                    align="end"
                    css={(theme) => ({
                      zIndex: theme.zIndex.dropdownMenu,
                    })}
                  >
                    <Box $bg="default" $p="sm" $br="sm">
                      <Flex $dir="col">
                        <Button variant="transparent" size="lg">
                          <Link to="/me">내 정보</Link>
                        </Button>

                        <Button type="button" onClick={handleLogout} variant="error" size="lg">
                          로그아웃
                        </Button>
                      </Flex>
                    </Box>
                  </DropdownMenu.Content>
                </DropdownMenu.Portal>
              </DropdownMenu.Root>
            ) : (
              <Button variant="link" size="sm">
                <Link to="/sign">로그인/회원가입</Link>
              </Button>
            )}
          </Flex>
        </Flex>
      </Header.Right>
    </Header>
  );
}

const UnreadCountContainer = styled.div`
  position: absolute;
  top: 0;
  right: 0;
`;

const RedBg = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 1px 5px;
  background-color: ${({ theme }) => theme.colors.background.error};
  border-radius: ${({ theme }) => theme.radius.full};
`;

const UserImage = styled(ImageWrapper)`
  width: 40px;
  height: 40px;

  padding: 2px;
  border: 2px solid ${({ theme }) => theme.colors.background.box.accent};
  border-radius: ${({ theme }) => theme.radius.md};
`;
