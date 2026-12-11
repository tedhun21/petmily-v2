import { useLayoutEffect, useState } from 'react';

export default function useSize(element: HTMLElement | null) {
  const [size, setSize] = useState<{ width: number; height: number } | undefined>(undefined);

  // 1. 초기 크기를 바로 설정하고
  // 2. 이후, 크기 변경을 감지하기 위해 resizeObserver 사용
  useLayoutEffect(() => {
    if (element) {
      setSize({ width: element.offsetWidth, height: element.offsetHeight });

      const resizeObserver = new ResizeObserver((entries) => {
        if (!Array.isArray(entries)) {
          return;
        }

        const entry = entries[0];
        let width: number;
        let height: number;

        if ('borderBoxSize' in entry) {
          const borderSizeEntry = entry['borderBoxSize'];
          const borderSize = Array.isArray(borderSizeEntry) ? borderSizeEntry[0] : borderSizeEntry;
          width = borderSize['inlineSize'];
          height = borderSize['blockSize'];
        } else {
          width = element.offsetWidth;
          height = element.offsetHeight;
        }

        setSize({ width, height });
      });

      resizeObserver.observe(element, { box: 'border-box' });

      return resizeObserver.unobserve(element);
    } else {
      setSize(undefined);
    }
  }, [element]);

  return size;
}
