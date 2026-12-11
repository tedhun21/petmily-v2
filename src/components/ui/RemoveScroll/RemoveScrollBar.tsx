import { useEffect, useMemo } from 'react';
import { styleSingleton } from './styleSingleton/component';
import type { GapMode, GapOffset } from './utils/types';

const Style = styleSingleton();
const lockAttribute = 'data-scroll-locked';

const zeroRightClassName = 'right-scroll-bar-position';
const fullWidthClassName = 'width-before-scroll-bar';
const noScrollbarsClassName = 'with-scroll-bars-hidden';

const removedBarSizeVariable = '--removed-body-scroll-bar-size';

const zeroGap = {
  left: 0,
  top: 0,
  right: 0,
  gap: 0,
};

const parse = (x: string | null) => parseInt(x || '', 10) || 0;

const getOffset = (gapMode: GapMode): number[] => {
  const cs = window.getComputedStyle(document.body);

  const left = cs[gapMode === 'padding' ? 'paddingLeft' : 'marginLeft'];
  const top = cs[gapMode === 'padding' ? 'paddingTop' : 'marginTop'];
  const right = cs[gapMode === 'padding' ? 'paddingRight' : 'marginRight'];

  return [parse(left), parse(top), parse(right)];
};

const getGapWidth = (gapMode: GapMode = 'margin'): GapOffset => {
  if (typeof window === 'undefined') {
    return zeroGap;
  }
  const offsets = getOffset(gapMode);
  const documentWidth = document.documentElement.clientWidth;
  const windowWidth = window.innerWidth;

  return {
    left: offsets[0],
    top: offsets[1],
    right: offsets[2],
    gap: Math.max(0, windowWidth - documentWidth + offsets[2] - offsets[0]),
  };
};

const getStyles = (
  { left, top, right, gap }: GapOffset,
  allowRelative: boolean,
  gapMode: GapMode = 'margin',
  important: string,
) => `
  .${noScrollbarsClassName} {
   overflow: hidden ${important};
   padding-right: ${gap}px ${important};
  }
  body[${lockAttribute}] {
    overflow: hidden ${important};
    overscroll-behavior: contain;
    ${[
      allowRelative && `position: relative ${important};`,
      gapMode === 'margin' &&
        `
    padding-left: ${left}px;
    padding-top: ${top}px;
    padding-right: ${right}px;
    margin-left:0;
    margin-top:0;
    margin-right: ${gap}px ${important};
    `,
      gapMode === 'padding' && `padding-right: ${gap}px ${important};`,
    ]
      .filter(Boolean)
      .join('')}
  }
  
  .${zeroRightClassName} {
    right: ${gap}px ${important};
  }
  
  .${fullWidthClassName} {
    margin-right: ${gap}px ${important};
  }
  
  .${zeroRightClassName} .${zeroRightClassName} {
    right: 0 ${important};
  }
  
  .${fullWidthClassName} .${fullWidthClassName} {
    margin-right: 0 ${important};
  }
  
  body[${lockAttribute}] {
    ${removedBarSizeVariable}: ${gap}px;
  }
`;

const getCurrentCounter = () => {
  const counter = parseInt(document.body.getAttribute(lockAttribute) || '0', 10);

  return isFinite(counter) ? counter : 0;
};

type RemoveScrollBarProps = {
  noRelative?: boolean;
  noImportant?: boolean;
  gapMode?: GapMode;
};

export default function RemoveScrollBar(props: RemoveScrollBarProps) {
  const { noRelative, noImportant, gapMode = 'margin' } = props;
  const gap = useMemo(() => getGapWidth(gapMode), [gapMode]);

  useEffect(() => {
    document.body.setAttribute(lockAttribute, (getCurrentCounter() + 1).toString());

    return () => {
      const newCounter = getCurrentCounter() - 1;

      if (newCounter <= 0) {
        document.body.removeAttribute(lockAttribute);
      } else {
        document.body.setAttribute(lockAttribute, newCounter.toString());
      }
    };
  }, []);
  return <Style styles={getStyles(gap, !noRelative, gapMode, !noImportant ? '!important' : '')} />;
}
