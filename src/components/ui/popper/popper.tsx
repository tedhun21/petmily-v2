import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useState,
  type ComponentPropsWithRef,
  type CSSProperties,
  type Dispatch,
  type ReactNode,
  type RefObject,
  type SetStateAction,
} from 'react';
import {
  autoUpdate,
  offset,
  arrow as floatingUIarrow,
  useFloating,
  type Placement,
  type VirtualElement,
  type Middleware,
  shift,
  limitShift,
  flip,
  size,
  hide,
} from '@floating-ui/react-dom';
import { useComposedRefs } from '@/hooks/useComposedRefs';
import useSize from '@/hooks/useSize';
import { Primitive } from '@/components/Primitive';
import * as ArrowPrimitive from '../arrow';
import { createContextScope, type Scope } from '@/hooks/create-context';
import { useCallbackRef } from '@/hooks/useCallbackRef';

type Measurable = Element | VirtualElement;

const SIDE_OPTIONS = ['top', 'right', 'bottom', 'left'] as const;
const ALIGN_OPTIONS = ['start', 'center', 'end'] as const;

type Side = (typeof SIDE_OPTIONS)[number];
type Align = (typeof ALIGN_OPTIONS)[number];

const Sticky = {
  Partial: 'partial',
  Always: 'always',
} as const;

type Sticky = (typeof Sticky)[keyof typeof Sticky];

/* -----------------------------------------------------------------------------------------------------
 * Popper
 * ---------------------------------------------------------------------------------------------------*/

const POPPER_NAME = 'Popper';

type ScopedProps<P> = P & { __scopePopper?: Scope };
const [createPopperContext, createPopperScope] = createContextScope(POPPER_NAME);

type PopperContextValue = {
  anchor: Measurable | null;
  onAnchorChange: (anchor: Measurable | null) => void;
  placementState: Placement | undefined;
  setPlacementState: Dispatch<SetStateAction<Placement | undefined>>;
};

const [PopperProvider, usePopperContext] = createPopperContext<PopperContextValue>(POPPER_NAME);

interface PopperProps {
  children?: ReactNode;
}

function Popper(props: ScopedProps<PopperProps>) {
  const { __scopePopper, children } = props;
  const [anchor, setAnchor] = useState<Measurable | null>(null);
  const [placementState, setPlacementState] = useState<Placement | undefined>(undefined);
  return (
    <PopperProvider
      scope={__scopePopper}
      anchor={anchor}
      onAnchorChange={setAnchor}
      placementState={placementState}
      setPlacementState={setPlacementState}
    >
      {children}
    </PopperProvider>
  );
}

/* -----------------------------------------------------------------------------------------------------
 * Popper Anchor
 * ---------------------------------------------------------------------------------------------------*/

const ANCHOR_NAME = 'PopperAnchor';

type PrimitiveDivProps = ComponentPropsWithRef<typeof Primitive.div>;
interface PopperAnchorProps extends PrimitiveDivProps {
  virtualRef?: RefObject<Measurable>;
}

function PopperAnchor(props: ScopedProps<PopperAnchorProps>) {
  const { __scopePopper, ref: forwardedRef, virtualRef, ...anchorProps } = props;
  const { onAnchorChange } = usePopperContext(ANCHOR_NAME, __scopePopper);
  const isVirtual = Boolean(virtualRef);

  // [일반 DOM용]
  const callbackRef = useCallback(
    (node: HTMLElement | null) => {
      if (!isVirtual && node) {
        onAnchorChange(node);
      }
    },
    [onAnchorChange, isVirtual],
  );

  const composedRefs = useComposedRefs(forwardedRef, isVirtual ? null : callbackRef);

  // [가상 엘리먼트용]
  useEffect(() => {
    // 가상 엘리먼트가 아니거나, virtulaRef가 비어있으면 실행 X
    if (!isVirtual || !virtualRef?.current) return;

    // 렌더링이 끝난 안전한 타이밍(Effect)에 가상 객체를 전역 앵커 상태로 주입
    onAnchorChange(virtualRef.current);

    // 가상 모드일 때, 컴포넌트가 언마운트 되면 앵커를 비운다.
    return () => onAnchorChange(null);
  }, [isVirtual, virtualRef, onAnchorChange]);

  return <Primitive.div {...anchorProps} ref={composedRefs} />;
}

/* -----------------------------------------------------------------------------------------------------
 * Popper Content
 * ---------------------------------------------------------------------------------------------------*/

const CONTENT_NAME = 'PopperContent';

interface PopperContentContextValue {
  placedSide: Side;
  placedAlign: Align;
  onArrowChange: (arrow: HTMLSpanElement | null) => void;
  arrowX?: number;
  arrowY?: number;
}

const [PopperContentProvider, usePopperContentContext] = createPopperContext<PopperContentContextValue>(CONTENT_NAME);

type Boundary = Element | null;

interface PopperContentProps extends PrimitiveDivProps {
  side?: Side;
  sideOffset?: number;
  align?: Align;
  alignOffset?: number;
  arrowPadding?: number;
  avoidCollisions?: boolean;
  collisionBoundary?: Boundary | Boundary[];
  collisionPadding?: number | Partial<Record<Side, number>>;
  sticky?: Sticky;
  hideWhenDetached?: boolean;
  onPlaced?: () => void;
}

function PopperContent(props: ScopedProps<PopperContentProps>) {
  const {
    __scopePopper,
    ref: forwardedRef,
    side = 'bottom',
    sideOffset = 0,
    align = 'center',
    alignOffset = 0,
    arrowPadding = 0,
    avoidCollisions = true,
    collisionBoundary = [],
    collisionPadding: collisionPaddingProp = 0,
    sticky = Sticky.Partial,
    hideWhenDetached = false,
    onPlaced,
    ...contentProps
  } = props;
  const { anchor, setPlacementState } = usePopperContext(CONTENT_NAME, __scopePopper);

  const [arrow, setArrow] = useState<HTMLSpanElement | null>(null);
  const arrowSize = useSize(arrow);
  const arrowWidth = arrowSize?.width ?? 0;
  const arrowHeight = arrowSize?.height ?? 0;

  const [content, setContent] = useState<HTMLElement | null>(null);
  const composedRefs = useComposedRefs(forwardedRef, (node) => setContent(node));

  const desiredPlacement: Placement = align === 'center' ? side : `${side}-${align}`;

  const collisionPadding =
    typeof collisionPaddingProp === 'number'
      ? collisionPaddingProp
      : { top: 0, right: 0, bottom: 0, left: 0, ...collisionPaddingProp };

  const boundary = Array.isArray(collisionBoundary) ? collisionBoundary : [collisionBoundary];
  const hasExplicitBoundaries = boundary.length > 0;

  const detectOverflowOptions = {
    padding: collisionPadding,
    boundary: boundary.filter(isNotNull),
    altBoundary: hasExplicitBoundaries,
  };

  const { refs, floatingStyles, placement, isPositioned, middlewareData } = useFloating({
    strategy: 'fixed',
    placement: desiredPlacement,
    whileElementsMounted: (...args) => {
      const cleanup = autoUpdate(...args, {});
      return cleanup;
    },
    elements: { reference: anchor },
    middleware: [
      offset({ mainAxis: sideOffset + arrowHeight, alignmentAxis: alignOffset }),
      avoidCollisions &&
        shift({
          mainAxis: true,
          crossAxis: false,
          limiter: sticky === Sticky.Partial ? limitShift() : undefined,
          ...detectOverflowOptions,
        }),
      avoidCollisions && flip({ ...detectOverflowOptions }),
      size({
        ...detectOverflowOptions,
        apply: ({ elements, rects, availableWidth, availableHeight }) => {
          const { width: anchorWidth, height: anchorHeight } = rects.reference;
          const contentStyle = elements.floating.style;
          contentStyle.setProperty('--popper-available-width', `${availableWidth}px`);
          contentStyle.setProperty('--popper-available-height', `${availableHeight}px`);
          contentStyle.setProperty('--popper-anchor-width', `${anchorWidth}px`);
          contentStyle.setProperty('--popper-anchor-height', `${anchorHeight}px`);
        },
      }),
      arrow && floatingUIarrow({ element: arrow, padding: arrowPadding }),
      transformOrigin({ arrowWidth, arrowHeight }),
      hideWhenDetached &&
        hide({
          strategy: 'referenceHidden',
          ...detectOverflowOptions,
          boundary: hasExplicitBoundaries ? detectOverflowOptions.boundary : undefined,
        }),
    ],
  });

  useLayoutEffect(() => {
    setPlacementState(placement);
    return () => {
      setPlacementState(undefined);
    };
  }, [placement, setPlacementState]);

  const [placedSide, placedAlign] = getSideAndAlignFromPlacement(placement);

  const handlePlaced = useCallbackRef(onPlaced);
  useLayoutEffect(() => {
    if (isPositioned) {
      handlePlaced?.();
    }
  }, [isPositioned, handlePlaced]);

  const arrowX = middlewareData.arrow?.x;
  const arrowY = middlewareData.arrow?.y;

  const [contentZIndex, setContentZIndex] = useState<string>();

  useLayoutEffect(() => {
    if (content) setContentZIndex(window.getComputedStyle(content).zIndex);
  }, [content]);

  return (
    <div
      ref={refs.setFloating}
      style={
        {
          ...floatingStyles,
          transform: isPositioned ? floatingStyles.transform : 'translate(0,-200%)',
          minWidth: 'max-content',
          zIndex: contentZIndex,
          '--popper-transform-origin': [middlewareData.transformOrigin?.x, middlewareData.transformOrigin?.y].join(' '),
        } as CSSProperties
      }
    >
      <PopperContentProvider
        scope={__scopePopper}
        placedSide={placedSide}
        placedAlign={placedAlign}
        onArrowChange={setArrow}
        arrowX={arrowX}
        arrowY={arrowY}
      >
        <Primitive.div
          data-side={placedSide}
          data-align={placedAlign}
          {...contentProps}
          ref={composedRefs}
          style={{ ...contentProps.style, animation: !isPositioned ? 'none' : undefined }}
        />
      </PopperContentProvider>
    </div>
  );
}

/* -----------------------------------------------------------------------------------------------------
 * Popper Arrow
 * ---------------------------------------------------------------------------------------------------*/

const ARROW_NAME = 'PopperArrow';

const OPPOSITE_SIDE = {
  top: 'bottom',
  right: 'left',
  bottom: 'top',
  left: 'right',
};

type ArrowProps = ComponentPropsWithRef<typeof ArrowPrimitive.Root>;
interface PopperArrowProps extends ArrowProps {}

function PopperArrow(props: ScopedProps<PopperArrowProps>) {
  const { __scopePopper, ref: forwardedRef, ...arrowProps } = props;
  const { arrowX, arrowY, placedSide, onArrowChange } = usePopperContentContext(ARROW_NAME, __scopePopper);

  const baseSide = OPPOSITE_SIDE[placedSide];

  return (
    <span
      ref={onArrowChange}
      style={{
        position: 'absolute',
        left: arrowX,
        top: arrowY,
        [baseSide]: 0,
        transformOrigin: {
          top: '',
          right: '0 0',
          bottom: 'center 0',
          left: '100% 0',
        }[placedSide],
        transform: {
          top: 'translateY(100%)',
          right: 'translateY(50%) rotate(90deg) translateX(-50%)',
          bottom: 'rotate(180deg)',
          left: 'translateY(50%) rotate(-90deg) translateX(50%)',
        }[placedSide],
      }}
    >
      <ArrowPrimitive.Root
        {...arrowProps}
        ref={forwardedRef}
        style={{
          ...arrowProps.style,
          // inline은 width, height를 가질 수 없다. 그래서 계산이 어려움
          // block이어야 명확한 사각형 영역을 가지게 된다
          display: 'block',
        }}
      />
    </span>
  );
}

/* -----------------------------------------------------------------------------------------------*/

function isNotNull<T>(value: T | null): value is T {
  return value !== null;
}

const transformOrigin = (options: { arrowWidth: number; arrowHeight: number }): Middleware => ({
  name: 'transformOrigin',
  options,
  fn(data) {
    const { placement, rects, middlewareData } = data;

    const cannotCenterArrow = middlewareData.arrow?.centerOffset !== 0;
    const isArrowHidden = cannotCenterArrow;
    const arrowWidth = isArrowHidden ? 0 : options.arrowWidth;
    const arrowHeight = isArrowHidden ? 0 : options.arrowHeight;

    const [placedSide, placedAlign] = getSideAndAlignFromPlacement(placement);
    const noArrowAlign = { start: '0%', center: '50%', end: '100%' }[placedAlign];

    const arrowXCenter = (middlewareData.arrow?.x ?? 0) + arrowWidth / 2;
    const arrowYCenter = (middlewareData.arrow?.y ?? 0) + arrowHeight / 2;

    let x = '';
    let y = '';

    if (placedSide === 'bottom') {
      x = isArrowHidden ? noArrowAlign : `${arrowXCenter}px`;
      y = `${-arrowHeight}px`;
    } else if (placedSide === 'top') {
      x = isArrowHidden ? noArrowAlign : `${arrowXCenter}px`;
      y = `${rects.floating.height + arrowHeight}px`;
    } else if (placedSide === 'right') {
      x = `${-arrowHeight}px`;
      y = isArrowHidden ? noArrowAlign : `${arrowYCenter}px`;
    } else if (placedSide === 'left') {
      x = `${rects.floating.width + arrowHeight}px`;
      y = isArrowHidden ? noArrowAlign : `${arrowYCenter}px`;
    }
    return { data: { x, y } };
  },
});

function getSideAndAlignFromPlacement(placement: Placement) {
  const [side, align = 'center'] = placement.split('-');
  return [side as Side, align as Align] as const;
}

export {
  createPopperScope,
  //
  Popper,
  PopperAnchor,
  PopperContent,
  PopperArrow,
  //
  Popper as Root,
  PopperAnchor as Anchor,
  PopperContent as Content,
  PopperArrow as Arrow,
  //
  SIDE_OPTIONS,
  ALIGN_OPTIONS,
};
export type { PopperProps, PopperAnchorProps, PopperContentProps, PopperArrowProps };
