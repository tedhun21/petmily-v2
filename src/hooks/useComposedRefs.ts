import { useCallback, type Ref, type RefCallback } from 'react';

/**
 * 기본 ref 설정과 함수 ref 설정을 모두 처리한다.
 */
function setRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') {
    return ref(value);
  } else if (ref !== null && ref !== undefined) {
    ref.current = value;
  }
}

/**
 * 여러 ref를 하나의 callback ref로 합친다.
 * callback refs & RefObjects
 */
function composeRefs<T>(...refs: (Ref<T> | undefined)[]): RefCallback<T> {
  return (node) => {
    let hasCleanup = false;
    const cleanups = refs.map((ref) => {
      const cleanup = setRef(ref, node);
      if (!hasCleanup && typeof cleanup == 'function') {
        hasCleanup = true;
      }
      return cleanup;
    });

    if (hasCleanup) {
      return () => {
        for (let i = 0; i < cleanups.length; i++) {
          const cleanup = cleanups[i];
          if (typeof cleanup == 'function') {
            cleanup();
          } else {
            setRef(refs[i], null);
          }
        }
      };
    }
  };
}

/**
 * useCallback 사용이유:
 * 동작은 되지만, 매 렌더마다 새로운 함수가 만들어진다.
 * 성능 때문만이 아니라, 불필요한 ref detach/attach를 방지
 */
function useComposedRefs<T>(...refs: (Ref<T> | undefined)[]) {
  // "혹시 composeRefs 내부에서 다른 의존성을 클로저로 잡고 있을 수도 있는데 왜 refs만 deps라고 단정하냐?"
  return useCallback(composeRefs(...refs), refs);
}

export { composeRefs, useComposedRefs };
