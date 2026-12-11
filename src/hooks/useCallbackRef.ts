/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useMemo, useRef } from 'react';

// 효과:
// 바깥에서는 함수 참조를 안정적으로 유지하고
// 안에서는 항상 최신 props/state를 가진 함수를 호출하려는 것
// 언제 필요한가:
//  호출이 많이 되는 이벤트 리스너

function useCallbackRef<T extends (...args: any[]) => any>(callback: T | undefined) {
  const callbackRef = useRef(callback);

  // 의존성 안 넣은 이유:
  // 매 렌더마다 값을 최신화
  useEffect(() => {
    callbackRef.current = callback;
  });

  // 고차함수
  // 리턴되는 함수 자체는 고정된 wrapper함수
  // 그 함수 내부의 값은 최신값
  // 이유: 함수 참조가 바뀌게 하지 않으려고 - 불필요한 리렌더를 줄이기 위해
  return useMemo(() => ((...args) => callbackRef.current?.(...args)) as T, []);
}

export { useCallbackRef };
