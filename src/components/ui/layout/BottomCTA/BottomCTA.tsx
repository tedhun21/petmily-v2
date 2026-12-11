import { css } from '@emotion/react';
import { useEffect, useRef } from 'react';

interface BottomCTAProps {
  children: React.ReactNode;
  padding?: string;
}

function BottomCTA({ children, padding = '16px', ...props }: BottomCTAProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current) {
      const height = ref.current.offsetHeight;
      document.documentElement.style.setProperty('--bottom-cta-height', `${height}px`);
    }

    return () => {
      document.documentElement.style.removeProperty('--bottom-cta-height');
    };
  }, []);

  return (
    <div
      ref={ref}
      css={(theme) => css`
        position: fixed;
        bottom: 0;
        max-width: 600px;
        width: 100%;
        padding: ${padding};
        z-index: ${theme.zIndex.bottomCTA};
      `}
      {...props}
    >
      {children}
    </div>
  );
}

export default BottomCTA;
