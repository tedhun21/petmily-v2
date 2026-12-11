import type { ReactNode } from 'react';
import type { Theme } from '@/styles/theme';
import styled from '@emotion/styled';

export interface SkeletonProps {
  children?: ReactNode;
  loading?: boolean;
  width?: string | number;
  height?: string | number;
  radius?: keyof Theme['radius'] | number;
}

function Skeleton({ children, loading = true, ...props }: SkeletonProps) {
  if (!loading) return children;

  return (
    <StyledSkeleton {...props} aria-hidden="true">
      {children}
    </StyledSkeleton>
  );
}

export default Skeleton;

const StyledSkeleton = styled.span<SkeletonProps>`
  display: block;
  flex-shrink: 0;
  overflow: hidden;

  width: ${({ width }) => (width === undefined ? '100%' : typeof width === 'number' ? `${width}px` : width)};

  height: ${({ height }) => (height === undefined ? '16px' : typeof height === 'number' ? `${height}px` : height)};

  border-radius: ${({ radius = 'md', theme }) => (typeof radius === 'number' ? `${radius}px` : theme.radius[radius])};

  background: ${({ theme }) => (theme.mode === 'dark' ? '#383838' : '#E5E5E5')};

  animation: pulse 1.5s ease-in-out infinite;

  @keyframes pulse {
    0%,
    100% {
      background-color: ${({ theme }) => (theme.mode === 'dark' ? '#383838' : '#E5E5E5')};
    }

    50% {
      background-color: ${({ theme }) => (theme.mode === 'dark' ? '#505050' : '#F2F2F2')};
    }
  }
`;
