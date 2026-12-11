import * as ReactDOM from 'react-dom';

/**
 * 이벤트를 늦게(비동기로) 처리해서 발생하는 UI Race Condition 현상을 막기 위해,
 * 커스텀 이벤트를 강제로 즉시(동기적으로) 실행하고 state까지 그 자리에서 바로 반영 시키는 함수
 */
function dispatchDiscreteCustomEvent<E extends CustomEvent>(target: E['target'], event: E) {
  if (target) ReactDOM.flushSync(() => target.dispatchEvent(event));
}

export { dispatchDiscreteCustomEvent };
