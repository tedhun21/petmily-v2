import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type ComponentRef,
  type RefObject,
} from 'react';
import { useCallbackRef } from '@/hooks/useCallbackRef';
import { useComposedRefs } from '@/hooks/useComposedRefs';
import { flushSync } from 'react-dom';
import composeEventHandlers from '@/utils/copmoseEventHandlers';
import { Primitive } from '@/components/Primitive';

/* -------------------------------------------------------------------------------------------------
 * DismissableLayer
 * 바깥을 클랙했을 때, 또는 ESC 키를 눌렀을 때 자연스럽게 닫히도록 관리
 * -----------------------------------------------------------------------------------------------*/

const CONTEXT_UPDATE = 'dismissableLayer.update';
const POINTER_DOWN_OUTSIDE = 'dismissableLayer.pointerDownOutside';
const FOCUS_OUTSIDE = 'dismissableLayer.focusOutside';

type PointerDownOutsideEvent = CustomEvent<{ originalEvent: PointerEvent }>;
type FocusOutsideEvent = CustomEvent<{ originalEvent: FocusEvent }>;

let originalBodyPointerEvents: string;

const DismissableLayerContext = createContext({
  layers: new Set<DismissableLayerElement>(),
  layersWithOutsidePointerEventsDisabled: new Set<DismissableLayerElement>(),
  branches: new Set<DismissableLayerBranchElement>(),
  dismissableSurfaces: new Set<DismissableLayerBranchElement>(),
});

type DismissableLayerElement = ComponentRef<typeof Primitive.div>;
type PrimitiveDivProps = ComponentPropsWithRef<typeof Primitive.div>;
interface DismissableLayerProps extends PrimitiveDivProps {
  /**
   * 트리거 버튼을 제외한 다른 버튼(남의 버튼)을 누르면 드롭다운이 안 닫히게 하려고(이벤트를 먹통으로 만들려고)
   */
  disableOutsidePointerEvents?: boolean;
  /**
   * 바깥 pointerdown 처리를 click 이후로 미뤄서, 다른 코드가 이벤트 전파를 막고 dismiss를 취소할 수 있게 하는 것.
   */
  deferPointerDownOutside?: boolean;
  /**
   * escape 키 눌렀을때 이벤트 막기
   */
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  /**
   * 마우스나 터치로 바깥 영역을 클릭했을 때 발생
   */
  onPointerDownOutside?: (event: PointerDownOutsideEvent) => void;
  /**
   * 포커스(선택 박스)가 바깥 영역으로 넘어갔을 때 발생
   */
  onFocusOutside?: (event: FocusOutsideEvent) => void;
  /**
   * 두 가지 이벤트(pointerdown, focus) 중 무엇이든 발생하면 호출
   */
  onInteractOutside?: (event: PointerDownOutsideEvent | FocusOutsideEvent) => void;

  /**
   * 닫기 이벤트가 발생했을 때 실행할 외부 콜백
   */
  onDismiss?: () => void;
}

/**
 * 캡처링(Capturing)과 버블링(Bubbling) 타이밍에 대한 정교한 조작
 * 캡처링은 document에서 시작해서 target까지 가는 하강 이벤트 체이닝
 * 버블링은 target에서 다시 document로 돌아가는 상승 이벤트 체이닝
 */

/** [이벤트 발생 로직]
 * 1. pointerdown 이벤트가 타겟에서 일어난다.
 * 2. Capturing Phase: document에서 target까지 하강 이벤트 체이닝 시작
 * 3. target에 도착하여 이벤트를 실행
 * 4. Bubbling Phase: 다시 target에서 부터 document까지 상승 이벤트 체이닝 시작
 * 5. open = true가 되면서 dimissableLayer가 포함된 Content가 DOM에 추가된다.
 * 6. 이때, dismissableLayer가 document에 이벤트를 등록하려고 하는데, 버블링이 document에도 도착하기전에 docuemnt에 dismissableLayer가 이벤트를 등록하게 되면
 * 7. 바로 pointerdown이라는 이벤트가 실행되어 꼬인다. 그래서 버블링이 끝나고 나서 dismissableLayer가 document에 이벤트를 등록할 수 있도록 setTimeout으로 이벤트 등록을 지연
 */

function DismissableLayer(props: DismissableLayerProps) {
  const {
    ref: forwardedRef,
    disableOutsidePointerEvents = false,
    deferPointerDownOutside = false,
    onEscapeKeyDown,
    onPointerDownOutside,
    onFocusOutside,
    onInteractOutside,
    onDismiss,
    ...layerProps
  } = props;
  const context = useContext(DismissableLayerContext);
  const [node, setNode] = useState<DismissableLayerElement | null>(null);
  const ownerDocument = node?.ownerDocument ?? globalThis?.document; // iframe(외부에서 dom추가)같은 건 document가 다르다
  const [, force] = useState({});
  const composedRefs = useComposedRefs<HTMLDivElement>(forwardedRef, setNode);
  const layers = Array.from(context.layers);
  const [highestLayerWithOutsidePointerEventsDisabled] = [...context.layersWithOutsidePointerEventsDisabled].slice(-1);
  const highestLayerWithOutsidePointerEventsDiabledIndex = layers.indexOf(
    highestLayerWithOutsidePointerEventsDisabled!,
  );
  const index = node ? layers.indexOf(node) : -1;
  const isBodyPointerEventsDisabled = context.layersWithOutsidePointerEventsDisabled.size > 0;
  const isPointerEventsEnabled = index >= highestLayerWithOutsidePointerEventsDiabledIndex;
  const isDeferredPointerDownOutsideRef = useRef(false);

  const pointerDownOutside = usePointerDownOutside(
    (event) => {
      onPointerDownOutside?.(event);
      onInteractOutside?.(event);
      if (!event.defaultPrevented) onDismiss?.();
    },
    {
      ownerDocument,
      deferPointerDownOutside,
      isDeferredPointerDownOutsideRef,
      dismissableSurfaces: context.dismissableSurfaces,
      shouldHandlePointerDownOutside: useCallback(
        (target: EventTarget | null) => {
          if (!(target instanceof Node)) return false;
          const isPointerDownOnBranch = [...context.branches].some((branch) => branch.contains(target));
          return isPointerEventsEnabled && !isPointerDownOnBranch;
        },
        [context.branches, isPointerEventsEnabled],
      ),
    },
  );

  const focusOutside = useFocusOutside((event) => {
    onFocusOutside?.(event);
    onInteractOutside?.(event);
    if (!event.defaultPrevented) onDismiss?.();
  }, ownerDocument);

  const isHighestLayer = node ? index === layers.length - 1 : false;

  const handleKeyDown = useCallbackRef((event: KeyboardEvent) => {
    if (event.key !== 'Escape') return;
    onEscapeKeyDown?.(event);
    if (!event.defaultPrevented && onDismiss) {
      event.preventDefault();
      onDismiss();
    }
  });

  useEffect(() => {
    if (!isHighestLayer) return;

    ownerDocument.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => ownerDocument.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, [ownerDocument, isHighestLayer, handleKeyDown]);

  useEffect(() => {
    if (!node) return;
    if (disableOutsidePointerEvents) {
      if (context.layersWithOutsidePointerEventsDisabled.size === 0) {
        originalBodyPointerEvents = ownerDocument.body.style.pointerEvents;
        ownerDocument.body.style.pointerEvents = 'none';
      }
      context.layersWithOutsidePointerEventsDisabled.add(node);
    }

    context.layers.add(node);
    dispatchUpdate();
    return () => {
      if (disableOutsidePointerEvents) {
        context.layersWithOutsidePointerEventsDisabled.delete(node);
        if (context.layersWithOutsidePointerEventsDisabled.size === 0) {
          ownerDocument.body.style.pointerEvents = originalBodyPointerEvents;
        }
      }
    };
  }, [node, ownerDocument, disableOutsidePointerEvents, context]);

  useEffect(() => {
    return () => {
      if (!node) return;
      context.layers.delete(node);
      context.layersWithOutsidePointerEventsDisabled.delete(node);
      dispatchUpdate();
    };
  }, [node, context]);

  useEffect(() => {
    const handleUpdate = () => force({});
    document.addEventListener(CONTEXT_UPDATE, handleUpdate);
    return () => document.removeEventListener(CONTEXT_UPDATE, handleUpdate);
  }, []);

  return (
    <Primitive.div
      {...layerProps}
      ref={composedRefs}
      style={{
        pointerEvents: isBodyPointerEventsDisabled ? (isPointerEventsEnabled ? 'auto' : 'none') : undefined,
        ...props.style,
      }}
      onFocusCapture={composeEventHandlers(props.onFocusCapture, focusOutside.onFocusCapture)}
      onBlurCapture={composeEventHandlers(props.onBlurCapture, focusOutside.onBlurCapture)}
      onPointerDownCapture={composeEventHandlers(props.onPointerDownCapture, pointerDownOutside.onPointerDownCapture)}
    />
  );
}

/* -------------------------------------------------------------------------------------------------
 * DismissableLayerBranch
 * DismissableLayer 외부에 존재하지만, '바깥 영역'으로 간주되지 않아야 하는 예외 엘리먼트를 지정하는 컴포넌트 (e.g. portal)
 * -----------------------------------------------------------------------------------------------*/

type DismissableLayerBranchElement = ComponentRef<typeof Primitive.div>;
interface DismissableLayerBranchProps extends PrimitiveDivProps {}

function DismissableLayerBranch(props: DismissableLayerBranchProps) {
  const { ref: forwardedRef, ...branchProps } = props;
  const context = useContext(DismissableLayerContext);
  const ref = useRef<DismissableLayerBranchElement>(null);
  const composedRefs = useComposedRefs(forwardedRef, ref);

  useEffect(() => {
    const node = ref.current;
    if (node) {
      context.branches.add(node);
      return () => {
        context.branches.delete(node);
      };
    }
  }, [context.branches]);
  return <Primitive.div {...branchProps} ref={composedRefs} />;
}

/**
 * 특정 DOM 엘리먼트를 DismissableLayer 감지 시스템에 등록
 */
function useDismissableLayerSurface() {
  const context = useContext(DismissableLayerContext);
  const [node, setNode] = useState<DismissableLayerBranchElement | null>(null);

  useEffect(() => {
    if (!node) return;
    context.dismissableSurfaces.add(node);
    return () => {
      context.dismissableSurfaces.delete(node);
    };
  }, [node, context.dismissableSurfaces]);

  return setNode;
}

/* -------------------------------------------------------------------------------------------------*/

/**
 * React 하위 트리 바깥에서 발생하는 'pointerdown'을 감지
 * pointerdown에서 상호작용의 시작을 감지한 당므, click 이벤트가 발생할 때까지 기다린다.
 * 이렇게 해서 외부 코드가 이후에 발생하는 마우스 이벤트에 개입할 수 있도록 한다.
 * 그리고 바깥 이벤트를 감지할 재상 노드에 전달할 props를 반환한다.
 */
function usePointerDownOutside(
  onPointerDownOutside: (event: PointerDownOutsideEvent) => void | undefined,
  args: {
    ownerDocument: Document | undefined;
    deferPointerDownOutside: boolean;
    isDeferredPointerDownOutsideRef: RefObject<boolean>;
    dismissableSurfaces: Set<DismissableLayerBranchElement>;
    shouldHandlePointerDownOutside?: (target: EventTarget | null) => boolean;
  },
) {
  const {
    ownerDocument = globalThis?.document,
    deferPointerDownOutside = false,
    isDeferredPointerDownOutsideRef,
    dismissableSurfaces,
    shouldHandlePointerDownOutside = () => true,
  } = args;
  const handlePointerDownOutside = useCallbackRef(onPointerDownOutside);
  // 이 이벤트가 내부에서 시작됐다는 표시를 먼저 남기는 것
  // 문제:
  //    - handlePointerDown은 원래 document 쪽에서 돌아야 하는데,
  //    - 내부 요소가 stopPropagation() 하면 document까지 이벤트가 못 올라가서, click/dismiss 판단이 꼬일 수 있다.
  // 해결방안:
  //    - 그래서 isPointerInsideReactTreeRef 같은 플래그를 둠
  //    - 내부 요소에서 onPointerDownCapture가 먼저 잡히면 true
  //    - document 쪽 handlePointerDown에서 그 플래그를 보고 처리한 뒤 false로 리셋
  //    - 다음 pointerdown 때 다시 true -> false
  const isPointerInsideReactTreeRef = useRef(false);
  const isPointerDownOutsideRef = useRef(false);
  const interceptedOutsideInteractionEventsRef = useRef<Map<string, boolean>>(new Map());
  // 이번 터치/클릭 흐름을 dismiss 대상으로 볼지
  // 이번 click을 무시해야하는지
  // 이미 pointerdown outside가 발생했는지
  const handleClickRef = useRef(() => {});

  useEffect(() => {
    function resetOutsideInteraction() {
      isPointerDownOutsideRef.current = false;
      isDeferredPointerDownOutsideRef.current = false;
      interceptedOutsideInteractionEventsRef.current.clear();
    }

    function isOutsideInteractionIntercepted() {
      return Array.from(interceptedOutsideInteractionEventsRef.current.values()).some(Boolean);
    }

    function handleInteractionCapture(event: Event) {
      if (!isPointerDownOutsideRef.current) return;

      const target = event.target;
      const isDismissableSurface =
        target instanceof Node && [...dismissableSurfaces].some((surface) => surface.contains(target as Node));

      if (!isDismissableSurface) {
        interceptedOutsideInteractionEventsRef.current.set(event.type, false);
      }

      if (event.type === 'click') {
        window.setTimeout(() => {
          if (isPointerDownOutsideRef.current) {
            handleClickRef.current();
          }
        }, 0);
      }
    }

    function handleInteractionBubble(event: Event) {
      if (isPointerDownOutsideRef.current) {
        interceptedOutsideInteractionEventsRef.current.set(event.type, false);
      }
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (event.target && !isPointerInsideReactTreeRef.current) {
        if (!shouldHandlePointerDownOutside(event.target)) {
          ownerDocument.removeEventListener('click', handleClickRef.current);
          resetOutsideInteraction();
          isPointerInsideReactTreeRef.current = false;
          return;
        }

        const eventDetail = { originalEvent: event };
        isPointerDownOutsideRef.current = true;
        isDeferredPointerDownOutsideRef.current = deferPointerDownOutside && event.button === 0;
        interceptedOutsideInteractionEventsRef.current.clear();

        function handleAndDispatchPointerDownOutsideEvent() {
          ownerDocument.removeEventListener('click', handleClickRef.current);
          const wasOutsideInteractionIntercepted = isOutsideInteractionIntercepted();
          resetOutsideInteraction();

          if (!wasOutsideInteractionIntercepted) {
            handleAndDispatchCustomEvent(POINTER_DOWN_OUTSIDE, handlePointerDownOutside, eventDetail, {
              discrete: true,
            });
          }
        }

        if (!deferPointerDownOutside || event.button !== 0) {
          handleAndDispatchPointerDownOutsideEvent();
        } else {
          ownerDocument.removeEventListener('click', handleClickRef.current);
          handleClickRef.current = handleAndDispatchPointerDownOutsideEvent;
          ownerDocument.addEventListener('click', handleClickRef.current, { once: true });
        }
      } else {
        ownerDocument.removeEventListener('click', handleClickRef.current);
        resetOutsideInteraction();
      }
      isPointerInsideReactTreeRef.current = false;
    };

    const outsideInteractionEvents = ['pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click'];

    for (const eventName of outsideInteractionEvents) {
      ownerDocument.addEventListener(eventName, handleInteractionCapture, true);
      ownerDocument.addEventListener(eventName, handleInteractionBubble);
    }

    /** [지연을 setTimeout이라는 걸로 이용한 이유]
     * 자바스크립트는 싱글 스레드 언어 - 한 번에 한 가지 일
     * 순서를 조율하기 위해 콜스택(현재 실행 중인 방), 태스크 큐(대기실) 관리
     * 콜스택 - 당장 실행해야하는 동기코드가 쌓이는 곳
     * 태스크 큐 - 비동기 함수 콜백 같은게 쌓여서 대기하는 곳
     * 이벤트 캡처링과 버블링은 자바스크립트 엔진 입장에서 '하나의 거대한 동기적(Synchronous) 작업'
     * 반면 setTimeout은 '비동기적(Asynchronous) 작업'
     * 자바스크립트 엔진은 현재 진행 중인 동기적 작업(버블링 전체 체인)이 완전히 끝날 때까지
     * 비동기 작업(setTimeout)을 절대로 실행하지 않고 무조건 뒤로 미룬다
     */
    const timerId = window.setTimeout(() => {
      ownerDocument.addEventListener('pointerdown', handlePointerDown);
    }, 0);
    return () => {
      window.clearTimeout(timerId);
      ownerDocument.removeEventListener('pointerdown', handlePointerDown);
      ownerDocument.removeEventListener('click', handleClickRef.current);
      for (const eventName of outsideInteractionEvents) {
        ownerDocument.removeEventListener(eventName, handleInteractionCapture, true);
        ownerDocument.removeEventListener(eventName, handleInteractionBubble);
      }
    };
  }, [
    ownerDocument,
    handlePointerDownOutside,
    deferPointerDownOutside,
    isDeferredPointerDownOutsideRef,
    dismissableSurfaces,
    shouldHandlePointerDownOutside,
  ]);

  return { onPointerDownCapture: () => (isPointerInsideReactTreeRef.current = true) };
}

function useFocusOutside(
  onFocusOutside?: (event: FocusOutsideEvent) => void,
  ownerDocument: Document = globalThis?.document,
) {
  const handleFocusOutside = useCallbackRef(onFocusOutside);
  const isFocusInsideReactTreeRef = useRef(false);

  useEffect(() => {
    const handleFocus = (event: FocusEvent) => {
      if (event.target && !isFocusInsideReactTreeRef.current) {
        const eventDetail = { originalEvent: event };
        handleAndDispatchCustomEvent(FOCUS_OUTSIDE, handleFocusOutside, eventDetail, { discrete: false });
      }
    };
    ownerDocument.addEventListener('focusin', handleFocus);
    return () => ownerDocument.removeEventListener('focusin', handleFocus);
  }, [ownerDocument, handleFocusOutside]);

  return {
    onFocusCapture: () => (isFocusInsideReactTreeRef.current = true),
    onBlurCapture: () => (isFocusInsideReactTreeRef.current = false),
  };
}

function dispatchUpdate() {
  const event = new CustomEvent(CONTEXT_UPDATE);
  document.dispatchEvent(event);
}

function handleAndDispatchCustomEvent<E extends CustomEvent, OriginalEvent extends Event>(
  name: string,
  handler: (event: E) => void | undefined,
  detail: { originalEvent: OriginalEvent },
  { discrete }: { discrete: boolean },
) {
  const target = detail.originalEvent.target as HTMLElement;
  const event = new CustomEvent(name, { bubbles: false, cancelable: true, detail });
  if (handler) target.addEventListener(name, handler as EventListener, { once: true });

  /**
   * discrete
   * React의 이벤트 우선순위
   * click, pointerdown, keydown
   *  - 이런 이벤트를 사용자가 의도적으로 한 행동이라서 Discrete Event라고 부르고, 최대한 즉시 처리한다.
   * 반면,
   * mousemove, scroll, pointermove 이런 건 엄청 많이 발생해서 묶어서 처리 가능
   */

  if (discrete) {
    dispatchDiscreteCustomEvent(target, event);
  } else {
    target.dispatchEvent(event);
  }
}

function dispatchDiscreteCustomEvent(target: HTMLElement | null, event: Event) {
  if (target) {
    flushSync(() => {
      target.dispatchEvent(event);
    });
  }
}

export {
  DismissableLayer,
  DismissableLayerBranch,
  useDismissableLayerSurface,
  //
  DismissableLayer as Root,
  DismissableLayerBranch as Branch,
};
export type { DismissableLayerProps };
