import { createContextScope, type Scope } from '@/hooks/create-context';
import { Primitive } from '@/components/Primitive';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type ComponentRef,
  type PointerEvent,
  type ReactNode,
  type RefObject,
  type SyntheticEvent,
} from 'react';
import { Presence } from '../presence';
import { useControllableState } from '@/hooks/useControllableState';
import { createPortal } from 'react-dom';
import composeEventHandlers from '@/utils/copmoseEventHandlers';
import { useComposedRefs } from '@/hooks/useComposedRefs';
import { useCallbackRef } from '@/hooks/useCallbackRef';
import * as DismissableLayer from '../dimissable-layer/dismissable-layer';
import type { DismissableLayerProps } from '../dimissable-layer/dismissable-layer';
import { createCollection } from '../collection/collection';
import { dispatchDiscreteCustomEvent } from '@/utils/dispatchEvent';
import { VisuallyHidden } from '../utils/visually-hidden';

/* -------------------------------------------------------------------------------------------------
 * ToastProvider
 * -----------------------------------------------------------------------------------------------*/

const PROVIDER_NAME = 'ToastProvider';

const [Collection, useCollection, createCollectionScope] = createCollection<ToastElement>('Toast');

const SwipeDirection = {
  Up: 'up',
  Down: 'down',
  Left: 'left',
  Right: 'right',
} as const;

const ToastType = {
  Foreground: 'foreground',
  Background: 'background',
} as const;

type SwipeDirection = (typeof SwipeDirection)[keyof typeof SwipeDirection];
type ToastType = (typeof ToastType)[keyof typeof ToastType];

type ToastProviderContextValue = {
  label: string;
  duration: number;
  swipeDirection: SwipeDirection;
  swipeThreshold: number;
  toastCount: number;
  viewport: ToastViewportElement | null;
  onViewportChange(viewport: ToastViewportElement): void;
  onToastAdd(): void;
  onToastRemove(): void;
  isClosePausedRef: RefObject<boolean>;
};

type ScopedProps<P> = P & { __scopeToast?: Scope };
const [createToastContext, createToastScope] = createContextScope('Toast', [createCollectionScope]);
const [ToastProviderProvider, useToastProviderContext] = createToastContext<ToastProviderContextValue>(PROVIDER_NAME);

interface ToastProviderProps {
  children?: ReactNode;
  label?: string | undefined;
  duration?: number | undefined;
  swipeDirection?: SwipeDirection | undefined;
  swipeThreshold?: number | undefined;
}

function ToastProvider(props: ScopedProps<ToastProviderProps>) {
  const {
    __scopeToast,
    label = 'Notification',
    duration = 5000,
    swipeDirection = SwipeDirection.Right,
    swipeThreshold = 50,
    children,
  } = props;
  const [viewport, setViewport] = useState<ToastViewportElement | null>(null);
  const [toastCount, setToastCount] = useState(0);
  const isClosePausedRef = useRef(false);

  return (
    <Collection.Provider scope={__scopeToast}>
      <ToastProviderProvider
        scope={__scopeToast}
        label={label}
        duration={duration}
        swipeDirection={swipeDirection}
        swipeThreshold={swipeThreshold}
        toastCount={toastCount}
        viewport={viewport}
        onViewportChange={setViewport}
        onToastAdd={useCallback(() => setToastCount((prevCount) => prevCount + 1), [])}
        onToastRemove={useCallback(() => setToastCount((prevCount) => prevCount - 1), [])}
        isClosePausedRef={isClosePausedRef}
      >
        {children}
      </ToastProviderProvider>
    </Collection.Provider>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Toast Viewport
 * -----------------------------------------------------------------------------------------------*/

const VIEWPORT_NAME = 'ToastViewport';
const VIEWPORT_DEFAULT_HOTKEY = ['F8'];
const VIEWPORT_PAUSE = 'toast,viewportPause';
const VIEWPORT_RESUME = 'toast.viewportResume';

type ToastViewportElement = ComponentRef<typeof Primitive.ol>;
type PrimitiveOrderedListProps = ComponentPropsWithRef<typeof Primitive.ol>;
interface ToastViewportProps extends PrimitiveOrderedListProps {
  hotkey?: string[];
  label?: string;
}

function ToastViewport(props: ScopedProps<ToastViewportProps>) {
  const { __scopeToast, ref: forwardedRef, hotkey = VIEWPORT_DEFAULT_HOTKEY, ...viewportProps } = props;
  const context = useToastProviderContext(VIEWPORT_NAME, __scopeToast);
  const getItems = useCollection(__scopeToast);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const headFocusProxyRef = useRef<FocusProxyElement>(null);
  const tailFocusProxyRef = useRef<FocusProxyElement>(null);
  const ref = useRef<ToastViewportElement>(null);
  const composedRefs = useComposedRefs(forwardedRef, ref, context.onViewportChange);
  const hasToasts = context.toastCount > 0;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const isHotkeyPressed = hotkey.length !== 0 && hotkey.every((key) => (event as any)[key] || event.code === key);
      if (isHotkeyPressed) ref.current?.focus();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [hotkey]);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const viewport = ref.current;
    if (hasToasts && wrapper && viewport) {
      const handlePause = () => {
        if (!context.isClosePausedRef.current) {
          const pauseEvent = new CustomEvent(VIEWPORT_PAUSE);
          viewport.dispatchEvent(pauseEvent);
          context.isClosePausedRef.current = true;
        }
      };
      const handleResume = () => {
        if (context.isClosePausedRef.current) {
          const resumeEvent = new CustomEvent(VIEWPORT_RESUME);
          viewport.dispatchEvent(resumeEvent);
          context.isClosePausedRef.current = false;
        }
      };
      const handleFocusOutResume = (event: FocusEvent) => {
        const isFocusMovingOutside = !wrapper.contains(event.relatedTarget as HTMLElement);
        if (isFocusMovingOutside) handleResume();
      };
      const handlePointerLeaveResume = () => {
        const isFocusInside = wrapper.contains(document.activeElement);
        if (!isFocusInside) handleResume();
      };

      wrapper.addEventListener('focusin', handlePause);
      wrapper.addEventListener('focusout', handleFocusOutResume);
      wrapper.addEventListener('pointermove', handlePause);
      wrapper.addEventListener('pointerleave', handlePointerLeaveResume);
      wrapper.addEventListener('blur', handlePause);
      wrapper.addEventListener('focus', handleResume);
      return () => {
        wrapper.removeEventListener('focusin', handlePause);
        wrapper.removeEventListener('focusout', handleFocusOutResume);
        wrapper.removeEventListener('pointermove', handlePause);
        wrapper.removeEventListener('pointerleave', handlePointerLeaveResume);
        wrapper.removeEventListener('blur', handlePause);
        wrapper.removeEventListener('focus', handleResume);
      };
    }
  }, [hasToasts, context.isClosePausedRef]);

  const getSortedTabbableCandidates = useCallback(
    ({ tabbingDirection }: { tabbingDirection: 'forwards' | 'backwards' }) => {
      const toastItems = getItems();
      const tabbableCandidates = toastItems.map((toastItem) => {
        const toastNode = toastItem.ref.current!;
        const toastTabbableCandidates = [toastNode, ...getTabbableCandidates(toastNode)];
        return tabbingDirection === 'forwards' ? toastTabbableCandidates : toastTabbableCandidates.reverse();
      });
      return (tabbingDirection === 'forwards' ? tabbableCandidates.reverse() : tabbableCandidates).flat();
    },
    [getItems],
  );

  return (
    <DismissableLayer.Branch
      ref={wrapperRef}
      role="region"
      tabIndex={-1}
      style={{ pointerEvents: hasToasts ? undefined : 'none' }}
    >
      {hasToasts && (
        <FocusProxy
          ref={headFocusProxyRef}
          onFocusFromOutsideViewport={() => {
            const tabbableCandidates = getSortedTabbableCandidates({
              tabbingDirection: 'forwards',
            });
            focusFirst(tabbableCandidates);
          }}
        />
      )}
      <Collection.Slot scope={__scopeToast}>
        <Primitive.ol {...viewportProps} ref={composedRefs} />
      </Collection.Slot>
      {hasToasts && (
        <FocusProxy
          ref={tailFocusProxyRef}
          onFocusFromOutsideViewport={() => {
            const tabbableCandidates = getSortedTabbableCandidates({
              tabbingDirection: 'backwards',
            });
            focusFirst(tabbableCandidates);
          }}
        />
      )}
    </DismissableLayer.Branch>
  );
}

/* -----------------------------------------------------------------------------------------------*/

const FOCUS_PROXY_NAME = 'ToatFocusProxy';

type FocusProxyElement = ComponentRef<typeof VisuallyHidden>;
type VisuallyHiddenProps = ComponentPropsWithRef<typeof VisuallyHidden>;
interface FocusProxyProps extends VisuallyHiddenProps {
  onFocusFromOutsideViewport(): void;
}

function FocusProxy(props: ScopedProps<FocusProxyProps>) {
  const { __scopeToast, ref: forwardedRef, onFocusFromOutsideViewport, ...proxyProps } = props;
  const context = useToastProviderContext(FOCUS_PROXY_NAME, __scopeToast);
  return (
    <VisuallyHidden
      tabIndex={0}
      {...proxyProps}
      ref={forwardedRef}
      style={{ position: 'fixed' }}
      onFocus={(event) => {
        const prevFocusedElement = event.relatedTarget as HTMLElement | null;
        const isFocusFromOutsideViewport = !context.viewport?.contains(prevFocusedElement);
        if (isFocusFromOutsideViewport) onFocusFromOutsideViewport();
      }}
    />
  );
}

/* -------------------------------------------------------------------------------------------------
 * Toast
 * -----------------------------------------------------------------------------------------------*/

const TOAST_NAME = 'Toast';
const TOAST_SWIPE_START = 'toast.swipeStart';
const TOAST_SWIPE_MOVE = 'toast.swipeMove';
const TOAST_SWIPE_CANCEL = 'toast.swipeCacncel';
const TOAST_SWIPE_END = 'toast.swipeEnd';

type ToastElement = ToastImplElement;
interface ToastProps extends Omit<ToastImplProps, keyof ToastImplPrivateProps> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?(open: boolean): void;
  forceMount?: true;
}

function Toast(props: ScopedProps<ToastProps>) {
  const { ref: forwardedRef, forceMount, open: openProp, defaultOpen, onOpenChange, ...toastProps } = props;
  const [open, setOpen] = useControllableState({
    prop: openProp,
    defaultProp: defaultOpen ?? true,
    onChange: onOpenChange,
  });

  return (
    <Presence present={forceMount || open}>
      <ToastImpl
        open={open}
        {...toastProps}
        ref={forwardedRef}
        onClose={() => setOpen(false)}
        onPause={useCallbackRef(props.onPause)}
        onResume={useCallbackRef(props.onResume)}
        onSwipeStart={composeEventHandlers(props.onSwipeStart, (event) => {
          event.currentTarget.setAttribute('data-swipe', 'start');
        })}
        onSwipeMove={composeEventHandlers(props.onSwipeMove, (event) => {
          const { x, y } = event.detail.delta;
          event.currentTarget.setAttribute('data-swipe', 'move');
          event.currentTarget.style.setProperty('--toast-swipe-move-x', `${x}px`);
          event.currentTarget.style.setProperty('--toast-swipe-move-y', `${y}px`);
        })}
        onSwipeCancel={composeEventHandlers(props.onSwipeCancel, (event) => {
          event.currentTarget.setAttribute('data-swipe', 'cancel');
          event.currentTarget.style.removeProperty('--toast-swipe-move-x');
          event.currentTarget.style.removeProperty('--toast-swipe-move-y');
          event.currentTarget.style.removeProperty('--toast-swipe-end-x');
          event.currentTarget.style.removeProperty('--toast-swipe-end-y');
        })}
        onSwipeEnd={composeEventHandlers(props.onSwipeEnd, (event) => {
          const { x, y } = event.detail.delta;
          event.currentTarget.setAttribute('data-swipe', 'end');
          event.currentTarget.style.removeProperty('--toast-swipe-move-x');
          event.currentTarget.style.removeProperty('--toast-swipe-move-y');
          event.currentTarget.style.setProperty('--toast-swipe-end-x', `${x}px`);
          event.currentTarget.style.setProperty('--toast-swipe-end-y', `${y}px`);
          setOpen(false);
        })}
      />
    </Presence>
  );
}

/* -----------------------------------------------------------------------------------------------*/

type SwipeEvent = { currentTarget: EventTarget & ToastElement } & Omit<
  CustomEvent<{ originalEvent: PointerEvent; delta: { x: number; y: number } }>,
  'currentTarget'
>;

const [ToastInteractiveProvider, useToastInteractiveContext] = createToastContext(TOAST_NAME, { onClose() {} });

type ToastImplElement = ComponentRef<typeof Primitive.li>;

type ToastImplPrivateProps = { open: boolean; onClose(): void };
type PrimitiveListItemProps = ComponentPropsWithRef<typeof Primitive.li>;
interface ToastImplProps extends ToastImplPrivateProps, PrimitiveListItemProps {
  type?: ToastType;
  duration?: number;
  onEscapeKeyDown?: DismissableLayerProps['onEscapeKeyDown'];
  onPause?(): void;
  onResume?(): void;
  onSwipeStart?(event: SwipeEvent): void;
  onSwipeMove?(event: SwipeEvent): void;
  onSwipeCancel?(event: SwipeEvent): void;
  onSwipeEnd?(event: SwipeEvent): void;
}

function ToastImpl(props: ScopedProps<ToastImplProps>) {
  const {
    __scopeToast,
    ref: forwardedRef,
    type = ToastType.Foreground,
    duration: durationProp,
    open,
    onClose,
    onEscapeKeyDown,
    onPause,
    onResume,
    onSwipeStart,
    onSwipeMove,
    onSwipeCancel,
    onSwipeEnd,
    ...toastProps
  } = props;
  const context = useToastProviderContext(TOAST_NAME, __scopeToast);
  const getItems = useCollection(__scopeToast);
  const duration = durationProp || context.duration;
  const [node, setNode] = useState<ToastImplElement | null>(null);
  const composedRefs = useComposedRefs(forwardedRef, setNode);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const swipeDeltaRef = useRef<{ x: number; y: number } | null>(null);
  const closeTimerStartTimeRef = useRef(0); // 시작 (또는 재개)된 시점의 타임 스탬프
  const closeTimerRemainingTimeRef = useRef(duration); // Toast가 닫히기까지 남은 시간
  const closeTimerRef = useRef(0); // 타이머 취소/초기화 용
  const handleClose = useCallbackRef(() => {
    const isFocusInToast = node?.contains(document.activeElement);
    if (isFocusInToast) context.viewport?.focus();
    onClose();
  });

  const startTimer = useCallback(
    (duration: number) => {
      if (!duration || duration === Infinity) return;
      window.clearTimeout(closeTimerRef.current);
      closeTimerStartTimeRef.current = new Date().getTime();
      closeTimerRef.current = window.setTimeout(handleClose, duration);
    },
    [handleClose],
  );

  useEffect(() => {
    const viewport = context.viewport;
    if (viewport) {
      const handleResume = () => {
        startTimer(closeTimerRemainingTimeRef.current);
        onResume?.();
      };
      const handlePause = () => {
        const elapsedTime = new Date().getTime() - closeTimerStartTimeRef.current;
        closeTimerRemainingTimeRef.current = closeTimerRemainingTimeRef.current - elapsedTime;
        window.clearTimeout(closeTimerRef.current);
        onPause?.();
      };
      viewport.addEventListener(VIEWPORT_PAUSE, handlePause);
      viewport.addEventListener(VIEWPORT_RESUME, handleResume);
      return () => {
        viewport.removeEventListener(VIEWPORT_PAUSE, handlePause);
        viewport.removeEventListener(VIEWPORT_RESUME, handleResume);
      };
    }
  }, [context.viewport, duration, onPause, onResume, startTimer]);

  useEffect(() => {
    closeTimerRemainingTimeRef.current = duration;
    if (open && !context.isClosePausedRef.current) {
      startTimer(duration);
    }
  }, [open, duration, context.isClosePausedRef, startTimer]);

  useEffect(() => {
    return () => {
      window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    context.onToastAdd();
    return () => context.onToastRemove();
  }, [node]);

  if (!context.viewport) return null;

  return (
    <ToastInteractiveProvider scope={__scopeToast} onClose={handleClose}>
      {createPortal(
        <Collection.ItemSlot scope={__scopeToast}>
          <DismissableLayer.Root
            asChild
            onEscapeKeyDown={composeEventHandlers(onEscapeKeyDown, (event) => {
              const isFocusInToast = getItems().some((item) => item.ref.current?.contains(event.target as Node | null));
              if (!isFocusInToast) {
                handleClose();
              }
            })}
          >
            <Primitive.li
              data-state={open ? 'open' : 'closed'}
              {...toastProps}
              ref={composedRefs}
              onKeyDown={composeEventHandlers(props.onKeyDown, (event) => {
                if (event.key !== 'Escape') return;
                onEscapeKeyDown?.(event.nativeEvent);
                if (!event.nativeEvent.defaultPrevented) {
                  handleClose();
                }
              })}
              onPointerDown={composeEventHandlers(props.onPointerDown, (event) => {
                if (event.button !== 0) return;
                pointerStartRef.current = { x: event.clientX, y: event.clientY };
              })}
              onPointerMove={composeEventHandlers(props.onPointerMove, (event) => {
                if (!pointerStartRef.current) return;
                const x = event.clientX - pointerStartRef.current.x;
                const y = event.clientY - pointerStartRef.current.y;
                const hasSwipeMoveStarted = Boolean(swipeDeltaRef.current);
                const isHorizontalSwipe = ['left', 'right'].includes(context.swipeDirection);
                const clamp = ['left', 'up'].includes(context.swipeDirection) ? Math.min : Math.max;
                const clampedX = isHorizontalSwipe ? clamp(0, x) : 0;
                const clampedY = !isHorizontalSwipe ? clamp(0, y) : 0;
                const moveStartBuffer = event.pointerType === 'touch' ? 10 : 2;
                const delta = { x: clampedX, y: clampedY };
                const eventDetail = { originalEvent: event, delta };
                if (hasSwipeMoveStarted) {
                  swipeDeltaRef.current = delta;
                  handleAndDispatchCustomEvent(TOAST_SWIPE_MOVE, onSwipeMove, eventDetail, { discrete: false });
                } else if (isDeltaInDirection(delta, context.swipeDirection, moveStartBuffer)) {
                  swipeDeltaRef.current = delta;
                  handleAndDispatchCustomEvent(TOAST_SWIPE_START, onSwipeStart, eventDetail, { discrete: false });
                  (event.target as HTMLElement).setPointerCapture(event.pointerId);
                } else if (Math.abs(x) > moveStartBuffer || Math.abs(y) > moveStartBuffer) {
                  pointerStartRef.current = null;
                }
              })}
              onPointerUp={composeEventHandlers(props.onPointerUp, (event) => {
                const delta = swipeDeltaRef.current;
                const target = event.target as HTMLElement;
                if (target.hasPointerCapture(event.pointerId)) {
                  target.releasePointerCapture(event.pointerId);
                }
                swipeDeltaRef.current = null;
                pointerStartRef.current = null;
                if (delta) {
                  const toast = event.currentTarget;
                  const eventDetail = { originalEvent: event, delta };
                  if (isDeltaInDirection(delta, context.swipeDirection, context.swipeThreshold)) {
                    handleAndDispatchCustomEvent(TOAST_SWIPE_END, onSwipeEnd, eventDetail, { discrete: true });
                  } else {
                    handleAndDispatchCustomEvent(TOAST_SWIPE_CANCEL, onSwipeCancel, eventDetail, { discrete: true });
                  }
                  toast.addEventListener('click', (event) => event.preventDefault(), { once: true });
                }
              })}
            />
          </DismissableLayer.Root>
        </Collection.ItemSlot>,
        context.viewport,
      )}
      ;
    </ToastInteractiveProvider>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Toast Title
 * -----------------------------------------------------------------------------------------------*/

type PrimitiveDivProps = ComponentPropsWithRef<typeof Primitive.div>;
interface ToastTitleProps extends PrimitiveDivProps {}

function ToastTitle(props: ScopedProps<ToastTitleProps>) {
  const { __scopeToast, ref: forwardedRef, ...titleProps } = props;
  return <Primitive.div {...titleProps} ref={forwardedRef} />;
}

/* -------------------------------------------------------------------------------------------------
 * Toast Description
 * -----------------------------------------------------------------------------------------------*/

interface ToastDescriptionProps extends PrimitiveDivProps {}

function ToastDescription(props: ScopedProps<ToastDescriptionProps>) {
  const { __scopeToast, ref: forwardedRef, ...descriptionProps } = props;
  return <Primitive.div {...descriptionProps} ref={forwardedRef} />;
}

/* -------------------------------------------------------------------------------------------------
 * Toast Action
 * -----------------------------------------------------------------------------------------------*/

interface ToastActionProps extends ToastCloseProps {
  altText: string;
}

function ToastAction(props: ScopedProps<ToastActionProps>) {
  const { ref: forwardedRef, altText, ...actionProps } = props;
  return (
    <>
      <ToastClose {...actionProps} ref={forwardedRef} />
    </>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Toast Close
 * -----------------------------------------------------------------------------------------------*/

const CLOSE_NAME = 'ToastClose';

type PrimitivieButtonProps = ComponentPropsWithRef<typeof Primitive.button>;
interface ToastCloseProps extends PrimitivieButtonProps {}

function ToastClose(props: ScopedProps<ToastCloseProps>) {
  const { __scopeToast, ref: forwardedRef, ...closeProps } = props;
  const interactiveContext = useToastInteractiveContext(CLOSE_NAME, __scopeToast);

  return (
    <Primitive.button
      type="button"
      {...closeProps}
      ref={forwardedRef}
      onClick={composeEventHandlers(props.onClick, interactiveContext.onClose)}
    />
  );
}

/* ---------------------------------------------------------------------------------------------- */

function handleAndDispatchCustomEvent<E extends CustomEvent, ReactEvent extends SyntheticEvent>(
  name: string,
  handler: ((event: E) => void) | undefined,
  detail: { originalEvent: ReactEvent } & (E extends CustomEvent<infer D> ? D : never),
  { discrete }: { discrete: boolean },
) {
  const currentTarget = detail.originalEvent.currentTarget as HTMLElement;
  const event = new CustomEvent(name, { bubbles: true, cancelable: true, detail });
  if (handler) currentTarget.addEventListener(name, handler as EventListener, { once: true });

  if (discrete) {
    dispatchDiscreteCustomEvent(currentTarget, event);
  } else {
    currentTarget.dispatchEvent(event);
  }
}

const isDeltaInDirection = (delta: { x: number; y: number }, direction: SwipeDirection, threshold = 0) => {
  const deltaX = Math.abs(delta.x);
  const deltaY = Math.abs(delta.y);
  const isDeltaX = deltaX > deltaY;
  if (direction === SwipeDirection.Left || direction === SwipeDirection.Right) {
    return isDeltaX && deltaX > threshold;
  } else {
    return !isDeltaX && deltaY > threshold;
  }
};

function getTabbableCandidates(container: HTMLElement) {
  const nodes: HTMLElement[] = [];
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_ELEMENT, {
    acceptNode: (node: any) => {
      const isHiddenInput = node.tagName === 'INPUT' && node.type === 'hidden';
      if (node.disabled || node.hidden || isHiddenInput) return NodeFilter.FILTER_SKIP;
      return node.tabIndex >= 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    },
  });
  while (walker.nextNode()) nodes.push(walker.currentNode as HTMLElement);
  return nodes;
}

function focusFirst(candidates: HTMLElement[]) {
  const previouslyFocusedElement = document.activeElement;
  return candidates.some((candidate) => {
    if (candidate === previouslyFocusedElement) return true;
    candidate.focus();
    return document.activeElement !== previouslyFocusedElement;
  });
}

export {
  createToastScope,
  //
  ToastProvider,
  ToastViewport,
  Toast,
  ToastTitle,
  ToastDescription,
  ToastAction,
  ToastClose,
  //
  ToastProvider as Provider,
  ToastViewport as Viewport,
  Toast as Root,
  ToastTitle as Title,
  ToastDescription as Description,
  ToastAction as Action,
  ToastClose as Close,
};
export type {
  ToastProviderProps,
  ToastViewportProps,
  ToastProps,
  ToastTitleProps,
  ToastDescriptionProps,
  ToastCloseProps,
};
