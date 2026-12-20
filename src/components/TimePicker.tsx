import Button from '@/components/ui/atoms/Button/Button';
import { Popover, RadioGroup } from '@/components/ui';
import { css } from '@emotion/react';
import styled from '@emotion/styled';
import { useState } from 'react';

type HourCycle = 12 | 24;
export type TimeRange = { start: string; end: string };
type DisabledTime = (value: string) => boolean;
type MinuteStep = 1 | 5 | 10 | 20 | 30 | 60;
type Meridiem = 'am' | 'pm';

const HOUR_OPTIONS_24 = Array.from({ length: 24 }, (_, hour) => String(hour).padStart(2, '0'));
const HOUR_OPTIONS_12 = Array.from({ length: 12 }, (_, index) => String(index === 0 ? 12 : index).padStart(2, '0'));

const getMinuteOptions = (minuteStep: MinuteStep) =>
  Array.from({ length: Math.ceil(60 / minuteStep) }, (_, index) => String(index * minuteStep).padStart(2, '0')).filter(
    (minute) => Number(minute) < 60,
  );

const to24Hour = (hour12: string, meridiem: Meridiem) => {
  const hour = (Number(hour12) % 12) + (meridiem === 'pm' ? 12 : 0);
  return String(hour).padStart(2, '0');
};

interface TimePickerProps {
  value: string; // HH:mm
  onValueChange: (value: string) => void;
  hourCycle?: HourCycle;
  minuteStep?: MinuteStep;
  disabled?: DisabledTime | DisabledTime[];
}

export default function TimePicker({
  value = '',
  onValueChange,
  hourCycle = 12,
  minuteStep = 1,
  disabled,
}: TimePickerProps) {
  const is12Hour = hourCycle === 12;

  const [hour = '', minute = ''] = value.split(':');
  const [pendingMeridiem, setPendingMeridiem] = useState<Meridiem | ''>('');

  const getMeridiem = (hour24: number): Meridiem => (hour24 < 12 ? 'am' : 'pm');
  const currentHour24 = Number(hour || 0);
  const meridiem = value ? getMeridiem(currentHour24) : pendingMeridiem;
  const currentMeridiem = meridiem || 'am';
  const displayHour = value ? (is12Hour ? String(currentHour24 % 12 || 12).padStart(2, '0') : hour) : '';

  const hourOptions = is12Hour ? HOUR_OPTIONS_12 : HOUR_OPTIONS_24;
  const minuteOptions = getMinuteOptions(minuteStep);
  const disabledRules = disabled ? (Array.isArray(disabled) ? disabled : [disabled]) : [];

  const handleHourChange = (nextHour: string) => {
    const nextHour24 = hourCycle === 24 ? nextHour : to24Hour(nextHour, currentMeridiem);

    onValueChange(`${nextHour24}:${minute || '00'}`);
  };

  const handleTimeChange = (nextMinute: string) => {
    onValueChange(`${hour || '00'}:${nextMinute}`);
  };

  const handleMeridiemChange = (nextMeridiem: string) => {
    if (nextMeridiem !== 'am' && nextMeridiem !== 'pm') return;

    if (!value) {
      setPendingMeridiem(nextMeridiem);
      return;
    }

    const nextHour24 = Number(to24Hour(displayHour, nextMeridiem));
    const nextMinute = Number(minute || 0);

    if (isTimeDisabled(nextHour24, nextMinute)) return;

    onValueChange(`${String(nextHour24).padStart(2, '0')}:${minute || '00'}`);
  };

  const isTimeDisabled = (hour24: number, minuteValue: number) => {
    const timeValue = `${String(hour24).padStart(2, '0')}:${String(minuteValue).padStart(2, '0')}`;
    return disabledRules.some((rule) => rule(timeValue));
  };

  const isHourDisabled = (selectedHour: string) =>
    minuteOptions.every((selectedMinute) =>
      isTimeDisabled(
        hourCycle === 24 ? Number(selectedHour) : Number(to24Hour(selectedHour, currentMeridiem)),
        Number(selectedMinute),
      ),
    );

  const isMinuteDisabled = (selectedMinute: string) => isTimeDisabled(currentHour24, Number(selectedMinute));

  const isMeridiemDisabled = (candidateMeridiem: Meridiem) =>
    hourOptions.every((selectedHour) =>
      minuteOptions.every((selectedMinute) =>
        isTimeDisabled(Number(to24Hour(selectedHour, candidateMeridiem)), Number(selectedMinute)),
      ),
    );

  const meridiemLabel = currentMeridiem === 'am' ? '오전' : '오후';

  const displayTime = value ? `${displayHour}:${minute}` : '';
  const displayMeridiem = is12Hour && meridiem ? meridiemLabel : '';
  const displayValue = [displayMeridiem, displayTime].filter(Boolean).join(' ') || '시간 선택';

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <Button type="button">{displayValue}</Button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          side="bottom"
          align="start"
          css={(theme) => css`
            display: flex;
            background-color: ${theme.colors.background.box.default};
            width: max-content;
            height: 300px;
            overflow: hidden;
            box-shadow: ${theme.shadow.md};
            border: 1px solid ${theme.colors.border.default};
            border-radius: ${theme.radius.md};
          `}
        >
          {is12Hour && (
            <StyledRadioGroup value={meridiem} onValueChange={handleMeridiemChange}>
              <StyledRadioGroupItem key="am" value="am" disabled={isMeridiemDisabled('am')}>
                {'오전'}
              </StyledRadioGroupItem>
              <StyledRadioGroupItem key="pm" value="pm" disabled={isMeridiemDisabled('pm')}>
                {'오후'}
              </StyledRadioGroupItem>
            </StyledRadioGroup>
          )}

          <StyledRadioGroup value={displayHour} onValueChange={handleHourChange}>
            {hourOptions.map((hour) => (
              <StyledRadioGroupItem key={`hour-${hour}`} value={hour} disabled={isHourDisabled(hour)}>
                {hour}
              </StyledRadioGroupItem>
            ))}
          </StyledRadioGroup>

          <StyledRadioGroup value={minute} onValueChange={handleTimeChange}>
            {minuteOptions.map((minute) => (
              <StyledRadioGroupItem key={`minute-${minute}`} value={minute} disabled={isMinuteDisabled(minute)}>
                {minute}
              </StyledRadioGroupItem>
            ))}
          </StyledRadioGroup>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

const StyledRadioGroup = styled(RadioGroup.Root)`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => theme.spacing.sm};

  overflow-y: auto;
  > * {
    flex-shrink: 0;
  }
`;

const StyledRadioGroupItem = styled(RadioGroup.Item)`
  padding: ${({ theme }) => theme.spacing.md};
  border-radius: ${({ theme }) => theme.radius.md};

  &[data-state='checked'] {
    color: ${({ theme }) => theme.colors.text.inverse};
    background-color: ${({ theme }) => theme.colors.background.accent};
  }

  &[disabled] {
    color: ${({ theme }) => theme.colors.text.disabled};
  }
`;
