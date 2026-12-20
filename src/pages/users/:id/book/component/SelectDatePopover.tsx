import { Controller, useFormContext, useWatch } from 'react-hook-form';
import dayjs from 'dayjs';
import { Popover } from '@/components/ui';
import { DayOfWeek, type DayOfWeek as DayOfWeekType } from '@/types/common.type';
import Button from '@/components/ui/atoms/Button/Button';
import { css } from '@emotion/react';
import Calendar from '@/components/DayPicker';

const dayOfWeek: DayOfWeekType[] = [
  DayOfWeek.SUN,
  DayOfWeek.MON,
  DayOfWeek.TUE,
  DayOfWeek.WED,
  DayOfWeek.THU,
  DayOfWeek.FRI,
  DayOfWeek.SAT,
];

interface SelectDatePopoverProps {
  possibleDays?: DayOfWeekType[];
}

export default function SelectDatePopover({ possibleDays }: SelectDatePopoverProps) {
  const { control } = useFormContext();

  const term = useWatch({ control, name: 'term' });

  const displayDate = term?.from
    ? !term.to || term.from.getTime() === term.to.getTime()
      ? dayjs(term.from).format('YYYY.MM.DD')
      : `${dayjs(term.from).format('YYYY.MM.DD')} ~ ${dayjs(term.to).format('YYYY.MM.DD')}`
    : '날짜를 선택해주세요.';

  const isBeforeToday = (date: Date) => {
    const today = new Date();

    today.setHours(0, 0, 0, 0);

    return date < today;
  };

  const isNotPossibleDay = (date: Date) => {
    if (!possibleDays) return false;

    return !possibleDays.includes(dayOfWeek[date.getDay()]);
  };

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <Button>{displayDate}</Button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          align="start"
          css={(theme) => css`
            overflow: hidden;
            border: 1px solid ${theme.colors.border.default};
            border-radius: ${theme.radius.lg};
            background-color: ${theme.colors.background.box.default};
            box-shadow: ${theme.shadow.sm};
            padding: ${theme.spacing.lg};
          `}
        >
          <Controller
            name="term"
            control={control}
            render={({ field }) => (
              <Calendar
                sizing="compact"
                captionHeight={40}
                navHeight={6}
                daySize={30}
                monthGap={12}
                mode="range"
                formatters={{
                  formatCaption: (date) => date.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long' }),
                  formatWeekdayName: (date) => date.toLocaleDateString('ko-KR', { weekday: 'short' }),
                }}
                selected={field.value}
                onSelect={field.onChange}
                disabled={[isBeforeToday, isNotPossibleDay]}
                numberOfMonths={2}
                animate
              />
            )}
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
