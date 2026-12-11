import React from 'react';
import styled from '@emotion/styled';
import type { Theme } from '@/styles/theme';
import { getThemeValue } from '@/utils/misc';

// 스타일용 프롭 타입 정의
interface StyledTextProps {
  $size?: keyof Theme['typeScale'];
  $weight?: keyof Theme['fontWeight'];
  $color?: string;
}

// 실제 스타일드 컴포넌트 (내부용)
const StyledText = styled.span<StyledTextProps>`
  color: ${({ theme, $color = 'default' }) =>
    $color === 'inherit' ? 'inherit' : getThemeValue(theme.colors.text, $color)};
  font-weight: ${({ theme, $weight = 'medium' }) => theme.fontWeight[$weight]};
  ${({ theme, $size = 'base' }) => theme.typeScale[$size]};
`;

// 외부 노출용 Text 컴포넌트 인터페이스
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
