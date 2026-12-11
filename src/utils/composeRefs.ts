import type { Ref } from 'react';

/**
 * 기본 ref 설정과 함수 ref 설정을 모두 처리한다.
 */
function setRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') {
    ref(value);
    return;
  }

  if (ref && typeof ref === 'object') {
    (ref as { current: T | null }).current = value;
  }
}

/**
 * 여러 ref를 하나의 callback ref로 합친다.
 */
export function composeRefs<T>(...refs: (Ref<T> | undefined)[]) {
  return (node: T | null) => {
    for (const ref of refs) {
      setRef(ref, node);
    }
  };
}
