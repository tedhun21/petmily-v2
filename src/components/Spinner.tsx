import { keyframes } from '@emotion/react';
import styled from '@emotion/styled';

export type SpinnerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'icon' | 'icon-sm' | 'icon-lg';

interface LoadingProps {
  size?: SpinnerSize;
  color?: string;
  thickness?: string;
  gap?: number;
}

const sizeMap: Record<SpinnerSize, string> = {
  xs: '1rem',
  sm: '1.25rem',
  md: '1.5rem',
  lg: '1.75rem',
  xl: '2rem',
  '2xl': '2.5rem',
  'icon-sm': '0.875rem',
  icon: '1rem',
  'icon-lg': '1.25rem',
};

const spin = keyframes`
  to { transform: rotate(360deg); }
`;

const Spinner = styled.div<LoadingProps>`
  width: ${({ size = 'md' }) => sizeMap[size]};
  height: ${({ size = 'md' }) => sizeMap[size]};
  border-radius: 50%;

  background: ${({ color = 'currentColor', gap = 65 }) => `conic-gradient(${color} ${gap}%, transparent 0)`};

  mask: ${({ thickness = '0.25em' }) =>
    `radial-gradient(farthest-side, transparent calc(100% - ${thickness}), #fff 0)`};
  -webkit-mask: ${({ thickness = '0.25em' }) =>
    `radial-gradient(farthest-side, transparent calc(100% - ${thickness}), #fff 0)`};

  animation: ${spin} 0.75s linear infinite;
  display: inline-block;
`;

export default Spinner;
