let cachedNonce: string | undefined = undefined;

// Number used once의 약자, 딱 한번만 사용하는 무작위 숫자/문자열
// 웹서버가 페이지를 브라우저에 보내줄 때마다 매번 완전히 새로운 비밀번호를 생성
// 이 비밀번호는 오직 해당 웹 서버와 브라우저만 알고 있는 일회용 비밀 인증서 역할

// HTML 텍스트로는 nonce를 가져올 수 없다. (해커 방지)
// 자바스크립트로는 가져올 수 있음.
// CSP(콘텐츠 보안 정책)이 켜지면,
// nonce없는 악성스크립트는 `.nonce`를 조회하는 코드 줄에 도달하기도 전에 브라우저가 실행 자체를 아예 차단한다.
export function getNonce(): string | undefined {
  // 1. 이미 예전에 찾아둔 nonce가 있다면 메모리에서 바로 반환 (성능 최적화)
  if (cachedNonce !== undefined) {
    return cachedNonce;
  }

  // 2. SSR(서버 사이드 렌더링) 환경이거나 document 객체가 없는 환경이면 패스
  if (typeof document === 'undefined') {
    return undefined;
  }

  // 3. 브라우저 Meta 태그에 nonce가 심겨 있는지 먼저 확인 (웹팩 등이 주로 쓰는 방식)
  const metaNonce = document.querySelector('meta[name="csp-nonce"]')?.getAttribute('content');
  if (metaNonce) {
    cachedNonce = metaNonce;
    return cachedNonce;
  }

  // 4. 화면에 이미 박혀있는 다른 <script>나 <style> 태그 중 nonce를 가진 녀석을 찾음
  // (서버가 html을 내려줄 때 다른 태그에 nonce를 같이 구워서 보냈을 확률이 높기 때문)
  const scriptOrStyleWithNonce = document.querySelector('script[nonce], style[nonce]');
  if (scriptOrStyleWithNonce) {
    // 💡 브라우저 보안 정책상 .nonce 속성으로 접근해야 안전하게 가져올 수 있습니다.
    const nonce = (scriptOrStyleWithNonce as any).nonce || scriptOrStyleWithNonce.getAttribute('nonce');
    if (nonce) {
      cachedNonce = nonce;
      return cachedNonce;
    }
  }

  // 5. 정 없다면 웹팩(Webpack) 전역 변수에 숨겨진 nonce가 있는지 최종 확인
  // @ts-ignore
  if (typeof __webpack_nonce__ !== 'undefined') {
    // @ts-ignore
    cachedNonce = __webpack_nonce__;
    return cachedNonce;
  }

  // 끝까지 못 찾으면 없다고 판단
  return undefined;
}
