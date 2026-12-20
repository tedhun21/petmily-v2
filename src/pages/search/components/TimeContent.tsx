import type { MouseEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import styled from '@emotion/styled';
import { useFormContext } from 'react-hook-form';
import dayjs from 'dayjs';
import { timeOptions } from '@/utils/date';
import Flex from '@/components/ui/Flex';

export default function TimeContent() {
  const { setValue, watch } = useFormContext();
  const listRef = useRef<HTMLUListElement>(null);
  const [rowEdges, setRowEdges] = useState({ starts: new Set<number>(), ends: new Set<number>() });

  const startTime = watch('startTime');
  const endTime = watch('endTime');

  // 시간을 선택했을 때
  const handleCapsuleClick = (e: MouseEvent, time: string) => {
    e.stopPropagation();

    const selectedTime = dayjs(time, 'HH:mm');

    if (!startTime && !endTime) {
      setValue('startTime', time);
    } else if (startTime && !endTime) {
      if (selectedTime.isBefore(dayjs(startTime, 'HH:mm')) || selectedTime.isSame(dayjs(startTime, 'HH:mm'))) {
        setValue('startTime', time);
        return;
      }
      setValue('endTime', time);
    } else {
      setValue('startTime', time);
      setValue('endTime', null);
    }
  };

  const isTimeBetween = (time: string) => {
    if (!startTime || !endTime) return false;
    const startTimeTimeDayjs = dayjs(startTime, 'HH:mm');
    const endTimeTimeDayjs = dayjs(endTime, 'HH:mm');
    const timeDayjs = dayjs(time, 'HH:mm');

    return timeDayjs.isAfter(startTimeTimeDayjs, 'minute') && timeDayjs.isBefore(endTimeTimeDayjs, 'minute');
  };

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const updateRowEdges = () => {
      const items = Array.from(list.children) as HTMLElement[];
      const starts = new Set<number>();
      const ends = new Set<number>();

      items.forEach((item, index) => {
        const previousItem = items[index - 1];
        const nextItem = items[index + 1];

        if (!previousItem || previousItem.offsetTop !== item.offsetTop) starts.add(index);
        if (!nextItem || nextItem.offsetTop !== item.offsetTop) ends.add(index);
      });

      setRowEdges({ starts, ends });
    };

    updateRowEdges();

    const observer = new ResizeObserver(updateRowEdges);
    observer.observe(list);

    return () => observer.disconnect();
  }, []);

  return (
    <Flex $dir="col" $gap="lg">
      <Flex $justify="between">
        <span>{'체크인 & 체크아웃'} 시간 선택</span>
      </Flex>
      <List ref={listRef}>
        {timeOptions().map((time: string, index: number) => {
          const inTime = startTime === time;
          const outTime = endTime === time;
          const isBetween = isTimeBetween(time);

          return (
            <CapsuleWrapper
              key={time}
              $isBetween={isBetween}
              $isStartTime={inTime}
              $isEndTime={outTime}
              $hasRange={Boolean(startTime && endTime)}
              $isRowStart={rowEdges.starts.has(index)}
              $isRowEnd={rowEdges.ends.has(index)}
            >
              <Time $selected={inTime || outTime}>
                <CapsuleButton type="button" onClick={(e) => handleCapsuleClick(e, time)} $selected={inTime || outTime}>
                  {time}
                </CapsuleButton>
              </Time>
            </CapsuleWrapper>
          );
        })}
      </List>
    </Flex>
  );
}

const List = styled.ul`
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;
`;

const CapsuleWrapper = styled.div<{
  $isBetween: boolean;
  $isStartTime: boolean;
  $isEndTime: boolean;
  $hasRange: boolean;
  $isRowStart: boolean;
  $isRowEnd: boolean;
}>`
  background-color: ${({ $isBetween, theme }) =>
    $isBetween ? `color-mix(in oklab, ${theme.colors.background.accent}, transparent 80%)` : 'transparent'};
  background: ${({ $isStartTime, $isEndTime, $hasRange, theme }) => {
    if ($hasRange && $isStartTime && !$isEndTime) {
      return `linear-gradient(to right, transparent 50%, color-mix(in oklab, ${theme.colors.background.accent}, transparent 80%) 50%)`;
    }

    if ($hasRange && $isEndTime && !$isStartTime) {
      return `linear-gradient(to left, transparent 50%, color-mix(in oklab, ${theme.colors.background.accent}, transparent 80%) 50%)`;
    }

    return undefined;
  }};
  border-top-left-radius: ${({ $isRowStart, theme }) => ($isRowStart ? theme.spacing.sm : 0)};
  border-bottom-left-radius: ${({ $isRowStart, theme }) => ($isRowStart ? theme.spacing.sm : 0)};
  border-top-right-radius: ${({ $isRowEnd, theme }) => ($isRowEnd ? theme.spacing.sm : 0)};
  border-bottom-right-radius: ${({ $isRowEnd, theme }) => ($isRowEnd ? theme.spacing.sm : 0)};
`;

const Time = styled.li<{ $selected: boolean }>`
  display: flex;
  justify-content: center;
  align-items: center;
  white-space: nowrap;
  border-radius: ${({ theme }) => theme.spacing.md};
  border: 1px solid transparent;

  &:hover {
    border: 1px solid ${({ theme }) => theme.colors.border.default};
  }
`;

const CapsuleButton = styled.button<{ $selected: boolean }>`
  font-variant-numeric: tabular-nums;

  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
  border-radius: ${({ theme }) => theme.spacing.md};
  color: ${({ theme, $selected }) => ($selected ? theme.colors.text.inverse : 'inherit')};
  background-color: ${({ theme, $selected }) => $selected && theme.colors.background.accent};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
`;
