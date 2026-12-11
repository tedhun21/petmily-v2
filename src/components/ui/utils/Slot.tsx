import { composeRefs } from '@/utils/composeRefs';
import {
  Children,
  cloneElement,
  Fragment,
  isValidElement,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';

/* -------------------------------------------------------------------------------------------------
 * Slot (React 19 버전)
 * -----------------------------------------------------------------------------------------------*/

type SlotProps<Elem extends Element = HTMLElement, Props = HTMLAttributes<Elem>> = Props & {
  children?: ReactNode;
  ref?: Ref<Elem>;
};

/**
 * Slot 컴포넌트는 자식 요소와 부모의 Props/Ref를 병합합니다.
 */
function createSlot<Elem extends Element = HTMLElement>(ownerName: string) {
  const Slot = ({ children, ref: forwardedRef, ...slotProps }: SlotProps<Elem>) => {
    // children 평탄화
    const childrenArray = Children.toArray(children);
    const slottable = childrenArray.find(isSlottable);

    // 최종적으로 부모의 Props와 Ref를 흡수하여 복제(Clone)될 단 하나의 가상 DOM 객체
    let targetElement: ReactElement | null = null;

    // 1. Slottable 분기 조건에 따른 가상 DOM 트리 구조 재조립
    if (slottable) {
      const newElement = slottable.props.children;

      const newChildren = childrenArray.map((child) => {
        if (child === slottable) {
          if (Children.count(newElement) > 1) return Children.only(null);
          return isValidElement(newElement) ? (newElement.props as { children: ReactNode }).children : null;
        }
        return child;
      });

      // Slottable 내부의 자식을 꺼내 1차 가공
      if (isValidElement(newElement)) {
        targetElement = cloneElement(newElement, undefined, newChildren);
      }
    } else if (Children.count(children) === 1 && isValidElement(children)) {
      targetElement = children;
    }

    // 예외 처리: 자식이 없거나 잘못 들어왔을 때 기본 에러 처리
    if (!targetElement) {
      if (children || children === 0) {
        throw new Error(`${ownerName}Slot은 반드시 단일 React 엘리먼트를 자식으로 가져야 합니다.`);
      }
      return null;
    }

    // 2. Ref 추출 및 합성 (React 19 스타일: element.props.ref)
    const targetRef = (targetElement.props as { ref?: Ref<Elem> }).ref;
    const composedRef = composeRefs(forwardedRef, targetRef);

    // 3. Props 병합 (이벤트 핸들렁 체이닝, 스타일 합성)
    const mergedProps = mergeProps(slotProps, targetElement.props ?? {});

    // 4. Fragmenet가 아닐 때만 ref 주입
    if (targetElement.type !== Fragment) {
      mergedProps.ref = composedRef;
    }

    return cloneElement(targetElement, mergedProps);
  };

  Slot.displayName = `${ownerName}Slot`;

  return Slot;
}

const Slot = createSlot('Slot');

/* -------------------------------------------------------------------------------------------------
 * Slottable
 * -----------------------------------------------------------------------------------------------*/

interface SlottableProps {
  children: ReactNode;
}

export function Slottable({ children }: SlottableProps) {
  return <>{children}</>;
}

/* -------------------------------------------------------------------------------------------------
 * Utilities
 * -----------------------------------------------------------------------------------------------*/

function isSlottable(child: ReactNode): child is ReactElement<{ children?: ReactNode }> {
  return isValidElement(child) && child.type === Slottable;
}

type AnyProps = Record<string, any>;

function mergeProps(slotProps: AnyProps, childProps: AnyProps) {
  const overrideProps = { ...childProps };

  for (const propName in childProps) {
    const slotPropValue = slotProps[propName];
    const childPropValue = childProps[propName];

    const isHandler = /^on[A-Z]/.test(propName);
    if (isHandler) {
      if (slotPropValue && childPropValue) {
        overrideProps[propName] = (...args: unknown[]) => {
          const result = childPropValue(...args);
          slotPropValue(...args);
          return result;
        };
      } else if (slotPropValue) {
        overrideProps[propName] = slotPropValue;
      }
    } else if (propName === 'style') {
      overrideProps[propName] = { ...slotPropValue, ...childPropValue };
    } else if (propName === 'className') {
      overrideProps[propName] = [slotPropValue, childPropValue].filter(Boolean).join(' ');
    }
  }

  return { ...slotProps, ...overrideProps };
}

// react 19 버전만 호환
function getElementRef<T>(element: ReactElement): Ref<T> | undefined {
  return (element.props as { ref?: Ref<T> }).ref;
}

export { Slot, createSlot };
