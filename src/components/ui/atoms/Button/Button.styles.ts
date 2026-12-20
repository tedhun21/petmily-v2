import { css } from '@emotion/react';
import type { Theme } from '@/styles/theme';
import type { ButtonSize, ButtonVariant } from './Button';

/**
 * 버튼의 크기 및 패딩 스타일
 */
export const getSizeStyles = (theme: Theme, size: ButtonSize) => {
  const isIcon = size.startsWith('icon');

  const SIZE_CONFIGS: Record<
    ButtonSize,
    {
      h: string;
      px?: string;
      iconSize?: string;
      font: Theme['typography']['scale']['sm'];
      gap?: string;
    }
  > = {
    xs: { h: '24px', px: '8px', iconSize: '14px', font: theme.typography.scale.xs, gap: theme.spacing.xs },
    sm: { h: '28px', px: '10px', iconSize: '16px', font: theme.typography.scale.sm, gap: theme.spacing.xs },
    md: { h: '32px', px: '10px', iconSize: '18px', font: theme.typography.scale.base, gap: theme.spacing.sm },
    lg: { h: '36px', px: '10px', iconSize: '20px', font: theme.typography.scale.lg, gap: theme.spacing.sm },
    xl: { h: '40px', px: '12px', iconSize: '22px', font: theme.typography.scale.xl, gap: theme.spacing.sm },
    '2xl': { h: '44px', px: '12px', iconSize: '24px', font: theme.typography.scale['2xl'], gap: theme.spacing.sm },
    'icon-sm': { h: '28px', iconSize: '16px', font: theme.typography.scale.sm },
    icon: { h: '32px', iconSize: '20px', font: theme.typography.scale.base },
    'icon-lg': { h: '36px', iconSize: '24px', font: theme.typography.scale.lg },
  };

  const { h, px, iconSize, font, gap } = SIZE_CONFIGS[size];

  return css`
    height: ${h};
    ${font};
    gap: ${gap};

    ${isIcon
      ? css`
          width: ${h};
          aspect-ratio: 1 / 1;
          padding: 0;
        `
      : css`
          padding-inline: ${px};
        `}

    & svg,
    & i,
    & img {
      width: ${iconSize};
      height: ${iconSize};
    }
  `;
};

/**
 * 버튼의 색상 및 배경 스타일 (Variant)
 */
export const getVariantStyles = (theme: Theme, variant: ButtonVariant) => {
  const variants = {
    default: css`
      background-color: ${theme.colors.background.button.default};
      color: ${theme.colors.text.inverse};

      &:hover:not(:disabled) {
        background-color: color-mix(
          in oklab,
          ${theme.colors.background.button.default},
          ${theme.mode === 'light' ? 'white 20%' : 'black 20%'}
        );
      }

      &:active:not(:disabled) {
        background-color: color-mix(
          in oklab,
          ${theme.colors.background.button.default},
          ${theme.mode === 'light' ? 'white 50%' : 'black 40%'}
        );
      }
    `,

    outline: css`
      background-color: ${theme.colors.background.button.outline};
      color: ${theme.colors.text.primary};
      border-color: ${theme.colors.border.button.default};

      &:hover:not(:disabled) {
        background-color: color-mix(
          in oklab,
          ${theme.colors.background.button.outline},
          ${theme.mode === 'light' ? 'black 5%' : 'white 10%'}
        );
      }

      &:active:not(:disabled) {
        background-color: color-mix(
          in oklab,
          ${theme.colors.background.button.outline},
          ${theme.mode === 'light' ? 'black 3%' : 'white 2%'}
        );
        color: color-mix(in oklab, ${theme.colors.text.primary}, ${theme.mode === 'light' ? 'white 50%' : 'black 20%'});
      }
    `,

    secondary: css`
      background-color: ${theme.colors.background.button.secondary};
      color: ${theme.colors.text.primary};

      &:hover:not(:disabled) {
        background-color: color-mix(
          in oklab,
          ${theme.colors.background.button.secondary},
          ${theme.mode === 'light' ? 'black 10%' : 'white 10%'}
        );
      }

      &:active:not(:disabled) {
        background-color: color-mix(
          in oklab,
          ${theme.colors.background.button.secondary},
          ${theme.mode === 'light' ? 'black 5%' : 'white 1%'}
        );
        color: color-mix(in oklab, ${theme.colors.text.primary}, ${theme.mode === 'light' ? 'white 50%' : 'black 40%'});
      }
    `,

    transparent: css`
      background-color: ${theme.colors.background.surface};
      color: ${theme.colors.text.primary};

      &:hover:not(:disabled) {
        background-color: color-mix(
          in oklab,
          ${theme.colors.background.surface},
          ${theme.mode === 'light' ? 'black 5%' : 'white 10%'}
        );
      }

      &:active:not(:disabled) {
        background-color: color-mix(
          in oklab,
          ${theme.colors.background.surface},
          ${theme.mode === 'light' ? 'black 3%' : 'white 8%'}
        );
        color: color-mix(in oklab, ${theme.colors.text.primary}, ${theme.mode === 'light' ? 'white 50%' : 'black 20%'});
      }
    `,

    error: css`
      background-color: ${theme.colors.background.button.error};
      color: ${theme.colors.text.error};

      &:hover:not(:disabled) {
        background-color: color-mix(
          in oklab,
          ${theme.colors.background.button.error},
          ${theme.mode === 'light' ? 'black 10%' : 'white 5%'}
        );
      }

      &:active:not(:disabled) {
        background-color: color-mix(
          in oklab,
          ${theme.colors.background.button.error},
          ${theme.mode === 'light' ? 'white 20%' : 'black 20%'}
        );
        color: color-mix(in oklab, ${theme.colors.text.error}, ${theme.mode === 'light' ? 'white 20%' : 'black 20%'});
      }
    `,

    link: css`
      color: ${theme.colors.text.primary};
      text-underline-offset: ${theme.spacing.xs};
      background-color: transparent;

      &:hover:not(:disabled) {
        text-decoration: underline;
      }

      &:active:not(:disabled) {
        color: color-mix(in oklab, ${theme.colors.text.primary}, ${theme.mode === 'light' ? 'white 60%' : 'black 30%'});
      }
    `,

    accent: css`
      background-color: ${theme.colors.background.button.accent};
      color: white;

      &:hover:not(:disabled) {
        background-color: color-mix(
          in oklab,
          ${theme.colors.background.button.accent},
          ${theme.mode === 'light' ? 'black 10%' : 'white 10%'}
        );
      }

      &:active:not(:disabled) {
        background-color: color-mix(
          in oklab,
          ${theme.colors.background.button.accent},
          ${theme.mode === 'light' ? 'black 2%' : 'white 2%'}
        );
        color: color-mix(in oklab, white, black 10%);
      }
    `,
  };

  return variants[variant as keyof typeof variants] || variants.default;
};

export interface StyleOptions {
  size?: ButtonSize;
  variant?: ButtonVariant;
  rounded?: keyof Theme['radius'];
  fullWidth?: boolean;
  loading?: boolean;
}

export const buttonStyle = (theme: Theme, options: StyleOptions = {}) => {
  const { size = 'md', variant = 'default', rounded = 'md', fullWidth = false, loading = false } = options;

  return css`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: all 200ms ease;
    border: 1px solid transparent;
    border-radius: ${theme.radius[rounded]};

    &:active:not(:disabled) {
      transform: translateY(1px);
    }

    ${getSizeStyles(theme, size)};
    ${getVariantStyles(theme, variant)};

    ${fullWidth && 'width: 100%;'}
    ${loading && 'pointer-events: none;'}

    & svg,
    & i,
    & img {
      flex-shrink: 0;
    }

    & [data-icon='inline-start'] {
      order: -1;
      margin-inline-start: -0.25em;
    }

    & [data-icon='inline-end'] {
      order: 1;
      margin-inline-end: -0.25em;
    }

    &:disabled {
      cursor: not-allowed;
      opacity: 0.6;
      filter: grayscale(0.5);
      pointer-events: none;
    }
  `;
};
