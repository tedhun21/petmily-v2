import type { ComponentPropsWithRef, ElementType } from 'react';
import { createSlot } from '@/components/ui/utils/Slot';

declare module 'react' {
  interface CSSProperties {
    [varName: `--${string}`]: string | number | undefined | null;
  }
}

const NODES = [
  'a',
  'button',
  'div',
  'form',
  'h2',
  'h3',
  'img',
  'input',
  'label',
  'li',
  'nav',
  'ol',
  'p',
  'select',
  'span',
  'svg',
  'ul',
] as const;

// 1. 가변 컴포넌트(node)의 올바른 Props 사양을 추출하기 위한 타입 정의
type PrimitiveProps<T extends ElementType> = ComponentPropsWithRef<T> & {
  asChild?: boolean;
};

// 2. 최종 결과물인 Primitive 객체의 인덱스 시그니처 사양 정의
type Primitives = {
  [K in (typeof NODES)[number]]: (props: PrimitiveProps<K>) => React.ReactNode;
};

const Primitive = NODES.reduce((primitive, node) => {
  const Slot = createSlot(`Primitive.${node}`);

  const Node = (props: PrimitiveProps<typeof node>) => {
    const { asChild, ref: forwardedRef, ...primitiveProps } = props;

    const Component = (asChild ? Slot : node) as ElementType;

    return <Component {...primitiveProps} ref={forwardedRef} />;
  };

  Node.displayName = `Primitive.${node}`;

  return { ...primitive, [node]: Node };

  // reduce의 초기값 {} 뒤에 'as Primitives'를 붙여서
  // 동적으로 컴포넌트들이 누적될 수 있는 가변 객체임을 선언
}, {} as Primitives);

export { Primitive };
