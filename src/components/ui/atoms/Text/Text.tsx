import type { Theme } from '@emotion/react';
import styled from '@emotion/styled';

interface StyledTextProps {
  $size?: keyof Theme['typography']['scale'];
  $weight?: keyof Theme['typography']['fontWeight'];
  $color?: keyof Theme['colors']['text'] | 'inherit' | (string & {});
}

const getThemeValue = (theme: Theme, color: NonNullable<StyledTextProps['$color']>): string => {
  if (color === 'inherit') return 'inherit';

  if (color in theme.colors.text) {
    return theme.colors.text[color as keyof Theme['colors']['text']];
  }

  return color;
};

const StyledText = styled.span<StyledTextProps>`
  color: ${({ theme, $color = 'primary' }) => getThemeValue(theme, $color)};
  font-weight: ${({ theme, $weight = 'medium' }) => theme.typography.fontWeight[$weight]};
  font-size: ${({ theme, $size = 'base' }) => theme.typography.scale[$size].fontSize};
  line-height: ${({ theme, $size = 'base' }) => theme.typography.scale[$size].lineHeight};
`;

export interface TextProps extends React.HTMLAttributes<HTMLSpanElement>, StyledTextProps {
  as?: React.ElementType;
}

const Text = ({ children, $size, $weight, $color, ...props }: TextProps) => {
  return (
    <StyledText $size={$size} $weight={$weight} $color={$color} {...props}>
      {children}
    </StyledText>
  );
};

export default Text;
