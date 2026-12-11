import styled from '@emotion/styled';
import type { Theme } from '@/styles/theme';

type SpacingValue = keyof Theme['space'] | number;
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

const getVal = (theme: Theme, key: 'space' | 'radius', value?: SpacingValue | RadiusValue) => {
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
  padding: ${({ theme, $p }) => getVal(theme, 'space', $p)};
  padding-left: ${({ theme, $pl, $px }) => getVal(theme, 'space', $pl ?? $px)};
  padding-right: ${({ theme, $pr, $px }) => getVal(theme, 'space', $pr ?? $px)};
  padding-top: ${({ theme, $pt, $py }) => getVal(theme, 'space', $pt ?? $py)};
  padding-bottom: ${({ theme, $pb, $py }) => getVal(theme, 'space', $pb ?? $py)};

  /* Margin */
  margin: ${({ theme, $m }) => getVal(theme, 'space', $m)};
  margin-left: ${({ theme, $ml, $mx }) => getVal(theme, 'space', $ml ?? $mx)};
  margin-right: ${({ theme, $mr, $mx }) => getVal(theme, 'space', $mr ?? $mx)};
  margin-top: ${({ theme, $mt, $my }) => getVal(theme, 'space', $mt ?? $my)};
  margin-bottom: ${({ theme, $mb, $my }) => getVal(theme, 'space', $mb ?? $my)};
`;

export default Box;
