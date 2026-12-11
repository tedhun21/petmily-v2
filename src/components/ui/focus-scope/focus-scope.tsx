import { useCallbackRef } from '@/hooks/useCallbackRef';
import { useComposedRefs } from '@/hooks/useComposedRefs';
import { Primitive } from '@/components/Primitive';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type ReactNode,
} from 'react';

const AUTOFOCUS_ON_MOUNT = 'focusScope.autoFocusOnMount';
const AUTOFOCUS_ON_UNMOOUNT = 'focusScope.autooFocusOnUnmount';
const EVENT_OPTIONS = { bubbles: false, cancelable: true };

type FocusableTarget = HTMLElement | { focus(): void };

type PrimitiveDivProps = ComponentPropsWithRef<typeof Primitive.div>;
interface FocusScopeProps extends PrimitiveDivProps {
  loop?: boolean;
  trapped?: boolean;
  branches?: HTMLElement[];
  onMountAutoFocus?: (event: Event) => void;
  onUnmountAutoFocus?: (event: Event) => void;
}

function FocusScope(props: FocusScopeProps) {
  const {
    ref: forwardedRef,
    loop = false,
    trapped = false,
    branches,
    onMountAutoFocus: onMountAutoFocusProp,
    onUnmountAutoFocus: onUnmountAutoFocusProp,
    ...scopeProps
  } = props;
  const [container, setContainer] = useState<HTMLElement | null>(null);
  const onMountAutoFocus = useCallbackRef(onMountAutoFocusProp);
  const onUnmountAutoFocus = useCallbackRef(onUnmountAutoFocusProp);
  const lastFocusedElementRef = useRef<HTMLElement | null>(null);
  const composedRefs = useComposedRefs(forwardedRef, setContainer);

  const branchesRef = useRef(branches);
  useEffect(() => {
    branchesRef.current = branches;
  });

  const isTargetInScope = useCallback(
    (target: HTMLElement | null) => {
      if (!target) return false;
      if (container?.contains(target)) return true;
      return Boolean(branchesRef.current?.some((branch) => branch.contains(target)));
    },
    [container],
  );

  const focusScope = useRef({
    paused: false,
    pause() {
      this.paused = true;
    },
    resume() {
      this.paused = false;
    },
  }).current;

  useEffect(() => {
    if (trapped) {
      function handleFocusIn(event: FocusEvent) {
        if (focusScope.paused || !container) return;
        const target = event.target as HTMLElement | null;
        if (isTargetInScope(target)) {
          lastFocusedElementRef.current = target;
        } else {
          focus(lastFocusedElementRef.current, { select: true });
        }
      }
      function handleFocusOut(event: FocusEvent) {
        if (focusScope.paused || !container) return;
        const relatedTarget = event.relatedTarget as HTMLElement | null;

        if (relatedTarget === null) return;
        if (!isTargetInScope(relatedTarget)) {
          focus(lastFocusedElementRef.current, { select: true });
        }
      }

      document.addEventListener('focusin', handleFocusIn);
      document.addEventListener('focusout', handleFocusOut);

      return () => {
        document.removeEventListener('focusin', handleFocusIn);
        document.removeEventListener('focusout', handleFocusOut);
      };
    }
  }, [trapped, container]);

  useEffect(() => {
    if (container) {
      focusScopesStack.add(focusScope);
      const previouslyFocusedElement = document.activeElement as HTMLElement | null; // 열기전 포커스된 요소 위치
      const hasFocusedCandidate = container.contains(previouslyFocusedElement);

      // 이전 포커스에서 이 요소가 포함되어있지 않았다면,
      if (!hasFocusedCandidate) {
        const mountEvent = new CustomEvent(AUTOFOCUS_ON_MOUNT, EVENT_OPTIONS);
        container.addEventListener(AUTOFOCUS_ON_MOUNT, onMountAutoFocus);
        container.dispatchEvent(mountEvent);
        if (!mountEvent.defaultPrevented) {
          focusFirst(removeLinks(getTabbableCandidates(container)), { select: true });
          if (document.activeElement === previouslyFocusedElement) {
            focus(container);
          }
        }
      }

      return () => {
        container.removeEventListener(AUTOFOCUS_ON_MOUNT, onMountAutoFocus);

        setTimeout(() => {
          const unmountEvent = new CustomEvent(AUTOFOCUS_ON_UNMOOUNT, EVENT_OPTIONS);
          container.addEventListener(AUTOFOCUS_ON_UNMOOUNT, onUnmountAutoFocus);
          container.dispatchEvent(unmountEvent);
          if (!unmountEvent.defaultPrevented) {
            focus(previouslyFocusedElement ?? document.body, { select: true });
          }
          container.removeEventListener(AUTOFOCUS_ON_UNMOOUNT, onUnmountAutoFocus);

          focusScopesStack.remove(focusScope);
        }, 0);
      };
    }
  }, [container, onMountAutoFocus, onUnmountAutoFocus, focusScope]);

  // focus - Shift, Shift+Tab
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!loop && !trapped) return;

      const isTabKey = event.key === 'Tab' && !event.altKey && !event.ctrlKey && !event.metaKey;
      const focusedElement = document.activeElement as HTMLElement | null;

      if (isTabKey && focusedElement) {
        const container = event.currentTarget as HTMLElement;
        const [first, last] = getTabbableEdges(container);
        const hasTabbableElementsInside = first && last;

        if (!hasTabbableElementsInside) {
          // 안에 포커스할 수 있는 요소가 없는 경우
          if (focusedElement === container) event.preventDefault();
        } else {
          // 포커스할 요소가 있는 경우
          if (!event.shiftKey && focusedElement === last) {
            // 순방향이동: 마지막 요소에서 Tab을 누르면 첫번째로 이동
            event.preventDefault();
            if (loop) focus(first, { select: true });
          } else if (event.shiftKey && focusedElement === first) {
            // 역방향 이동: 첫번 째 요소에서 Shift+Tab 이동하면 마지막으로 이동
            event.preventDefault();
            if (loop) focus(last, { select: true });
          }
        }
      }
    },
    [loop, trapped, focusScope.paused],
  );

  return <Primitive.div tabIndex={-1} {...scopeProps} ref={composedRefs} onKeyDown={handleKeyDown} />;
}

/* -----------------------------------------------------------------------------------------------------
 * FocusScope branch registry
 * ---------------------------------------------------------------------------------------------------*/
interface FocusScopeBranchRegistry {
  add: (node: HTMLElement) => void;
  remove: (node: HTMLElement) => void;
}

const FocusScopeBranchContext = createContext<FocusScopeBranchRegistry | null>(null);

interface FocusScopeBranchProviderProps {
  registry: FocusScopeBranchRegistry | null | undefined;
  children?: ReactNode;
}

function FocusScopeBranchProvider({ registry, children }: FocusScopeBranchProviderProps) {
  if (!registry) {
    return children;
  }
  return <FocusScopeBranchContext.Provider value={registry}>{children}</FocusScopeBranchContext.Provider>;
}

function useFocusScopeBranchRegistry() {
  const [nodes, setNodes] = useState<HTMLElement[]>([]);
  const registry = useMemo<FocusScopeBranchRegistry>(
    () => ({
      add: (node) => setNodes((prev) => (prev.includes(node) ? prev : [...prev, node])),
      remove: (node) => setNodes((prev) => prev.filter((current) => current !== node)),
    }),
    [],
  );
  return { nodes, registry };
}

function useFocusScopeBranch(node: HTMLElement | null) {
  const registry = useContext(FocusScopeBranchContext);
  useEffect(() => {
    if (!node || !registry) return;
    registry.add(node);
    return () => registry.remove(node);
  }, [node, registry]);
}

/* -----------------------------------------------------------------------------------------------------
 * Utils
 * ---------------------------------------------------------------------------------------------------*/

function focusFirst(candidates: HTMLElement[], { select = false } = {}) {
  const previouslyFocusedElement = document.activeElement;
  for (const candidate of candidates) {
    focus(candidate, { select });
    if (document.activeElement !== previouslyFocusedElement) return;
  }
}

function getTabbableEdges(container: HTMLElement) {
  const candidates = getTabbableCandidates(container);
  const first = findVisible(candidates, container);
  const last = findVisible(candidates.reverse(), container);
  return [first, last];
}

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

/**
 * 화면에 보이는 첫 번째 요소 찾기
 */
function findVisible(elements: HTMLElement[], container: HTMLElement) {
  const canUseCheckVisibility =
    typeof container.checkVisibility === 'function' && container.checkVisibility({ checkVisibilityCSS: true });

  for (const element of elements) {
    const hidden = canUseCheckVisibility
      ? !element.checkVisibility({ checkVisibilityCSS: true })
      : isHidden(element, { upTo: container });

    if (!hidden) {
      return element;
    }
  }
}

function isHidden(node: HTMLElement, { upTo }: { upTo?: HTMLElement }) {
  if (getComputedStyle(node).visibility === 'hidden') return true;
  while (node) {
    if (upTo !== undefined && node === upTo) return false;
    if (getComputedStyle(node).display === 'none') return true;
    node = node.parentElement as HTMLElement;
  }
  return false;
}

function isSelectableInput(element: any): element is FocusableTarget & { select: () => void } {
  return element instanceof HTMLInputElement && 'select' in element;
}

function focus(element?: FocusableTarget | null, { select = true } = {}) {
  if (element && element.focus) {
    const previouslyFocusedElement = document.activeElement;
    element.focus({ preventScroll: true });
    if (element !== previouslyFocusedElement && isSelectableInput(element) && select) {
      element.select();
    }
  }
}

/* -----------------------------------------------------------------------------------------------------
 * FocusScope Stack
 * ---------------------------------------------------------------------------------------------------*/

type FocusScopeAPI = { paused: boolean; pause(): void; resume(): void };
const focusScopesStack = createFocusScopesStack();

function createFocusScopesStack() {
  let stack: FocusScopeAPI[] = [];

  return {
    add(focusScope: FocusScopeAPI) {
      const activeFocusScope = stack[0];
      if (focusScope !== activeFocusScope) {
        activeFocusScope?.pause();
      }
      stack = arrayRemove(stack, focusScope);
      stack.unshift(focusScope);
    },
    remove(focusScope: FocusScopeAPI) {
      stack = arrayRemove(stack, focusScope);
      stack[0]?.resume();
    },
  };
}

function arrayRemove<T>(array: T[], item: T) {
  const updatedArray = [...array];
  const index = updatedArray.indexOf(item);
  if (index !== -1) {
    updatedArray.splice(index, 1);
  }
  return updatedArray;
}

function removeLinks(items: HTMLElement[]) {
  return items.filter((item) => item.tagName !== 'A');
}

export {
  FocusScope,
  FocusScopeBranchProvider,
  useFocusScopeBranchRegistry,
  useFocusScopeBranch,
  //
  FocusScope as Root,
};
export type { FocusScopeProps, FocusScopeBranchProviderProps, FocusScopeBranchRegistry };

/**
 * tabIndex
 * -1 - tab키로는 이 엘리먼트에 포커스가 가지 않지만 방향키나 JS제어로만 포커스를 주고 싶을때
 * 0 - tab키를 눌렀을 때 포커스가 이동하는 순서에 공식적으로 포함
 * 1 이상 - 포커스 우선순위 1등
 */
