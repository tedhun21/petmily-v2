import { Primitive } from '@/components/Primitive';
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type AriaAttributes,
  type ComponentPropsWithRef,
  type KeyboardEvent,
} from 'react';
import { useComposedRefs } from '@/hooks/useComposedRefs';
import { createCollection } from '../collection/collection';
import { createContextScope, type Scope } from '@/hooks/create-context';
import { useControllableState } from '@/hooks/useControllableState';
import composeEventHandlers from '@/utils/copmoseEventHandlers';
import { useIsHydrated } from '@/hooks/useIsHydrated';
import { useCallbackRef } from '@/hooks/useCallbackRef';

const ENTRY_FOCUS = 'rovingFocusGroup.onEntryFocus';
const EVENT_OPTIONS = { bubbles: false, cancelable: true };

/* -------------------------------------------------------------------------------------------------
 * RovingFocusGroup
 * -----------------------------------------------------------------------------------------------*/

const GROUP_NAME = 'RovingFocusGroup';

type ItemData = { id: string; focusable: boolean; active: boolean };
const [Collection, useCollection, createCollectionScope] = createCollection<HTMLSpanElement, ItemData>(GROUP_NAME);

type ScopedProps<P> = P & { __scopeRovingFocusGroup?: Scope };
const [createRovingFocusGroupContext, createRovingFocusGroupScope] = createContextScope(GROUP_NAME, [
  createCollectionScope,
]);

type Orientation = AriaAttributes['aria-orientation'];
type Direction = 'ltr' | 'rtl';

interface RovingFocusGroupOptions {
  orientation?: Orientation;
  dir?: Direction;
  loop?: boolean;
}

type RovingContextValue = RovingFocusGroupOptions & {
  currentTabStopId: string | null;
  onItemFocus(tabStopId: string): void;
  onItemShiftTab(): void;
  onFocusableItemAdd(): void;
  onFocusableItemRemove(): void;
};

const [RovingFocusProvider, useRovingFocusContext] = createRovingFocusGroupContext<RovingContextValue>(GROUP_NAME);

interface RovingFocusGroupProps extends RovingFocusGroupImplProps {}

function RovingFocusGroup(props: ScopedProps<RovingFocusGroupProps>) {
  return (
    <Collection.Provider scope={props.__scopeRovingFocusGroup}>
      <Collection.Slot scope={props.__scopeRovingFocusGroup}>
        <RovingFocusGroupImpl {...props} />
      </Collection.Slot>
    </Collection.Provider>
  );
}

type PrimitiveDivProps = ComponentPropsWithRef<typeof Primitive.div>;
interface RovingFocusGroupImplProps extends Omit<PrimitiveDivProps, 'dir'>, RovingFocusGroupOptions {
  currentTabStopId?: string | null;
  defaultCurrentTabStopId?: string;
  onCurrentTabStopIdChange?: (tabStopId: string | null) => void;
  onEntryFocus?: (event: Event) => void;
  preventScrollOnEntryFocus?: boolean;
}

function RovingFocusGroupImpl(props: ScopedProps<RovingFocusGroupImplProps>) {
  const {
    __scopeRovingFocusGroup,
    ref: forwardedRef,
    orientation,
    loop = false,
    currentTabStopId: currentTabStopIdProp,
    defaultCurrentTabStopId,
    onCurrentTabStopIdChange,
    onEntryFocus,
    preventScrollOnEntryFocus = false,
    ...groupProps
  } = props;
  const ref = useRef<HTMLDivElement>(null);
  const composedRefs = useComposedRefs(forwardedRef, ref);
  const [currentTabStopId, setCurrentTabStopId] = useControllableState({
    prop: currentTabStopIdProp,
    defaultProp: defaultCurrentTabStopId ?? null,
    onChange: onCurrentTabStopIdChange,
  });
  const [isTabbingBackOut, setIsTabbingBackOut] = useState(false);
  const handleEntryFocus = useCallbackRef(onEntryFocus);
  const getItems = useCollection(__scopeRovingFocusGroup);
  const isClickFocusRef = useRef(false);
  const [focusableItemsCount, setFocusableItemsCount] = useState(0);

  useEffect(() => {
    const node = ref.current;
    if (node) {
      node.addEventListener(ENTRY_FOCUS, handleEntryFocus);
      return () => node.removeEventListener(ENTRY_FOCUS, handleEntryFocus);
    }
  }, [handleEntryFocus]);

  return (
    <RovingFocusProvider
      scope={__scopeRovingFocusGroup}
      orientation={orientation}
      loop={loop}
      currentTabStopId={currentTabStopId}
      onItemFocus={useCallback((tabStopId: string) => setCurrentTabStopId(tabStopId), [setCurrentTabStopId])}
      onItemShiftTab={useCallback(() => setIsTabbingBackOut(true), [])}
      onFocusableItemAdd={useCallback(() => setFocusableItemsCount((prevCount) => prevCount + 1), [])}
      onFocusableItemRemove={useCallback(() => setFocusableItemsCount((prevCount) => prevCount - 1), [])}
    >
      <Primitive.div
        tabIndex={isTabbingBackOut || focusableItemsCount === 0 ? -1 : 0}
        {...groupProps}
        ref={composedRefs}
        onMouseDown={composeEventHandlers(props.onMouseDown, () => {
          isClickFocusRef.current = true;
        })}
        onFocus={composeEventHandlers(props.onFocus, (event) => {
          // safari는 마우스로 버튼을 클릭했을 때 버튼에 실제로 포서를 주지 않는 기본 스펙을 가지고 있다.
          // 대신 그 버튼을 감싸고 있는 감시용 Wrapper 엘리먼트가 포커스를 먹게된다
          // 그래서, Tab을 쳐서 들어온 건지 isClickFocusRef 플래그로 기억
          // 오직 키보드로 들어왔을 때(isKeyboardFocus)만 자식에게 포커스를 강제로 넘겨주는 로직
          const isKeyboardFocus = !isClickFocusRef.current;

          if (event.target === event.currentTarget && isKeyboardFocus && !isTabbingBackOut) {
            const entryFocusEvent = new CustomEvent(ENTRY_FOCUS, EVENT_OPTIONS);
            event.currentTarget.dispatchEvent(entryFocusEvent);

            if (!entryFocusEvent.defaultPrevented) {
              const items = getItems().filter((item) => item.focusable);
              const activeItem = items.find((item) => item.active);
              const currentItem = items.find((item) => item.id === currentTabStopId);
              const candidateItems = [activeItem, currentItem, ...items].filter(Boolean) as typeof items;
              const candidateNodes = candidateItems.map((item) => item.ref.current!);
              focusFirst(candidateNodes, preventScrollOnEntryFocus);
            }
          }

          isClickFocusRef.current = false;
        })}
        onBlur={composeEventHandlers(props.onBlur, () => setIsTabbingBackOut(false))}
      />
    </RovingFocusProvider>
  );
}

/* -------------------------------------------------------------------------------------------------
 * RovingFocusGroupItem
 * -----------------------------------------------------------------------------------------------*/

const ITEM_NAME = 'RovingFocusGroupItem';

type PrimitiveSpanProps = ComponentPropsWithRef<typeof Primitive.span>;
interface RovingFocusItemProps extends PrimitiveSpanProps {
  tabStopId?: string;
  focusable?: boolean;
  active?: boolean;
}

function RovingFocusGroupItem(props: ScopedProps<RovingFocusItemProps>) {
  const {
    __scopeRovingFocusGroup,
    ref: forwardedRef,
    focusable = true,
    active = false,
    tabStopId,
    ...itemProps
  } = props;
  const autoId = useId();
  const id = tabStopId || autoId;
  const {
    loop,
    orientation,
    dir,
    currentTabStopId,
    onItemFocus,
    onItemShiftTab,
    onFocusableItemAdd,
    onFocusableItemRemove,
  } = useRovingFocusContext(ITEM_NAME, __scopeRovingFocusGroup);
  const isCurrentTabStop = currentTabStopId === id;
  const getItems = useCollection(__scopeRovingFocusGroup);

  const isHydrated = useIsHydrated();

  // Post-hydration
  useLayoutEffect(() => {
    if (!isHydrated || !focusable) return;
    onFocusableItemAdd();
    return () => onFocusableItemRemove();
  }, []);

  // Pre-hydration
  useEffect(() => {
    if (isHydrated || !focusable) return;
    onFocusableItemAdd();
    return () => onFocusableItemRemove();
  }, []);

  return (
    <Collection.ItemSlot scope={__scopeRovingFocusGroup} id={id} focusable={focusable} active={active}>
      <Primitive.span
        tabIndex={isCurrentTabStop ? 0 : -1}
        {...itemProps}
        ref={forwardedRef}
        onFocus={composeEventHandlers(props.onFocus, () => onItemFocus(id))}
        onKeyDown={composeEventHandlers(props.onKeyDown, (event) => {
          if (event.key === 'Tab' && event.shiftKey) {
            onItemShiftTab();
            return;
          }

          if (event.target !== event.currentTarget) return;

          const focusIntent = getFocusIntent(event, orientation, dir);

          if (focusIntent !== undefined) {
            if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
            event.preventDefault();
            const items = getItems().filter((item) => item.focusable);
            let candidateNodes = items.map((item) => item.ref.current!);

            if (focusIntent === 'last') candidateNodes.reverse();
            else if (focusIntent === 'prev' || focusIntent === 'next') {
              if (focusIntent === 'prev') candidateNodes.reverse();
              const currentIndex = candidateNodes.indexOf(event.currentTarget);
              candidateNodes = loop
                ? wrapArray(candidateNodes, currentIndex + 1)
                : candidateNodes.slice(currentIndex + 1);
            }

            setTimeout(() => focusFirst(candidateNodes));
          }
        })}
      />
    </Collection.ItemSlot>
  );
}

/* -------------------------------------------------------------------------------------------------*/

const MAP_KEY_TO_FOCUS_INTENT: Record<string, FocusIntent> = {
  ArrowLeft: 'prev',
  ArrowUp: 'prev',
  ArrowRight: 'next',
  ArrowDown: 'next',
  PageUp: 'first',
  Home: 'first',
  PageDown: 'last',
  End: 'last',
};

function getDirectionAwareKey(key: string, dir?: Direction) {
  if (dir !== 'rtl') return key;
  return key === 'ArrowLeft' ? 'ArrowRight' : key === 'ArrowRight' ? 'ArrowLeft' : key;
}

type FocusIntent = 'first' | 'last' | 'prev' | 'next';

function getFocusIntent(event: KeyboardEvent, orientation?: Orientation, dir?: Direction) {
  const key = getDirectionAwareKey(event.key, dir);
  if (orientation === 'vertical' && ['ArrowLeft', 'ArrowRight'].includes(key)) return undefined;
  if (orientation === 'horizontal' && ['ArrowUp', 'ArrowDown'].includes(key)) return undefined;
  return MAP_KEY_TO_FOCUS_INTENT[key];
}

function focusFirst(candidates: HTMLElement[], preventScroll = false) {
  const PREVIOUSLY_FOCUSED_ELEMENT = document.activeElement;
  for (const candidate of candidates) {
    if (candidate === PREVIOUSLY_FOCUSED_ELEMENT) return;
    candidate.focus({ preventScroll });
    if (document.activeElement !== PREVIOUSLY_FOCUSED_ELEMENT) return;
  }
}

function wrapArray<T>(array: T[], startIndex: number) {
  return array.map((_, index) => array[(startIndex + index) % array.length]);
}

export {
  createRovingFocusGroupScope,
  //
  RovingFocusGroup,
  RovingFocusGroupItem,
  //
  RovingFocusGroup as Root,
  RovingFocusGroupItem as Item,
};
export type { RovingFocusGroupProps, RovingFocusItemProps };

/**
 * 상황: 포커스 가능한 아이템 개수를 세야 함.
 *
 * 1. 렌더 중에서는 못 센다
 * - DOM에 아이템들이 다 붙어야 셀 수 있음 -> effect(useEffect, useLayoutEffect) 안에서 세야 함.
 * 
 * 2. useEffect로 세면 깜빡인다 (paint 후에 실행)
 * - 그려짐(count=0) -> 화면에 보임 -> useEffect 실행, count계산 -> 다시 그려짐(count=5)
 * 
 * 3. 그래서 useLayoutEffect를 써야 한다. (paint 전에 실행)
 * - 그려지기 전에 count 계산 끝냄 -> 그제서야 paint(count=5만 보임)
 * 
 * 4. 근데 SSR에서는 useLayoutEffect는 못 쓴다
 * 서버엔 DOM도, paint도 없음 -> React가 서버에서 useLayoutEffect 콜백을 아예 실행 안 하고 경고만 던짐
 * 
 * 5. `typeof window`로 구분하면 될 것 같지만 안 된다
 * - 브라우저에서 React가 hydrate 하는 바로 그 첫 렌더 순간에도 `window`는 이미 있음
 * - 이 시점 렌더 결과는 서버 HTML과 똑같아야 하는데, `window`체크를 쓰면 여기서 값이 달라져서 hydration mismatch 에러가 남
 * 
 * 6. 그래서 필요한 것: "서버 렌더"와 "브라우저의 hydrate 첫 렌더"는 값을 일치(false)시키고, hydrate가 완전히 끝난 다음에만 true로 바뀌는 값
 * - `isHydrated`
 * - 서버 렌더 -> `false`
 * - 브라우저 hydrate 첫 렌더 -> `false` (서버와 일치, mismatch 없음)
 * - hydrate 완료 -> `true`로 전환 (여기서 리렌더 발생)
 * 
 * 7. 조합
 * `useLayoutEffect(() => {
      if (!isHydrated) return; // 서버/hydrate 중엔 여기서 멈춤
      const count = getItems().filter(i => i.focusable).length;
      setCount(count);
    }, [isHydrated]);`
 * - 서버: 애초에 실행 안 됨
 * - hydrate 중: `isHydrated=false` 라 계산 skip, mismatch 안 남
 * - hydrate 완료 직후: `isHydrate=true`가 되며 리렌더 -> 이때 진짜 브라우저 환경이니 DOM 읽어서
 * count 계산 -> paint 전에 끝남 -> 사용자는 처음부터 맞는 count만 봄
 */
