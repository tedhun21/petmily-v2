import type { ButtonHTMLAttributes } from 'react';
import Spinner from '@/components/Spinner';
import type { Theme } from '@/styles/theme';
import { Slot } from '../../utils/Slot';
import { buttonStyle } from './Button.styles';

export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'icon' | 'icon-sm' | 'icon-lg';
export type ButtonVariant = 'default' | 'accent' | 'outline' | 'secondary' | 'transparent' | 'error' | 'link';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
  variant?: ButtonVariant;
  size?: ButtonSize;
  rounded?: keyof Theme['radius'];
  fullWidth?: boolean;
  loading?: boolean;
}

export default function Button({
  asChild,
  children,
  variant = 'default',
  size = 'md',
  rounded = 'md',
  fullWidth = false,
  loading = false,
  disabled,
  ...props
}: ButtonProps) {
  const Component = asChild ? Slot : 'button';

  return (
    <Component
      {...props}
      disabled={disabled || loading}
      css={(theme) => buttonStyle(theme, { size, variant, rounded, fullWidth, loading })}
    >
      {loading ? <Spinner size={size} /> : children}
    </Component>
  );
}
