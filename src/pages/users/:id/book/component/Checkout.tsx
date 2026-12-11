import { useState } from 'react';
import useSWR from 'swr';
import dayjs from 'dayjs';
import Text from '@/components/ui/atoms/Text/Text';
import { timeRange } from '@/utils/date';
import Confirm from './Confirm';
import { fetcher } from '@/api';
import Flex from '@/components/ui/Flex';
import Box from '@/components/ui/Box';
import Button from '@/components/ui/atoms/Button/Button';
import { useFormContext } from 'react-hook-form';
import type { User } from '@/types/user.type';
import type { FormValues } from '../page';

interface IProps {
  petsitterUser: User;
}

export default function Checkout({ petsitterUser }: IProps) {
  const [isConfirmed, setIsConfirmed] = useState(false);
  const {
    watch,
    formState: { isValid },
  } = useFormContext<FormValues>();

  const term = watch('term');
  const startTime = watch('startTime');
  const endTime = watch('endTime');
  const address = watch('address');
  const detailAddress = watch('detailAddress');

  const { data: petsitter } = useSWR<User>(petsitterUser.id ? `/users/${petsitterUser.id}` : null, fetcher);

  const startStr = term?.from ? dayjs(term.from).format('YYYY-MM-DD') : '';
  const endStr = term?.to ? dayjs(term.to).format('YYYY-MM-DD') : '';
  const dateDisplay = !endStr || startStr === endStr ? startStr : `${startStr} ~ ${endStr}`;

  return (
    <Flex $dir="col" css={{ height: '100%' }}>
      <Box $p="md" css={{ flex: 1, overflowY: 'auto' }}>
        <Flex $dir="col" $gap="xl">
          {petsitter && (
            <Box $p="lg" $bg="default" $br="lg" $shadow="dp01">
              <Text $size="lg" $weight="bold">
                {petsitter.nickname} 펫시터
              </Text>
            </Box>
          )}

          <Box $p="lg" $bg="default" $br="lg" $shadow="dp01">
            <Text $size="lg" $weight="bold">
              예약 정보
            </Text>

            <Box $mt="lg">
              <Flex $dir="col" $gap="md">
                <Flex $justify="between" $align="center">
                  <Text $size="base" $weight="bold">
                    예약 날짜
                  </Text>
                  <Text $size="sm">{dateDisplay}</Text>
                </Flex>
                <Flex $justify="between" $align="center">
                  <Text $size="base" $weight="bold">
                    예약 시간
                  </Text>
                  <Text $size="sm">{timeRange(startTime || '', endTime || '')}</Text>
                </Flex>
                <Flex $justify="between" $align="start">
                  <Text $size="base" $weight="bold">
                    방문 주소
                  </Text>
                  <Text $size="sm" css={{ textAlign: 'right', flex: 1, marginLeft: '20px' }}>
                    {address} {detailAddress}
                  </Text>
                </Flex>
              </Flex>
            </Box>
          </Box>
        </Flex>
      </Box>

      <Box $p="md" css={{ flexShrink: 0 }}>
        <Confirm value={isConfirmed} onValueChange={setIsConfirmed} />
        <Button disabled={!isValid || !isConfirmed} type="submit" variant="accent" size="xl" fullWidth>
          예약하기
        </Button>
      </Box>
    </Flex>
  );
}
