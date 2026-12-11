import { getNonce } from '../utils/getNonce';

function makeStyleTag(): HTMLStyleElement | null {
  if (!document) return null;

  const tag = document.createElement('style');
  tag.type = 'text/css';

  // 1. 이미 서버가 발급해서 어딘가에 저장해 둔 일회용 암호(nonce)를 가져옵니다.
  const nonce = getNonce();

  // 2. 만약 암호가 존재한다면, 새로 만드는 style 태그에 인증 도장을 쾅 찍어줍니다.
  if (nonce) {
    tag.setAttribute('nonce', nonce);
  }

  return tag; // <style type="text/css" nonce="서버가_준_암호">...</style> 형태가 됨
}

function injectStyles(tag: HTMLStyleElement, css: string) {
  // 구형(IE) 방법
  // @ts-ignore
  if (tag.styleSheet) {
    // @ts-ignore
    tag.styleSheet.cssText = css;
  } else {
    // 모던 브라우저(크롭, 사파리, 파이어폭스, 엣지)에서 사용하는 표준 방식
    // <style> 태그를 만들고, 그안에 자식 노드로 텍스트(CSS 코드)를 새로 생성해서 넣어주는 방법
    // @ts-ignore
    tag.appendChild(document.createTextNode(css));
  }
}

function insertStyleTag(tag: HTMLStyleElement) {
  const head = document.head || document.getElementsByTagName('head')[0];
  head.appendChild(tag);
}

export const stylesheetSingleton = (): {
  add: (style: string) => void;
  remove: () => void;
} => {
  let counter = 0;
  let stylesheet: HTMLStyleElement | null = null;

  return {
    add: (style) => {
      if (counter == 0) {
        if ((stylesheet = makeStyleTag())) {
          injectStyles(stylesheet, style);
          insertStyleTag(stylesheet);
        }
      }

      counter++;
    },
    remove: () => {
      counter--;

      if (!counter && stylesheet) {
        stylesheet.parentNode && stylesheet.parentNode.removeChild(stylesheet);
        stylesheet = null;
      }
    },
  };
};
