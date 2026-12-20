import styled from '@emotion/styled';
import type { Theme } from '@/styles/theme';

type SpacingValue = keyof Theme['spacing'] | number;
type RadiusValue = keyof Theme['radius'] | number;

export type BoxProps = {
  $bg?: keyof Theme['colors']['background']['box'];
  $w?: string | number;
  $h?: string | number;
  $p?: SpacingValue;
  $px?: SpacingValue;
  $py?: SpacingValue;
  $pl?: SpacingValue;
  $pr?: SpacingValue;
  $pt?: SpacingValue;
  $pb?: SpacingValue;
  $m?: SpacingValue;
  $mx?: SpacingValue;
  $my?: SpacingValue;
  $ml?: SpacingValue;
  $mr?: SpacingValue;
  $mt?: SpacingValue;
  $mb?: SpacingValue;
  $br?: RadiusValue;
  $shadow?: keyof Theme['shadow'];
};

const getVal = (theme: Theme, key: 'spacing' | 'radius', value?: SpacingValue | RadiusValue) => {
  if (value === undefined) return undefined;
  if (typeof value === 'number') return `${value}px`;
  return theme[key][value as never];
};

const Box = styled.div<BoxProps>`
  /* 기본 크기 및 배경 */
  width: ${({ $w }) => (typeof $w === 'number' ? `${$w}px` : $w)};
  height: ${({ $h }) => (typeof $h === 'number' ? `${$h}px` : $h)};
  background-color: ${({ theme, $bg }) => ($bg ? theme.colors.background.box[$bg] : 'transparent')};
  border-radius: ${({ theme, $br }) => getVal(theme, 'radius', $br)};
  box-shadow: ${({ theme, $shadow }) => $shadow && theme.shadow[$shadow]};

  /* Padding */
  padding: ${({ theme, $p }) => getVal(theme, 'spacing', $p)};
  padding-left: ${({ theme, $pl, $px }) => getVal(theme, 'spacing', $pl ?? $px)};
  padding-right: ${({ theme, $pr, $px }) => getVal(theme, 'spacing', $pr ?? $px)};
  padding-top: ${({ theme, $pt, $py }) => getVal(theme, 'spacing', $pt ?? $py)};
  padding-bottom: ${({ theme, $pb, $py }) => getVal(theme, 'spacing', $pb ?? $py)};

  /* Margin */
  margin: ${({ theme, $m }) => getVal(theme, 'spacing', $m)};
  margin-left: ${({ theme, $ml, $mx }) => getVal(theme, 'spacing', $ml ?? $mx)};
  margin-right: ${({ theme, $mr, $mx }) => getVal(theme, 'spacing', $mr ?? $mx)};
  margin-top: ${({ theme, $mt, $my }) => getVal(theme, 'spacing', $mt ?? $my)};
  margin-bottom: ${({ theme, $mb, $my }) => getVal(theme, 'spacing', $mb ?? $my)};
`;

export default Box;
