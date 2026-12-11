import type { RefObject } from 'react';

export type Axis = 'v' | 'h';

export interface RemoveScrollEffectCallbacks {
  onScrollCapture(event: any): void;
  onWheelCapture(event: any): void;
  onTouchMoveCapture(event: any): void;
}

export interface SideCarProps {
  noRelative?: boolean;
  noIsolation?: boolean;
  removeScrollBar?: boolean;
  allowPinchZoom?: boolean;
  inert?: boolean;

  shards?: RefObject<HTMLElement | null>[];

  lockRef: RefObject<HTMLElement>; // 스크롤 허용할 영역
  gapMode?: GapMode;

  setCallbacks(callback: RemoveScrollEffectCallbacks): void;
}

export type GapMode = 'padding' | 'margin';

export interface GapOffset {
  left: number;
  top: number;
  right: number;
  gap: number;
}
