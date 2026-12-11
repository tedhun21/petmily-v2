import { useEffect, type RefObject } from 'react';

type UseOutsideClickOptions = {
  refs: Array<RefObject<HTMLElement | null>>;
  onOutside: () => void;
};

export function useOutsideClick({ refs, onOutside }: UseOutsideClickOptions) {
  useEffect(() => {
    const handler = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;

      const clickedInside = refs.some((ref) => {
        const el = ref.current;
        return el ? el.contains(target) : false;
      });

      if (!clickedInside) onOutside();
    };

    document.addEventListener('pointerdown', handler);
    return () => {
      document.removeEventListener('pointerdown', handler);
    };
  }, [refs, onOutside]);
}
