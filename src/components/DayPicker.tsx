import { DayPicker as ReactDayPicker, type DayPickerProps } from '@daypicker/react';
import { css, keyframes } from '@emotion/react';
import styled from '@emotion/styled';

type Sizing = 'compact' | 'fluid';
type Direction = 'row' | 'column';

type CalendarProps = {
  sizing?: Sizing;
  direction?: Direction;
  daySize?: number;
  captionHeight?: number;
  navHeight?: number;
  monthGap?: number;
} & DayPickerProps;

export default function DayPicker(props: CalendarProps) {
  const {
    sizing = 'compact',
    direction = 'row',
    daySize,
    captionHeight,
    navHeight,
    monthGap,
    ...dayPickerProps
  } = props;

  return (
    <StyledDayPicker
      {...dayPickerProps}
      $sizing={sizing}
      $direction={direction}
      $daySize={daySize}
      $captionHeight={captionHeight}
      $navHeight={navHeight}
      $monthGap={monthGap}
    />
  );
}

const slideInLeft = keyframes`
  from { transform: translateX(-100%); }
  to { transform: translateX(0);}
`;

const slideOutRight = keyframes`
  from { transform: translateX(0); }
  to { transform: translateX(100%); }
`;

const slideInRight = keyframes`
  from { transform: translateX(100%); }
  to { transform: translateX(0); }
`;

const slideOutLeft = keyframes`
  from { transform: translateX(0); }
  to { transform: translateX(-100%); }
`;

const StyledDayPicker = styled(ReactDayPicker)<{
  $sizing: Sizing;
  $direction: Direction;
  $daySize?: number;
  $captionHeight?: number;
  $navHeight?: number;
  $monthGap?: number;
}>`
  &.rdp-root {
    .rdp-months {
      position: relative;
      display: flex;
      ${({ $direction }) => $direction === 'column' && 'flex-direction: column;'}
      ${({ $monthGap }) => $monthGap && `gap:${$monthGap}px`};
      width: ${({ $sizing }) => ($sizing === 'compact' ? 'fit-content' : '100%')};
    }

    .rdp-month {
      position: relative;
      width: ${({ $sizing }) => ($sizing === 'compact' ? 'auto' : '100%')};
    }

    .rdp-month_caption {
      display: flex;
      align-items: center;
      justify-content: center;
      ${({ $captionHeight }) =>
        $captionHeight &&
        css`
          height: ${$captionHeight}px;
        `}
      font-weight: ${({ theme }) => theme.fontWeight.bold};
      ${({ theme }) => theme.typeScale.lg};
    }

    .rdp-month_grid {
      width: ${({ $sizing }) => ($sizing === 'compact' ? 'auto' : '100%')};
      table-layout: fixed;
    }

    .rdp-nav {
      position: absolute;
      z-index: 2;
      width: 100%;
      ${({ $navHeight }) =>
        $navHeight &&
        css`
          padding: ${$navHeight}px 0;
        `}
      display: flex;
      justify-content: space-between;
    }

    .rdp-button_previous,
    .rdp-button_next {
      cursor: pointer;

      > .rdp-chevron {
        fill: ${({ theme }) => theme.colors.text.default};
      }
    }

    .rdp-weeks_before_enter,
    .rdp-weeks_before_exit,
    .rdp-weeks_after_enter,
    .rdp-weeks_after_exit {
      animation-duration: 300ms;
      animation-timing-function: ease-in-out;
      animation-fill-mode: forwards;
    }

    .rdp-weeks_before_enter {
      animation-name: ${slideInLeft};
    }

    .rdp-weeks_before_exit {
      animation-name: ${slideOutLeft};
    }

    .rdp-weeks_after_enter {
      animation-name: ${slideInRight};
    }

    .rdp-weeks_after_exit {
      animation-name: ${slideOutRight};
    }

    .rdp-caption_before_enter,
    .rdp-caption_before_exit,
    .rdp-caption_after_enter,
    .rdp-caption_after_exit {
      animation-duration: 300ms;
      animation-timing-function: ease-in-out;
      animation-fill-mode: forwards;
    }

    .rdp-caption_before_enter {
      animation-name: ${slideInLeft};
    }

    .rdp-caption_before_exit {
      animation-name: ${slideOutLeft};
    }

    .rdp-caption_after_enter {
      animation-name: ${slideInRight};
    }

    .rdp-caption_after_exit {
      animation-name: ${slideOutRight};
    }

    .rdp-weekday {
      padding-bottom: 8px;
    }

    .rdp-weekday {
      color: ${({ theme }) => theme.colors.text.disabled};
      ${({ theme }) => theme.typeScale.sm};
    }

    .rdp-weekday,
    .rdp-day {
    }

    .rdp-day_button {
      aspect-ratio: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      ${({ $daySize }) => css`
        width: ${$daySize !== undefined ? `${$daySize}px` : '100%'};
      `}
    }

    .rdp-day:not(.rdp-selected) .rdp-day_button:hover {
      border: 2px solid ${({ theme }) => theme.colors.line.box};
      border-radius: ${({ theme }) => theme.radius.md};
    }

    .rdp-day {
      &.rdp-disabled .rdp-day_button {
        color: ${({ theme }) => theme.colors.text.disabled};
        cursor: not-allowed;
      }

      // 시작
      &.rdp-range_start:not(.rdp-range_end) {
        background: linear-gradient(
          to right,
          transparent 50%,
          color-mix(in oklab, ${({ theme }) => theme.colors.background.accent}, white 70%) 50%
        );

        .rdp-day_button {
          background-color: ${({ theme }) => theme.colors.background.accent};
          border-radius: ${({ theme }) => theme.radius.md};
          color: ${({ theme }) => theme.colors.text.white};
        }
      }

      // 시작 = 끝 (단일 날짜)
      &.rdp-range_start.rdp-range_end .rdp-day_button {
        background-color: ${({ theme }) => theme.colors.background.accent};
        border-radius: ${({ theme }) => theme.radius.md};
        color: ${({ theme }) => theme.colors.text.white};
      }

      // 중간
      &.rdp-range_middle {
        background-color: color-mix(in oklab, ${({ theme }) => theme.colors.background.accent}, white 70%);
        color: ${({ theme }) => theme.mode === 'dark' && theme.colors.text.inverse};

        // 주가 바뀌는 지점의 중간 날짜
        &:first-of-type {
          border-top-left-radius: ${({ theme }) => theme.radius.md};
          border-bottom-left-radius: ${({ theme }) => theme.radius.md};
        }

        &:last-of-type {
          border-top-right-radius: ${({ theme }) => theme.radius.md};
          border-bottom-right-radius: ${({ theme }) => theme.radius.md};
        }

        .rdp-day_button:hover {
          border-radius: ${({ theme }) => theme.radius.md};
          background-color: color-mix(in oklab, ${({ theme }) => theme.colors.background.accent}, white 30%);
        }
      }

      // 끝
      &.rdp-range_end:not(.rdp-range_start) {
        background: linear-gradient(
          to left,
          transparent 50%,
          color-mix(in oklab, ${({ theme }) => theme.colors.background.accent}, white 70%) 50%
        );

        .rdp-day_button {
          background-color: ${({ theme }) => theme.colors.background.accent};
          border-radius: ${({ theme }) => theme.radius.md};
          color: ${({ theme }) => theme.colors.text.white};
        }
      }
    }
  }
`;
