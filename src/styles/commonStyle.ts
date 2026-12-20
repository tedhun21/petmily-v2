import styled from '@emotion/styled';

export const ImageWrapper = styled.div`
  position: relative;
  overflow: hidden;
`;

export const ImageCentered = styled.img`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

export const Divider = styled.div<{
  $orientation?: 'horizontal' | 'vertical';
  $thickness?: string;
  $length?: string;
}>`
  background-color: ${({ theme }) => theme.colors.border.divider.default};

  ${({ $orientation, $thickness, $length }) =>
    $orientation === 'vertical'
      ? `
        width: ${$thickness || '1px'};
        height: ${$length || '100%'};
      `
      : `
        height: ${$thickness || '1px'};
        width: ${$length || '100%'};
      `};
`;
