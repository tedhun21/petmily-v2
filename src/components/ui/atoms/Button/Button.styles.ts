import { css } from '@emotion/react';
import type { Theme } from '@/styles/theme';
import type { ButtonSize, ButtonVariant } from './Button';

/**
 * 인터랙션 수치 상수화
 */
const INTERACTION_RATIO = {
  light: {
    surface: { hover: 'black 5%', active: 'black 3%' },
    text: { hover: 'black 5%', active: 'white 50%' },
  },
  dark: {
    surface: { hover: 'white 15%', active: 'white 8%' },
    text: { hover: 'white 30%', active: 'black 10%' },
  },
} as const;

const getInteractionStyles = (
  theme: Theme,
  { bg, color, border }: { bg?: string; color?: string; border?: string },
) => {
  const mode = theme.mode;
  const ratio = INTERACTION_RATIO[mode];

  const mix = (base: string, mixRatio: string) => `color-mix(in oklab, ${base}, ${mixRatio})`;

  return css`
    &:hover:not(:disabled) {
      ${bg && `background-color: ${mix(bg, ratio.surface.hover)};`}
      ${color && `color: ${mix(color, ratio.text.hover)};`}
      ${border && `border-color: ${mix(border, ratio.surface.hover)};`}
    }

    &:active:not(:disabled) {
      ${bg && `background-color: ${mix(bg, ratio.surface.active)};`}
      ${color && `color: ${mix(color, ratio.text.active)};`}
      ${border && `border-color: ${mix(border, ratio.surface.active)};`}
      transform: translateY(1px);
    }
  `;
};

/**
 * 버튼의 크기 및 패딩 스타일
 */
export const getSizeStyles = (theme: Theme, size: ButtonSize) => {
  const isIcon = size.startsWith('icon');

  const SIZE_CONFIGS: Record<ButtonSize, { h: string; px?: string; iconSize?: string; font: string; gap?: string }> = {
    xs: { h: '24px', px: '8px', iconSize: '14px', font: theme.typeScale.xs, gap: theme.space.xs },
    sm: { h: '28px', px: '10px', iconSize: '16px', font: theme.typeScale.sm, gap: theme.space.xs },
    md: { h: '32px', px: '10px', iconSize: '18px', font: theme.typeScale.base, gap: theme.space.sm },
    lg: { h: '36px', px: '10px', iconSize: '20px', font: theme.typeScale.lg, gap: theme.space.sm },
    xl: { h: '40px', px: '12px', iconSize: '22px', font: theme.typeScale.xl, gap: theme.space.sm },
    '2xl': { h: '44px', px: '12px', iconSize: '24px', font: theme.typeScale['2xl'], gap: theme.space.sm },
    'icon-sm': { h: '28px', iconSize: '16px', font: theme.typeScale.sm },
    icon: { h: '32px', iconSize: '20px', font: theme.typeScale.base },
    'icon-lg': { h: '36px', iconSize: '24px', font: theme.typeScale.lg },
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
      border-color: ${theme.colors.background.button.default};
      ${getInteractionStyles(theme, {
        bg: theme.colors.background.button.default,
        color: theme.colors.text.inverse,
        border: theme.colors.background.button.default,
      })}
    `,
    accent: css`
      background-color: ${theme.colors.background.button.accent};
      color: ${theme.colors.text.white};
      border-color: ${theme.colors.background.button.accent};
      ${getInteractionStyles(theme, {
        bg: theme.colors.background.button.accent,
        color: theme.colors.text.white,
        border: theme.colors.background.accent,
      })}
    `,
    outline: css`
      background-color: ${theme.colors.background.button.outline};
      color: ${theme.colors.text.default};
      border-color: ${theme.colors.line.box};
      ${getInteractionStyles(theme, {
        bg: theme.colors.background.button.outline,
        color: theme.colors.text.default,
        border: theme.colors.line.box,
      })}
    `,
    secondary: css`
      background-color: ${theme.colors.background.button.secondary};
      color: ${theme.colors.text.default};
      border-color: ${theme.colors.background.button.secondary};
      ${getInteractionStyles(theme, {
        bg: theme.colors.background.button.secondary,
        color: theme.colors.text.default,
        border: theme.colors.background.button.secondary,
      })}
    `,
    transparent: css`
      background-color: transparent;
      color: ${theme.colors.text.default};
      border-color: transparent;
      ${getInteractionStyles(theme, {
        bg: theme.colors.background.layer0,
        color: theme.colors.text.default,
      })}
    `,
    error: css`
      background-color: ${theme.colors.background.button.error};
      color: ${theme.colors.text.error};
      border-color: ${theme.colors.background.button.error};
      ${getInteractionStyles(theme, {
        bg: theme.colors.background.button.error,
        color: theme.colors.text.error,
        border: theme.colors.background.button.error,
      })}
    `,
    link: css`
      color: ${theme.colors.text.default};
      text-underline-offset: 4px;
      border-color: transparent;
      background-color: transparent;

      &:hover:not(:disabled) {
        text-decoration: underline;
      }
      ${getInteractionStyles(theme, { color: theme.colors.text.default })}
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
    transition: all 0.1s ease-in-out;
    border: 1px solid transparent;

    border-radius: ${theme.radius[rounded]};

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
