import React, { useEffect, useState } from 'react';

let _isHydrated = false;

function useIsHydratedLegacy() {
  const [isHydrated, setIsHydrated] = useState(_isHydrated);
  useEffect(() => {
    if (!_isHydrated) {
      _isHydrated = true;
      setIsHydrated(true);
    }
  }, []);
  return isHydrated;
}

// 18 버전까지
/**
 * 왜 trim을 썼나?
 * 빌드 도구(Webpack, Vite, Rollup 등)의 눈을 속이기 위해서
 * 1. 트리 쉐이킹(Tree Shaking) 방지
 * - 일부 빌드 도구는 코드를 압축할 때,
 * 구버전 React를 쓰는 환경에서는 React.useSyncExternalStore가 없다고 생각해서 안 쓰는 코드로 분류해서 삭제하거나 에러를 낼 수 있다.
 */
const useReactSyncExternalStore = (React as any)[' useSyncExternalStore '.trim().toString()];

function subscribe() {
  return () => {};
}

// 18+ 버전
function useIsHydratedModern() {
  return useReactSyncExternalStore!(
    subscribe,
    () => true,
    () => false,
  );
}

// 17 버전 이하 호환성 처리
export const useIsHydrated =
  typeof useReactSyncExternalStore === 'function' ? useIsHydratedModern : useIsHydratedLegacy;
