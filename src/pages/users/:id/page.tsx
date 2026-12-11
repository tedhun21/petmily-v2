import { Link, useParams } from 'react-router-dom';
import useSWR from 'swr';
import { deleter, fetcher, poster } from '@/api';
import { Divider } from '@/styles/commonStyle';
import UserBasicInfo from './component/UserBasicInfo';
import PetsitterInfo from './component/PetsitterInfo';
import PetsitterReviews from './component/PetsitterReviews';
import { UserRole } from '@/types/user.type';
import Header from '@/components/headers/Header';
import Box from '@/components/ui/Box';
import Flex from '@/components/ui/Flex';
import BottomCTA from '@/components/ui/layout/BottomCTA/BottomCTA';
import { BackButton } from '@/components/ui/atoms/Button/Buttons';
import Button from '@/components/ui/atoms/Button/Button';
import { useAuthSWR, useAuthSWRMutation } from '@/hooks/authSWR';
import { toast } from '@/components/toast/toast';
import Spinner from '@/components/Spinner';
import Text from '@/components/ui/atoms/Text/Text';
import { PawPrint, Send } from 'lucide-react';
import { Progress } from '@/components/ui';

export default function ProfilePage() {
  const { id } = useParams();

  const { data: user } = useSWR(id ? `/users/${id}` : null, fetcher);

  const { isLoading, data: paw, mutate } = useAuthSWR(user?.id ? `/paws/status/${user.id}` : null, fetcher);

  const { isMutating: isCreateMutating, trigger: createPawTrigger } = useAuthSWRMutation(
    user?.id ? `/paws` : null,
    poster,
    {
      onSuccess: () => {
        toast.success('paw');
      },
    },
  );
  const { isMutating: isDeleteMutating, trigger: deletePawTrigger } = useAuthSWRMutation(
    user?.id && paw?.isPaw && paw?.id ? `/paws/${paw.id}` : null,
    deleter,
    {
      onSuccess: () => {
        toast.success('unpaw');
      },
    },
  );

  const handlePaw = async () => {
    if (!user?.id) return;

    if (paw.isPaw) {
      await deletePawTrigger({ id: paw.id });
    } else {
      await createPawTrigger({ receiverId: user.id });
    }

    mutate();
  };

  const distribution = user?.petsitterProfile?.distribution ?? [];
  const distributionTotal = distribution.reduce((total: number, { count }: { count: number }) => total + count, 0);
  const progressMax = distributionTotal || 1;

  return (
    <>
      <Header>
        <Header.Left>
          <BackButton />
        </Header.Left>
        <Header.Center>프로필</Header.Center>
      </Header>

      <Box as="main" $p="lg">
        <Flex $dir="col" $gap="xl">
          <UserBasicInfo user={user} />

          <Flex
            $gap="lg"
            css={{
              '> *': {
                flex: 1,
              },
            }}
          >
            <Button onClick={handlePaw} variant="accent">
              {isLoading || isCreateMutating || isDeleteMutating ? (
                <Spinner />
              ) : paw?.id ? (
                <Flex $align="center" $gap="sm">
                  <Text $size="lg" $color="inherit">
                    unpaw
                  </Text>
                  <PawPrint size={24} />
                </Flex>
              ) : (
                <Flex $align="center" $gap="sm">
                  <Text $size="lg" $color="inherit">
                    paw
                  </Text>
                  <PawPrint size={24} fill="currentColor" />
                </Flex>
              )}
            </Button>
            <Button variant="default" asChild>
              <Link to={`/chats/temp?otherUserIds=${user?.id}`}>
                <Flex $align="center" $gap="sm">
                  <Text $size="lg" $color="inherit">
                    message
                  </Text>
                  <Send />
                </Flex>
              </Link>
            </Button>
          </Flex>

          <Divider />

          {user?.role === UserRole.PETSITTER && <PetsitterInfo petsitter={user.petsitterProfile} />}

          <Divider />

          <div>
            {[...distribution]
              .sort((a, b) => b.star - a.star)
              .map(({ star, count }) => (
                <div key={star}>
                  <div>
                    <Text>{star}</Text>
                    <Progress.Root
                      value={count}
                      max={progressMax}
                      style={{
                        height: 8,
                        overflow: 'hidden',
                        borderRadius: 9999,
                        background: '#e5e5e5',
                      }}
                    >
                      <Progress.Indicator
                        style={{
                          display: 'block',
                          width: `${(count / progressMax) * 100}%`,
                          height: '100%',
                          background: '#279eff',
                          transition: 'width 200ms ease',
                        }}
                      />
                    </Progress.Root>
                  </div>
                </div>
              ))}
          </div>

          {user?.role === UserRole.PETSITTER && <PetsitterReviews id={user.id} />}
        </Flex>
      </Box>
      {user?.role === UserRole.PETSITTER && (
        <BottomCTA>
          <Button variant="accent" size="xl" fullWidth asChild>
            <Link to={`/users/${user?.id}/book`}>예약하기</Link>
          </Button>
        </BottomCTA>
      )}
    </>
  );
}
