import { Children, cloneElement, type ReactElement, type Ref } from 'react';

import { useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';

interface PresenceProps {
  children: ReactElement | ((props: { present: boolean }) => ReactElement);
  present: boolean;
}

function Presence({ children, present }: PresenceProps) {
  const presence = usePresence(present);

  // func & jsx
  const child = (
    typeof children === 'function' ? children({ present: presence.isPresent }) : Children.only(children)
  ) as ReactElement<{ ref?: Ref<HTMLElement> }>;

  const ref = useStableComposedRefs(presence.ref, getElementRef(child));
  const forceMount = typeof children === 'function';
  return forceMount || presence.isPresent ? cloneElement(child, { ref }) : null;
}

export type UsePresenceReturn = {
  ref: () => void;
};

type State = 'mounted' | 'unmountSuspended' | 'unmounted';
type MachineEvent = 'MOUNT' | 'UNMOUNT' | 'ANIMATION_OUT' | 'ANIMATION_END';

/**
 * 핵심 아이디어
 * key: 현재 상태, value: 전이 가능 상태
 */
const machine: Record<State, Partial<Record<MachineEvent, State>>> = {
  mounted: { UNMOUNT: 'unmounted', ANIMATION_OUT: 'unmountSuspended' },
  unmountSuspended: { MOUNT: 'mounted', ANIMATION_END: 'unmounted' },
  unmounted: { MOUNT: 'mounted' },
};

/**
 * open & animationed를 하나로 관리 X
 *  => 빠르게 open을 트리거하면, 이벤트가 끝나기전에 계속 겹쳐서 깜빡거린다.
 * 그래서 state, animationed effect 나눠야 한다.
 */
function usePresence(present: boolean) {
  const [node, setNode] = useState<HTMLElement>();
  // 이번 값과 이전 값을 비교하기 위한 스냅샷 -> 무분별한 effect 호출 방지
  const stylesRef = useRef<CSSStyleDeclaration | null>(null);
  const prevPresentRef = useRef(present);
  const prevAnimationNameRef = useRef<string>('none');

  const initialState = present ? 'mounted' : 'unmounted';
  const [state, send] = useReducer((s: State, e: MachineEvent) => {
    const nextState = machine[s][e] ?? s;
    return nextState;
  }, initialState);

  /**
   * [Effect 1] open 변경 -> 어떤 State로 전이할지 결정
   * useLayoutEffect를 쓰는 이유:
   *  paint 전에 실행되어야 현재 animation 상태(currentAnimationName)를 읽고.
   *  state 전이 결정
   *  useEffect면 paint 후 실행이라 animation 감지가 한 프레임 늦을 수 있음
   */
  useLayoutEffect(() => {
    const styles = stylesRef.current;
    const wasPresent = prevPresentRef.current;
    const hasPresentChanged = wasPresent !== present;

    if (hasPresentChanged) {
      const prevAnimationName = prevAnimationNameRef.current;
      const currentAnimationName = getAnimationName(styles);

      if (present) {
        send('MOUNT');
      } else if (currentAnimationName === 'none' || styles?.display === 'none') {
        // 애니메이션이 지금 없는 상태이거나 화면에 안 보이는 상태
        send('UNMOUNT');
      } else {
        const isAnimating = prevAnimationName !== currentAnimationName;
        // 1. animation이 진행중인 경우 (이벤트 아직 있음)
        if (wasPresent && isAnimating) {
          send('ANIMATION_OUT');
        } else {
          // 2. present === false
          send('UNMOUNT');
        }
      }
      prevPresentRef.current = present;
    }
  }, [present, send]);

  /**
   * [Effect 2] animationend 리스너 -> ANIMATION_END 이벤트만 전송
   * animationend 발생 시 send('ANIMATED_END')
   * send('ANIMATION_END')가 유효한지 판단은 machine이 함
   *  - state가 umountSuspended면 -> unmounted (DOM 제거)
   *  - state가 mounted면 -> undefined -> 무시 (경쟁 조건 차단)
   * useLayoutEffect를 쓰는 이유:
   *  paint 전에 다음 비교용 스냅샷 저장
   *  그래야 다음 사용할때 이전값과 들어오는 값 타이밍 비교 가능
   */
  useLayoutEffect(() => {
    if (node) {
      let timeoutId: number;
      const ownerWindow = node.ownerDocument.defaultView ?? window;

      const handleAnimationEnd = (event: AnimationEvent) => {
        const currentAnimationName = getAnimationName(stylesRef.current);

        const isCurrentAnimation = currentAnimationName.includes(CSS.escape(event.animationName));
        if (event.target === node && isCurrentAnimation) {
          send('ANIMATION_END');
          // react 18 동시성(Concurrency) 기능 때문에,
          // (컴포넌트를 DOM에서 지우라는) 이 상태 업데이트는 애니메이션이 끝난 뒤 한 프레임이 자나고 나서야 적용된다.
          // 이로 인해 화면에 컨텐츠가 반짝하며 보이는 현상이 만들어진다.
          // animiation-fill-mode를 'forwards'로 설정함으로써, 노드가 애니메이션의 마지막 키프레임 스타일(opacity: 0)을 강제로 유지하도록 만든다
          // 이를 통해 화면이 반짝이는 현상을 제거

          // 이전에는 ReactDOM.flushSync를 사용해 업데이트를 (강제로 즉시) 밀어 넣었다.
          // 하지만 이렇게 하니 종료(exit) 애니메이션이 일어날 때, 리액트희 합성 animationEnd 이벤트가 발고(dispatch) 되기도 전에 노드가 DOM에서 먼저 제거되는 결과를 초래
          // 즉, 사용자가 등록한 이벤트 핸들러 함수들이 호출되지 않는 문제가 발생했다.
          if (!prevPresentRef.current) {
            const currentFillMode = node.style.animationFillMode;
            node.style.animationFillMode = 'forwards';
            // 노드가 DOM에서 언마운트(제거)될 수 있도록 충분한 시간을 준 뒤에 스타일을 다시 원래대로 되돌린다.
            // (컴포넌트가 완전히 언마운트 되지않고 화면에 남아있기로 선택하는 케이스들을 대비하기 위함)
            // setTimeout 보다 조금이라도 더 빨리 이 스타일을 되돌리려고 하면 (에를 들어 requestAnimationFrame 같은 것을 쓰면) 여전히 화면이 반짝이는 현상(Flash)이 발생
            timeoutId = ownerWindow.setTimeout(() => {
              if (node.style.animationFillMode === 'forwards') {
                node.style.animationFillMode = currentFillMode;
              }
            });
          }
        }
      };

      const handleAnimationStart = (event: AnimationEvent) => {
        if (event.target === node) {
          // 지금 이전 값을 최신값으로 최신화
          prevAnimationNameRef.current = getAnimationName(stylesRef.current);
        }
      };

      node.addEventListener('animationstart', handleAnimationStart);
      node.addEventListener('animationcancel', handleAnimationEnd);
      node.addEventListener('animationend', handleAnimationEnd);

      return () => {
        ownerWindow.clearTimeout(timeoutId);
        node.removeEventListener('animationstart', handleAnimationStart);
        node.removeEventListener('animationcancel', handleAnimationEnd);
        node.removeEventListener('animationend', handleAnimationEnd);
      };
    } else {
      send('ANIMATION_END');
    }
  }, [node, send]);

  // state가 변하면 animationName 최신화
  useEffect(() => {
    const currentAnimationName = getAnimationName(stylesRef.current);
    prevAnimationNameRef.current = state === 'mounted' ? currentAnimationName : 'none';
  }, [state]);

  return {
    isPresent: ['mounted', 'unmountSuspended'].includes(state),
    ref: useCallback((node: HTMLElement) => {
      stylesRef.current = node ? getComputedStyle(node) : null;
      setNode(node);
    }, []),
  };
}

function getAnimationName(styles: CSSStyleDeclaration | null) {
  return styles?.animationName || 'none';
}

// react 19 버전만 호환
function getElementRef<T>(element: ReactElement): Ref<T> | undefined {
  return (element.props as { ref?: Ref<T> }).ref;
}

function setRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') {
    return ref(value);
  } else if (ref !== null && ref !== undefined) {
    ref.current = value;
  }
}

/**
 * 왜 useComposedRefs를 쓰지 않고 useStableComposedRefs를 사용하는가?
 *
 * 리액트 19부터는 컴포넌트가 리렌더링될 때 ref 콜백 함수의 참조가 바뀌면,
 * 리액트가 이전 ref를 해제 (null 호출)하고 새 ref를 다시 붙이는 작업을 커밋 단계마다 매번 수행
 * 1. present 상태가 변하면서 부모와 Presence가 리렌더링
 * 2. 일반 useComposedRefs를 쓰면 매번 새로운 ref 함수가 생성
 * 3. React 19는 참조가 바뀐 것을 보고 styleRef.currentt와 node를 null로 만들었다가 다시 채우는 과정을 거친다
 * 4. 이 과정에서 setNode(null)과 setNode(node)가 비동기/동시성 상태 업데이트와 뒤섞이면서,
 *  useLayoutEffect가 실행되는 그 찰나의 순간에 styleRef.current가 순간적으로 맛이 가거나 브라우저가 스타일을 매칭할 기회를 놓치게 만든다
 */

// 컴포넌트가 아무리 리렌더링되어도 절대로 함수 주소가 바뀌지 않는 Wrapper ref
function useStableComposedRefs<T>(...refs: (Ref<T> | undefined)[]) {
  const refsRef = useRef(refs);
  refsRef.current = refs; // 1. 렌더링마다 들어오는 새로운 ref 배열을 계속 최신화

  return useCallback((node: T | null) => {
    const currentRefs = refsRef.current;
    let hasCleanup = false;

    const cleanups = currentRefs.map((ref) => {
      const cleanup = setRef(ref, node);
      if (!hasCleanup && typeof cleanup === 'function') {
        hasCleanup = true;
      }
      return cleanup;
    });

    if (hasCleanup) {
      return () => {
        for (let i = 0; i < cleanups.length; i++) {
          const cleanup = cleanups[i];
          if (typeof cleanup === 'function') {
            cleanup();
          } else {
            setRef(currentRefs[i], null);
          }
        }
      };
    }
  }, []);
}

export {
  Presence,
  //
  Presence as Root,
};
export type { PresenceProps };
