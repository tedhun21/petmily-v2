import { useEffect, type ReactNode } from 'react';

let count = 0;
let guards: { start: HTMLSpanElement; end: HTMLSpanElement } | null = null;

interface focusGuardsProps {
  children?: ReactNode;
}

function FocusGuards(props: focusGuardsProps) {
  useFocusGuards();
  return props.children;
}

function useFocusGuards() {
  useEffect(() => {
    if (!guards) {
      guards = { start: createFocusGuard(), end: createFocusGuard() };
    }
    const { start, end } = guards;

    if (document.body.firstElementChild !== start) {
      document.body.insertAdjacentElement('afterbegin', start);
    }

    if (document.body.lastElementChild !== end) {
      document.body.insertAdjacentElement('beforeend', end);
    }
    count++;

    return () => {
      if (count === 1) {
        guards?.start.remove();
        guards?.end.remove();
        guards = null;
      }
      count = Math.max(0, count - 1);
    };
  }, []);
}

function createFocusGuard() {
  const element = document.createElement('span');
  element.setAttribute('data-focus-guard', '');
  element.tabIndex = 0;
  element.style.outline = 'none';
  element.style.opacity = '0';
  element.style.position = 'fixed';
  element.style.pointerEvents = 'none';
  return element;
}

export {
  FocusGuards,
  //
  FocusGuards as Root,
  //
  useFocusGuards,
};
