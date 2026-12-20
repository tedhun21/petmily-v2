import type { Theme } from '@/styles/theme';
import { css } from '@emotion/react';
import styled from '@emotion/styled';
import type { BadgeSize, BadgeVariant } from './Badge';

const variantStyles = (theme: Theme, color: BadgeVariant) => {
  switch (color) {
    case 'default':
      return css`
        background-color: ${theme.colors.background.badge.default};
        color: ${theme.colors.text.inverse};
      `;

    case 'secondary':
      return css`
        background-color: ${theme.colors.background.badge.secondary};
      `;

    case 'outline':
      return css`
        border-color: ${theme.colors.border.default};
      `;

    case 'transparent':
      return css``;

    case 'error':
      return css`
        background-color: ${theme.colors.background.badge.error};
        color: ${theme.colors.text.error};
      `;
    case 'accent':
      return css`
        background-color: ${theme.colors.background.badge.accent};
      `;
  }
};

const sizeStyles = (theme: Theme, size: BadgeSize) => {
  switch (size) {
    case 'sm':
      return css`
        padding: 2px 6px;
        ${theme.typography.scale.sm};
        gap: ${theme.spacing.xs};
        & svg,
        & i {
          width: 14px;
          height: 14px;
        }
      `;
    case 'md':
      return css`
        padding: 4px 8px;
        ${theme.typography.scale.base};
        gap: ${theme.spacing.sm};
        & svg,
        & i {
          width: 17px;
          height: 17px;
        }
      `;
    case 'lg':
      return css`
        padding: 6px 12px;
        ${theme.typography.scale.lg};
        gap: ${theme.spacing.sm};
        & svg,
        & i {
          width: 20px;
          height: 20px;
        }
      `;
  }
};

interface StyleProps {
  $variant: BadgeVariant;
  $size: BadgeSize;
  $weight: keyof Theme['typography']['fontWeight'];
  $rounded: keyof Theme['radius'];
}

export const StyledBadge = styled('span', {
  shouldForwardProp: (prop) => !prop.startsWith('$'),
})<StyleProps>`
  display: inline-flex;
  justify-content: center;
  align-items: center;
  font-weight: ${({ theme, $weight }) => theme.typography.fontWeight[$weight]};
  white-space: nowrap;
  border: 1px solid transparent;

  border-radius: ${({ theme, $rounded }) => theme.radius[$rounded]};
  ${({ theme, $variant }) => variantStyles(theme, $variant)};
  ${({ theme, $size }) => sizeStyles(theme, $size)};

  & svg,
  & i {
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
`;
