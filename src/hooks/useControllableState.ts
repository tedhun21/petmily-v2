import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type Dispatch,
  type RefObject,
  type SetStateAction,
} from 'react';

/**
 * 사용 이유: 최신값을 유지하기 위함
 * useLayoutEffect, useEffect는 자식 컴포넌트부터 부모 컴포넌트로 이동하며 실행 (자식 컴포넌트에 대한 계산이 되어야 부모도 계산 할 수 있어서)
 * useInsertionEffect를 사용하는 이유
 * 등장 배경: useEffect, useLayoutEffect에서 style의 변경은 DOM이 만들어지고 나서야 붙기 때문에 한번 더 계산해서 붙여야한다.
 * 그래서 DOM 변경 이전에 실행되는 useInsertionEffect를 사용하여 중복 계산하지 않게 타이밍 조절.
 * 근데, 왜 여기에 필요하나?
 * 아까 말했다시피, useEffect, useLayoutEffect는 자식->부모로 이어지는 실행 순서(BOTTOM_UP)가 있다.
 * 반대로 useInsertionEffect는 부모->자식으로 이어지는 실행 순서(TOP_DOWN)을 가지고 있기 때문에
 */
const useInsertionEffect: typeof useLayoutEffect =
  (React as any)[' useInsertionEffect'.trim().toString()] || useLayoutEffect;

type ChangeHandler<T> = (state: T) => void;
type SetStateFn<T> = Dispatch<SetStateAction<T>>;

interface UseControllableStateProps<T> {
  prop?: T | undefined;
  defaultProp: T;
  onChange?: ChangeHandler<T>;
}

function useControllableState<T>({
  prop,
  defaultProp,
  onChange = () => {},
}: UseControllableStateProps<T>): [T, SetStateFn<T>] {
  const [uncontrolledProp, setUncontrolledProp, onChangeRef] = useUncontrolledState({ defaultProp, onChange });
  const isControlled = prop !== undefined;
  const value = isControlled ? prop : uncontrolledProp;

  const setValue = useCallback<SetStateFn<T>>(
    (newValue) => {
      if (isControlled) {
        const value = isFunction(newValue) ? newValue(prop) : newValue;
        if (value !== prop) {
          onChangeRef.current?.(value);
        }
      } else {
        setUncontrolledProp(newValue);
      }
    },
    [isControlled, prop, setUncontrolledProp, onChangeRef],
  );

  return [value, setValue];
}

function useUncontrolledState<T>({
  defaultProp,
  onChange,
}: Omit<UseControllableStateProps<T>, 'prop'>): [
  Value: T,
  setValue: Dispatch<SetStateAction<T>>,
  OnChangeRef: RefObject<ChangeHandler<T> | undefined>,
] {
  const [value, setValue] = useState(defaultProp);
  const prevValueRef = useRef(value);

  const onChangeRef = useRef(onChange);
  useInsertionEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (prevValueRef.current !== value) {
      onChangeRef.current?.(value);
      prevValueRef.current = value;
    }
  }, [value, prevValueRef]);

  return [value, setValue, onChangeRef];
}

function isFunction(value: unknown): value is (...args: any[]) => any {
  return typeof value === 'function';
}

export { useControllableState };
