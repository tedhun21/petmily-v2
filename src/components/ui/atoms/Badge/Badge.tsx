import type { LabelHTMLAttributes } from 'react';
import type { Theme } from '@/styles/theme';
import { StyledBadge } from './Badge.styles';

export type BadgeVariant = 'default' | 'secondary' | 'outline' | 'transparent' | 'error' | 'accent';
export type BadgeSize = 'sm' | 'md' | 'lg';

export interface BadgeProps extends LabelHTMLAttributes<HTMLLabelElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  rounded?: keyof Theme['radius'];
  weight?: keyof Theme['typography']['fontWeight'];
}

export default function Badge({
  children,
  variant = 'default',
  size = 'md',
  rounded = 'lg',
  weight = 'medium',
  ...props
}: BadgeProps) {
  return (
    <StyledBadge $variant={variant} $size={size} $rounded={rounded} $weight={weight} {...props}>
      {children}
    </StyledBadge>
  );
}
