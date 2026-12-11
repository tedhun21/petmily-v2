import { useEffect } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import Flex from '@/components/ui/Flex';
import TimePicker from '@/components/TimePicker';

const MIN_HOURS = 2; // 최소 2시간
const MIN_DURATION_MINUTES = MIN_HOURS * 60; // 120분

interface IProps {
  possibleStartTime?: string;
  possibleEndTime?: string;
  reservedSlots?: ReservedSlot[];
}

interface ReservedSlot {
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
}

export default function SelectTimes({ possibleStartTime, possibleEndTime, reservedSlots = [] }: IProps) {
  const { setValue, control } = useFormContext();

  const startTime = useWatch({ control, name: 'startTime' });
  const endTime = useWatch({ control, name: 'endTime' });

  const toMinutes = (time: string) => {
    const [hour, minute] = time.split(':').map(Number);

    return hour * 60 + minute;
  };

  // startTime 변경 시, endTime이 startTime + 2시간 미만이면 endTime 초기화
  useEffect(() => {
    if (startTime && endTime) {
      if (toMinutes(endTime) < toMinutes(startTime) + MIN_DURATION_MINUTES) {
        setValue('endTime', '');
      }
    }
  }, [startTime, endTime, setValue]);

  const isWithinTimeRange = (value: string) => {
    const current = toMinutes(value);
    const start = possibleStartTime ? toMinutes(possibleStartTime) : 0;
    const end = possibleEndTime ? toMinutes(possibleEndTime) : 24 * 60;

    return current < start || current > end;
  };

  const isReservedTime = (value: string) => {
    const current = toMinutes(value);

    return reservedSlots.some(({ startTime, endTime }) => {
      const start = toMinutes(startTime);
      const end = toMinutes(endTime);
      return current >= start && current < end;
    });
  };

  // startTime 이전 시간 및 2시간 미만 구간 비활성화 (startTime + 2시간 이후부터만 선택 가능)
  const isBeforeMinDuration = (value: string) => {
    if (!startTime) return false;
    return toMinutes(value) < toMinutes(startTime) + MIN_DURATION_MINUTES;
  };

  return (
    <Flex $align="center" $gap="md">
      <TimePicker
        value={startTime}
        onValueChange={(value) => setValue('startTime', value)}
        hourCycle={12}
        minuteStep={30}
        disabled={[isWithinTimeRange, isReservedTime]}
      />
      <span>~</span>
      <TimePicker
        value={endTime}
        onValueChange={(value) => setValue('endTime', value)}
        hourCycle={12}
        minuteStep={30}
        disabled={[isWithinTimeRange, isReservedTime, isBeforeMinDuration]}
      />
    </Flex>
  );
}
