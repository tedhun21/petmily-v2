// originalEventHandler -> 사용자가 넘긴 핸들러
// ourEventHandler -> 라이브러리 내부에서 실행하고 싶은 핸들러
// checkForDefaultPrevented
//  1. true -> preventDefault 했으면 내부 핸들러 실행 안 함
//  2. false -> preventDefault 했어도 내부 핸들러 실행
export default function composeEventHandlers<E extends { defaultPrevented: boolean }>(
  originalEventHandler?: (event: E) => void,
  ourEventHandler?: (event: E) => void,
  { checkForDefaultPrevented = true } = {},
) {
  return function handleEvent(event: E) {
    originalEventHandler?.(event);

    if (checkForDefaultPrevented === false || !event.defaultPrevented) {
      return ourEventHandler?.(event);
    }
  };
}
