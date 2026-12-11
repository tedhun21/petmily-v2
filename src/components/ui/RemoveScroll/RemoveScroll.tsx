import { useComposedRefs } from '@/hooks/useComposedRefs';
import { useRef, useState, type ComponentPropsWithRef, type RefObject } from 'react';
import { Primitive } from '@/components/Primitive';
import SideCar from './SideCar';
import type { RemoveScrollEffectCallbacks, SideCarProps } from './utils/types';

type PrimitiveDivProps = ComponentPropsWithRef<typeof Primitive.div>;
interface RemoveScrollProps extends PrimitiveDivProps, Omit<SideCarProps, 'lockRef' | 'setCallbacks'> {
  enabled?: boolean;
}

// window 전체에 스크롤을 막으면 모달 내부까지 스크롤을 막는다.
// 그래서 이벤트 버블링을 이용한 자식 검사로
// 1. event.preventDefault() -> 브라우저의 스크롤 엔진을 꺼! (화면 고정)
// 2. 이 스크롤 이벤트가 상위 부모나 window까지 흘러가서 다른 엉뚱한 스크롤 이벤트나 버그를 유발하지 않게 길을 끊자!
export default function RemoveScroll(props: RemoveScrollProps) {
  const {
    ref: externalRef,
    enabled = true,
    removeScrollBar = true,
    shards,
    noRelative,
    noIsolation,
    inert = false,
    allowPinchZoom,
    gapMode,
    ...removeScrollProps
  } = props;

  const ref = useRef<HTMLElement | null>(null);
  const [callbacks, setCallbacks] = useState<RemoveScrollEffectCallbacks>({
    onScrollCapture: () => {},
    onWheelCapture: () => {},
    onTouchMoveCapture: () => {},
  });

  const composedRef = useComposedRefs(externalRef, ref);

  const containerProps = {
    ...removeScrollProps,
    ...callbacks,
  };

  return (
    <>
      {enabled && (
        <SideCar
          removeScrollBar={removeScrollBar}
          shards={shards}
          noRelative={noRelative}
          noIsolation={noIsolation}
          inert={inert}
          setCallbacks={setCallbacks}
          allowPinchZoom={!!allowPinchZoom}
          lockRef={ref as RefObject<HTMLElement>}
          gapMode={gapMode}
        />
      )}
      <Primitive.div {...containerProps} ref={composedRef} />
    </>
  );
}
// Capturing: 이벤트가 위에서 아래로 내려감 => window -> document -> ... -> child
// Target: 실제로 클릭한 요소에 도착
// Bubbling: 다시 아래에서 위로 올라감. => child -> parent -> ... -> window
// addEventListener는 버블링 단계에서 실행된다. 그래서 child에서 window 까지 올라감
// capturing 옵션을 등록하면, 이벤트가 내려오는 도중에 parent에서 먼저 잡는다.
