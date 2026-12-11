import { Controller, useFormContext } from 'react-hook-form';
import Calendar from '@/components/DayPicker';

export default function DateContent() {
  const { control } = useFormContext();

  return (
    <Controller
      name="term"
      control={control}
      render={({ field }) => (
        <Calendar
          sizing="fluid"
          captionHeight={72}
          monthGap={12}
          mode="range"
          formatters={{
            formatCaption: (date) => date.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long' }),
            formatWeekdayName: (date) => date.toLocaleDateString('ko-KR', { weekday: 'short' }),
          }}
          selected={field.value}
          onSelect={field.onChange}
          numberOfMonths={2}
          animate
        />
      )}
    />
  );
}
