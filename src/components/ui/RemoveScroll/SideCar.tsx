import { useCallback, useEffect, useRef, useState } from 'react';
import RemoveScrollBar from './RemoveScrollBar';
import { styleSingleton } from './styleSingleton/component';
import { handleScroll, locationCouldBeScrolled } from './utils/handleScroll';
import type { Axis, SideCarProps } from './utils/types';

const getDeltaXY = (event: WheelEvent) => [event.deltaX, event.deltaY];

const getTouchXY = (event: TouchEvent | WheelEvent) =>
  'changedTouches' in event ? [event.changedTouches[0].clientX, event.changedTouches[0].clientY] : [0, 0];

const extractRef = (ref: React.RefObject<any> | HTMLElement): HTMLElement =>
  ref && 'current' in ref ? ref.current : ref;

const deltaCompare = (x: number[], y: number[]) => x[0] === y[0] && x[1] === y[1];

const generateStyle = (id: number) => `
  .block-interactivity-${id} {pointer-events: none;}
  .allow-iinteractivity-${id} {pointer-events: all;}
`;

/**
 * 1. 전역 스크롤/터치 이벤트
 *  - 마우스 휠 & 모바일 터치 차단
 * 2. shards 배열을 순회하며 "예외 영역" 판별하기
 *  - 타깃 검사: 모달 내부는 스크롤 가능하게 하고 예외 영역은 스크롤 불가하게
 * 3. allowPinchZoom
 *  - 모바일에서 두 손가락으로 화면을 키우는 제스처 허용 분기
 * 4. 스크롤바 레이아웃
 *  - 모달이 열리면서 body에 overflow: hidden; 이 걸리면 스크롤바가 사라지면서 화면이 오른쪽으로 툭 밀리는 현상
 */

let idCounter = 0;
// 여러 RemoveScroll 동시에 존재하는 상황까자 처리하기 위해
// 활성화된 lock stack - 마지막 항목이 최상위 lock
let lockStack: any[] = [];

export default function SideCar(props: SideCarProps) {
  const { inert, lockRef, removeScrollBar = true, shards, setCallbacks, noRelative, gapMode } = props;

  // 이벤트나 비동기처리가 밀리는 현상 방지
  // 닫았다 열었다는 계속하게되면,
  // Queue를 그냥 쌓으면 연속적으로 계속 뒷북치면서 실행
  // 이걸 막기 위해서 이미 처리중인 작업이 있으면 이 큐에서 처리
  // 마운트(add), 언마운트(remove)의 순서가 깔끔하게 안될 수도 있기 때문에
  // 순서가 꼬일거 같으면 대기열에 넣어서 순차처리하지 말고, 현재 상태를 체크해 중간 단계를 생략하라
  // Debounce, Throttle 유사
  const shouldPreventQueue = useRef<
    Array<{ name: string; delta: number[]; target: any; should: boolean; shadowParent?: HTMLElement | null }>
  >([]);

  // 터치는 실시간 절대 좌표만 중계한다
  // 터치가 시작된 순간의 기준점
  const touchStartRef = useRef([0, 0]);
  const activeAxis = useRef<Axis | undefined>(undefined);
  const [id] = useState(idCounter++);
  // 여러 모달이 열려도 하나의 스타일만 적용하기 위해
  const [Style] = useState(styleSingleton);
  // props을 의존성으로 다 등록하면, props 변할때마다 이벤트가 다시 계속해서 등록되기 때문에
  // 최신값만 가져다 쓰게 하기 위해
  const lastProps = useRef(props);

  useEffect(() => {
    lastProps.current = props;
  }, [props]);

  // inert => 먹통
  // 온 세상(body)을 적으로 돌리기 (전체 차단)
  // 탈출권(화이트리스트) 쥐여주기
  useEffect(() => {
    if (inert) {
      document.body.classList.add(`block-interactivity-${id}`);

      const allow = [lockRef.current, ...(shards || []).map(extractRef)].filter(Boolean);
      allow.forEach((el) => el!.classList.add(`allow-interactivity-${id}`));

      return () => {
        document.body.classList.remove(`block-interactivity-${id}`);
        allow.forEach((el) => el!.classList.remove(`allow-interactivity-${id}`));
      };
    }
  }, [inert, lockRef.current, shards]);

  // 이벤트 분석기 (마우스인지 터치인지에 따라 재료 정제)
  const shouldCancelEvent = useCallback((event: WheelEvent | TouchEvent, parent: HTMLElement) => {
    // 핀치 줌(손가락 두 개로 화면 확대) 예외 처리
    if (('touches' in event && event.touches.length === 2) || (event.type === 'wheel' && event.ctrlKey)) {
      return !lastProps.current.allowPinchZoom;
    }

    const touch = getTouchXY(event);
    const touchStart = touchStartRef.current;
    const deltaX = 'deltaX' in event ? event.deltaX : touchStart[0] - touch[0];
    const deltaY = 'deltaY' in event ? event.deltaY : touchStart[1] - touch[1];

    let currentAxis: Axis | undefined;
    const target: HTMLElement = event.target as any;

    const moveDirection: Axis = Math.abs(deltaX) > Math.abs(deltaY) ? 'h' : 'v';

    // 모바일 슬라이더(Range Input) 예외 처리
    if ('touches' in event && moveDirection === 'h' && (target as HTMLInputElement).type === 'range') {
      return false;
    }

    // 드래그 글자 선택(iOS) 예외 처리
    const selection = window.getSelection();
    const anchorNode = selection && selection.anchorNode;
    const isTouchingSelection = anchorNode ? anchorNode === target || anchorNode.contains(target) : false;

    if (isTouchingSelection) {
      return false;
    }

    // 사용자가 대각선으로 애매하게 움직여서 주 방향은 세로('v')로 잡혔지만, 실제로는 가로 스크롤 박스를 만지고 있을 수도 있다
    // 1차 관문: 지금 만진 곳이 원래 스크롤이 가능한 곳인가?
    let canBeScrolledInMainDirection = locationCouldBeScrolled(moveDirection, target);
    if (!canBeScrolledInMainDirection) {
      return true;
    }

    // 2차 관문: 축(Axis) 전환 및 다른 방향 체크
    if (canBeScrolledInMainDirection) {
      currentAxis = moveDirection;
    } else {
      currentAxis = moveDirection === 'v' ? 'h' : 'v';
      canBeScrolledInMainDirection = locationCouldBeScrolled(moveDirection, target);
    }

    if (!canBeScrolledInMainDirection) {
      return false;
    }

    // 대각선으로 비빌 때, 처음에는 세로로 움직이다가ㅏ 중간에 가로로 움찔 할 수 있다
    // 그때마다 스크롤 축이 세로-가로-세로로 계속 바뀌면 화면이 춤을 춘다
    // 한 번 정해진 스크롤 방향 고정하기
    if (!activeAxis.current && 'changedTouches' in event && (deltaX || deltaY)) {
      activeAxis.current = currentAxis;
    }

    if (!currentAxis) {
      return true;
    }

    // 터치가 시작되어 움직이지 시작한 '첫 순간의 방향'을 activeAxis.current
    // 손가락을 떼기 전까지는 그 방향 축을 밀고 가겠다는 화면 안정화 축
    const cancelingAxis = activeAxis.current || currentAxis;

    // 마지막으로 벽에 닿았는지 검사
    return handleScroll(cancelingAxis, parent, event, cancelingAxis === 'h' ? deltaX : deltaY, true);
  }, []);

  const shouldPrevent = useCallback((event: WheelEvent | TouchEvent) => {
    if (!lockStack.length || lockStack[lockStack.length - 1] !== Style) {
      return;
    }

    // 휠은 delta를 주지만, touch는 현재 좌표만 준다
    const delta = 'deltaY' in event ? getDeltaXY(event) : getTouchXY(event);
    const sourceEvent = shouldPreventQueue.current.filter(
      (e) =>
        e.name === event.type &&
        (e.target === event.target || event.target === e.shadowParent) &&
        deltaCompare(e.delta, delta),
    )[0];

    // 큐에 있는 거랑 비교해서 같은 이벤트인지
    if (sourceEvent && sourceEvent.should) {
      if (event.cancelable) {
        event.preventDefault();
      }
    }

    // 밖이나 shards 안에서 일어난 이벤트
    if (!sourceEvent) {
      const shardNodes = (lastProps.current.shards || [])
        .map(extractRef)
        .filter(Boolean)
        .filter((node) => node.contains(event.target as any));

      const shouldStop =
        shardNodes.length > 0 ? shouldCancelEvent(event, shardNodes[0]) : !lastProps.current.noIsolation;

      if (shouldStop) {
        if (event.cancelable) {
          event.preventDefault();
        }
      }
    }

    // 외부면 막기
    return true;
  }, []);

  const shouldCancel = useCallback((name: string, delta: number[], target: any, should: boolean) => {
    const event = { name, delta, target, should, shadowParent: getOutermostShadowParent(target) };
    shouldPreventQueue.current.push(event);

    setTimeout(() => {
      shouldPreventQueue.current = shouldPreventQueue.current.filter((e) => e !== event);
    }, 1);
  }, []);

  const scrollWheel = useCallback((event: WheelEvent) => {
    shouldCancel(event.type, getDeltaXY(event), event.target, shouldCancelEvent(event, lockRef.current));
  }, []);

  const scrollTouchMove = useCallback((event: TouchEvent) => {
    shouldCancel(event.type, getTouchXY(event), event.target, shouldCancelEvent(event, lockRef.current));
  }, []);

  useEffect(() => {
    lockStack.push(Style);

    setCallbacks({
      onScrollCapture: scrollWheel,
      onWheelCapture: scrollWheel,
      onTouchMoveCapture: scrollTouchMove,
    });

    // passive: false => preventDefault 할 수 있으니까 바로 이벤트 실행하지말고 호출될 가능성도 있으니 기다려라
    document.addEventListener('wheel', shouldPrevent, { passive: false });
    document.addEventListener('touchmove', shouldPrevent, { passive: false });

    return () => {
      lockStack = lockStack.filter((inst) => inst !== Style);

      document.removeEventListener('wheel', shouldPrevent);
      document.removeEventListener('touchmove', shouldPrevent);
    };
  }, []);

  return (
    <>
      {inert ? <Style styles={generateStyle(id)} /> : null}
      {removeScrollBar ? <RemoveScrollBar noRelative={noRelative} gapMode={gapMode} /> : null}
    </>
  );
}

// event.target 계보를 뒤지다가 shadow dom을 형성하는 ShadowRoot라는 타입을 발견하면 우회로 뚫는 코드
function getOutermostShadowParent(node: Node | null): HTMLElement | null {
  let shadowParent: HTMLElement | null = null;
  while (node !== null) {
    if (node instanceof ShadowRoot) {
      shadowParent = node.host as HTMLElement;
      node = node.host;
    }
    node = node.parentNode;
  }
  return shadowParent;
}
