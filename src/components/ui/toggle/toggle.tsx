import type { ComponentPropsWithRef } from 'react';
import { Primitive } from '@/components/Primitive';
import composeEventHandlers from '@/utils/copmoseEventHandlers';
import { useControllableState } from '@/hooks/useControllableState';

type PrimitiveButtonProps = ComponentPropsWithRef<typeof Primitive.button>;
interface ToggleProps extends PrimitiveButtonProps {
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?(pressed: boolean): void;
}

function Toggle(props: ToggleProps) {
  const { ref: forwardedRef, pressed: pressedProp, defaultPressed, onPressedChange, ...buttonProps } = props;

  const [pressed, setPressed] = useControllableState({
    prop: pressedProp,
    onChange: onPressedChange,
    defaultProp: defaultPressed ?? false,
  });

  return (
    <Primitive.button
      type="button"
      data-state={pressed ? 'on' : 'off'}
      data-disable={props.disabled ? '' : undefined}
      {...buttonProps}
      ref={forwardedRef}
      onClick={composeEventHandlers(props.onClick, () => {
        if (!props.disabled) {
          setPressed(!pressed);
        }
      })}
    />
  );
}

export {
  Toggle,
  //
  Toggle as Root,
};
export type { ToggleProps };
