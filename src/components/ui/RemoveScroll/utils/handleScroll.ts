import type { Axis } from './types';

// 세로 스크롤이 생겨야 하는 textarea인데 스크롤을 막을 수도 있다
const alwaysContainsScroll = (node: Element): boolean => node.tagName === 'TEXTAREA';

const elementCanBeScrolled = (node: Element, overflow: 'overflowX' | 'overflowY'): boolean => {
  if (!(node instanceof Element)) {
    return false;
  }

  const styles = window.getComputedStyle(node);

  return (
    styles[overflow] !== 'hidden' &&
    !(styles.overflowY === styles.overflowX && !alwaysContainsScroll(node) && styles[overflow] === 'visible')
  );
};

const elementCouldBeVScrolled = (node: HTMLElement): boolean => elementCanBeScrolled(node, 'overflowY');
const elementCouldBeHScrolled = (node: HTMLElement): boolean => elementCanBeScrolled(node, 'overflowX');

export const locationCouldBeScrolled = (axis: Axis, node: HTMLElement): boolean => {
  const ownerDocument = node.ownerDocument;
  let current = node;

  // 루프의 시작과 쉐도우 돔(Shadow Root) 예외 처리
  do {
    if (typeof ShadowRoot !== 'undefined' && current instanceof ShadowRoot) {
      current = current.host as HTMLElement;
    }

    const isScrollable = elementCouldBeScrolled(axis, current);

    if (isScrollable) {
      const [, scrollHeight, clientHeight] = getScrollVariables(axis, current);

      if (scrollHeight > clientHeight) {
        return true;
      }
    }

    current = current.parentNode as any;
  } while (current && current !== ownerDocument.body);

  return false;
};

type SV = [scrollTop: number, scrollHeight: number, clientHeight: number];

const getVScrollVariables = ({ scrollTop, scrollHeight, clientHeight }: HTMLElement): SV => [
  scrollTop,
  scrollHeight,
  clientHeight,
];

const getHScrollVariables = ({ scrollLeft, scrollWidth, clientWidth }: HTMLElement): SV => [
  scrollLeft,
  scrollWidth,
  clientWidth,
];

const elementCouldBeScrolled = (axis: Axis, node: HTMLElement): boolean =>
  axis === 'v' ? elementCouldBeVScrolled(node) : elementCouldBeHScrolled(node);

const getScrollVariables = (axis: Axis, node: HTMLElement) =>
  axis === 'v' ? getVScrollVariables(node) : getHScrollVariables(node);

const getDirectionFactor = (axis: Axis, direction: string | null) => (axis === 'h' && direction === 'rtl' ? -1 : 1);

export const handleScroll = (
  axis: Axis,
  endTarget: HTMLElement, // 스크롤 락이 걸린 최상위 모달 박스
  event: any,
  sourceDelta: number,
  noOverscroll: boolean,
) => {
  // 글자 방향(RTL) 보정
  const directionFactor = getDirectionFactor(axis, window.getComputedStyle(endTarget).direction);
  const delta = directionFactor * sourceDelta;

  let target: HTMLElement | null = event.target;
  const targetInLock = endTarget.contains(target);

  let shouldCancelScroll = false;
  const isDeltaPositive = delta > 0;

  let availableScroll = 0; // 아래(또는 우측) 로 더 내려갈 수 있는 잔여 공간
  let availableScrollTop = 0; // 위(또는 좌측)로 더 올라갈 수 있는 잔여 공간

  // 루프 돌며 "총 스크롤 가능한 공간" 누적하기
  // 왜?: 중첩된 스크롤 박스가 있을 수 있다 (모달 안에 스크롤 박스가 있고, 그 안에 작은 스크롤 박스가 있는 경우)
  do {
    if (!target) {
      break;
    }

    const [position, scroll, capacity] = getScrollVariables(axis, target);
    const elementScroll = scroll - capacity - directionFactor * position;

    if (position || elementScroll) {
      if (elementCouldBeScrolled(axis, target)) {
        availableScroll += elementScroll;
        availableScrollTop += position;
      }
    }

    const parent = target.parentNode;

    target = (
      parent && parent.nodeType === Node.DOCUMENT_FRAGMENT_NODE ? (parent as ShadowRoot).host : parent
    ) as HTMLElement;
  } while (
    // 포탈(Portal) 등으로 모달 밖에 렌더링 된 경우 body 직전까지 탐색
    (!targetInLock && target !== document.body) ||
    // 모달 내부인 경우, 최상위 모달 껍데기(endTarget)를 만날 때까지만 탐색
    (targetInLock && (endTarget.contains(target) || endTarget === target))
  );

  // 벽에 닿았는지 최종 판단 및 리턴
  // delta(움직이려는 거리) > availabeScroll(스크롤 가능 공간) 조건을 만족하면 스크롤 막기
  // 1. 아래(오른쪽)로 스크롤 할 때
  if (
    (isDeltaPositive && noOverscroll && Math.abs(availableScroll) < 1) ||
    (!noOverscroll && delta > availableScroll)
  ) {
    shouldCancelScroll = true; // 스크롤 막기
  }
  // 2. 위(왼쪽)로 스크롤 할 때
  else if (
    !isDeltaPositive &&
    ((noOverscroll && Math.abs(availableScrollTop) < 1) || (!noOverscroll && -delta > availableScrollTop))
  ) {
    shouldCancelScroll = true; // 스크롤 막기
  }

  return shouldCancelScroll;
};
