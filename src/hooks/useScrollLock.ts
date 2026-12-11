import { useEffect } from 'react';

interface UseScrollLockProps {
  trigger: boolean; // 스크롤 락을 작동시킬 트리거 조건 (e.g. open, active 등)
  modal?: boolean; // true일때만 스크롤 락 작동
}

export default function useScrollLock({ trigger, modal }: UseScrollLockProps) {
  useEffect(() => {
    // trigger와 modal이 모두 true일 때만 스크롤 락을 작동시킴
    if (!trigger || !modal) return;

    // 원래 body 스타일 기억하기 (나중에 되돌리기 위해서)
    const originalOverflow = document.body.style.overflow;
    const originalPaddingRight = document.body.style.paddingRight;

    // 브라우저의 실제 스크롤바 두께 계산 (스크롤바 사라질 때 화면 툭 밀리는 현상 방지)
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    // body 스크롤 잠금
    document.body.style.overflow = 'hidden';

    // 스크롤 바 두께에 따른 우측 패딩 보장
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    // clean up: 원상 복구
    return () => {
      document.body.style.overflow = originalOverflow;
      document.body.style.paddingRight = originalPaddingRight;
    };
  }, [trigger, modal]);
}
