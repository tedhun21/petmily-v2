import type { InputHTMLAttributes } from 'react';
import { css, type Theme } from '@emotion/react';
import styled from '@emotion/styled';

export type InputSize = 'sm' | 'md' | 'lg';
type InputVariant = 'default' | 'search';
type InputRounded = 'sm' | 'md' | 'lg';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  $size?: InputSize;
  $variant?: InputVariant;
  $error?: boolean;
  $fullWidth?: boolean;
  $rounded?: InputRounded;
}

const getSizeStyles = (theme: Theme, size: InputSize) => {
  switch (size) {
    case 'sm':
      return css`
        padding: ${theme.spacing.xs} ${theme.spacing.sm};
        ${theme.typography.scale.sm};
      `;
    case 'md':
      return css`
        padding: ${theme.spacing.sm} ${theme.spacing.md};
        ${theme.typography.scale.base};
      `;
    case 'lg':
      return css`
        padding: ${theme.spacing.md} ${theme.spacing.lg};
        ${theme.typography.scale.lg};
      `;
  }
};

const getVariantStyles = (theme: Theme, variant: InputVariant, error?: boolean) => {
  switch (variant) {
    case 'default':
      return css`
        border-style: solid;
        border-color: ${theme.colors.border.input.default};

        &:hover:not(:disabled) {
          background-color: color-mix(
            in oklab,
            ${theme.colors.background.input.default},
            ${theme.mode === 'light' ? 'black' : 'white'} 5%
          );
        }

        &:focus {
          border-color: color-mix(
            in oklab,
            ${theme.colors.border.input.default},
            ${theme.mode === 'light' ? 'black' : 'white'} 30%
          );
        }

        ${error &&
        css`
          border-color: ${theme.colors.border.input.error};
          color: ${theme.colors.text.error};
          box-shadow:
            0 0 0 1px transparent,
            0 0 0 3px color-mix(in oklab, ${theme.colors.border.input.error}, transparent 50%);

          $:hover:not(:disabled) {
            border-color: color-mix(
              in oklab,
              ${theme.colors.border.input.error},
              ${theme.mode === 'light' ? 'black' : 'white'} 20%
            );
          }

          &:focus {
            border-color: color-mix(
              in oklab,
              ${theme.colors.border.input.error},
              ${theme.mode === 'light' ? 'black' : 'white'} 40%
            );
          }
        `}
      `;
    case 'search':
      return css`
        border-color: ${theme.colors.border.input.default};
      `;
  }
};

export const Input = styled.input<InputProps>`
  font-weight: 500;
  transition: all 0.2s ease-in-out;
  color: ${({ theme }) => theme.colors.text.primary};
  background-color: ${({ theme }) => theme.colors.background.input.default};
  border-width: 1px;

  &::placeholder {
    color: ${({ theme }) => theme.colors.text.secondary};
  }

  &:focus:not(:disabled) {
    background-color: ${({ theme }) => theme.colors.background.input.default};
  }

  &:disabled {
    cursor: not-allowed;
    background-color: ${({ theme }) => theme.colors.background.input.disabled};
    color: ${({ theme }) => theme.colors.text.disabled};
  }

  border-radius: ${({ theme, $rounded = 'md' }) => theme.radius[$rounded]};

  ${({ theme, $size = 'md' }) => getSizeStyles(theme, $size)};
  ${({ theme, $variant = 'default', $error }) => getVariantStyles(theme, $variant, $error)};

  ${({ $fullWidth }) =>
    $fullWidth &&
    css`
      width: 100%;
    `};
`;
