import styled from '@emotion/styled';
import type { Theme } from '@/styles/theme';
import { getThemeValue } from '@/utils/misc';

type TextProps = {
  $size?: keyof Theme['typeScale'];
  $weight?: keyof Theme['fontWeight'];
  $color?: string;
};

const Text = styled.span<TextProps>`
  color: ${({ theme, $color = 'default' }) =>
    $color === 'inherit' ? 'inherit' : getThemeValue(theme.colors.text, $color)};
  font-weight: ${({ theme, $weight = 'medium' }) => theme.fontWeight[$weight]};
  ${({ theme, $size = 'base' }) => theme.typeScale[$size]};
`;

export default Text;
