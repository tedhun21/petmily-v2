import styled from '@emotion/styled';
import type { Theme } from '@/styles/theme';

export type FlexProps = {
  $dir?: 'row' | 'col' | 'row-reverse' | 'col-reverse';
  $justify?: 'start' | 'end' | 'center' | 'between' | 'around' | 'evenly';
  $align?: 'stretch' | 'start' | 'end' | 'center' | 'baseline';
  $wrap?: 'nowrap' | 'wrap' | 'wrap-reverse';
  $gap?: number | keyof Theme['spacing'];
};

const getGap = (gap?: number | keyof Theme['spacing'], theme?: Theme) => {
  if (typeof gap === 'number') return `${gap}px`;
  if (theme && gap) return theme.spacing[gap];
  return undefined;
};

const Flex = styled.div<FlexProps>`
  display: flex;
  flex-direction: ${({ $dir }) => {
    if ($dir === 'col') return 'column';
    if ($dir === 'col-reverse') return 'column-reverse';
    if ($dir === 'row-reverse') return 'row-reverse';
  }};
  justify-content: ${({ $justify }) => {
    if ($justify === 'end') return 'flex-end';
    if ($justify === 'center') return 'center';
    if ($justify === 'between') return 'space-between';
    if ($justify === 'around') return 'space-around';
    if ($justify === 'evenly') return 'space-evenly';
  }};
  align-items: ${({ $align }) => {
    if ($align === 'start') return 'flex-start';
    if ($align === 'end') return 'flex-end';
    if ($align === 'center') return 'center';
  }};
  flex-wrap: ${({ $wrap }) => {
    if ($wrap === 'wrap') return 'wrap';
    if ($wrap === 'wrap-reverse') return 'wrap-reverse';
  }};
  gap: ${({ $gap, theme }) => getGap($gap, theme)};
`;

export default Flex;
