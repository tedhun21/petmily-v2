import { Primitive } from '@/components/Primitive';
import { createContextScope, type Scope } from '@/hooks/create-context';
import { useComposedRefs } from '@/hooks/useComposedRefs';
import composeEventHandlers from '@/utils/copmoseEventHandlers';
import {
  useEffect,
  useReducer,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type Dispatch,
  type ReactNode,
  type RefObject,
  type SetStateAction,
} from 'react';
import { Presence } from '../presence';
import useSize from '@/hooks/useSize';

const RADIO_NAME = 'Radio';

type ScopedProps<P> = P & { __scopeRadio?: Scope };
const [createRadioContext, createRadioScope] = createContextScope(RADIO_NAME);

type RadioContextValue = {
  checked: boolean;
  disabled: boolean | undefined;
  required: boolean | undefined;
  name: string | undefined;
  form: string | undefined;
  value: string | number | readonly string[];
  control: HTMLButtonElement | null;
  setControl: Dispatch<SetStateAction<HTMLButtonElement | null>>;
  hasConsumerStoppedPropagationRef: RefObject<boolean>;
  userInteractionCount: number;
  onUserInteraction: () => void;
  isFormControl: boolean;
  bubbleInput: HTMLInputElement | null;
  setBubbleInput: Dispatch<SetStateAction<HTMLInputElement | null>>;
  onCheck(): void;
};

const [RadioProviderImpl, useRadioContext] = createRadioContext<RadioContextValue>(RADIO_NAME);

/* -------------------------------------------------------------------------------------------------
 * Radio Provider
 * -----------------------------------------------------------------------------------------------*/

interface RadioProviderProps {
  checked?: boolean;
  required?: boolean;
  disabled?: boolean;
  name?: string;
  form?: string;
  value?: string | number | readonly string[];
  onCheck?(): void;
  children?: ReactNode;
}

function RadioProvider(props: ScopedProps<RadioProviderProps>) {
  const {
    __scopeRadio,
    checked = false,
    children,
    disabled,
    form,
    name,
    onCheck,
    required,
    value = 'on',
    // @ts-expect-error
    internal_do_not_use_render,
  } = props;
  const [control, setControl] = useState<HTMLButtonElement | null>(null);
  const [bubbleInput, setBubbleInput] = useState<HTMLInputElement | null>(null);
  const hasConsumerStoppedPropagationRef = useRef(false);

  const [userInteractionCount, onUserInteraction] = useReducer((count: number): number => count + 1, 0);

  const isFormControl = control ? !!form || !!control.closest('form') : true;

  const context: RadioContextValue = {
    checked,
    disabled,
    required,
    name,
    form,
    value,
    control,
    setControl,
    hasConsumerStoppedPropagationRef,
    userInteractionCount,
    onUserInteraction,
    isFormControl,
    bubbleInput,
    setBubbleInput,
    onCheck: () => onCheck?.(),
  };
  return (
    <RadioProviderImpl scope={__scopeRadio} {...context}>
      {isFunction(internal_do_not_use_render) ? internal_do_not_use_render(context) : children}
    </RadioProviderImpl>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Radio Trigger
 * -----------------------------------------------------------------------------------------------*/

const TRIGGER_NAME = 'RadioTrigger';

type PrimitiveButtonProps = ComponentPropsWithRef<typeof Primitive.button>;
interface RadioTriggerProps extends Omit<PrimitiveButtonProps, keyof RadioProviderProps> {
  children?: ReactNode;
}

function RadioTrigger(props: ScopedProps<RadioTriggerProps>) {
  const { __scopeRadio, ref: forwardedRef, onClick, ...radioProps } = props;
  const {
    checked,
    disabled,
    value,
    setControl,
    onCheck,
    hasConsumerStoppedPropagationRef,
    onUserInteraction,
    isFormControl,
    bubbleInput,
  } = useRadioContext(TRIGGER_NAME, __scopeRadio);
  const composedRefs = useComposedRefs(forwardedRef, setControl);

  return (
    <Primitive.button
      type="button"
      role="radio"
      aria-checked={checked}
      data-state={getState(checked)}
      data-disabled={disabled ? '' : undefined}
      disabled={disabled}
      value={value}
      {...radioProps}
      ref={composedRefs}
      onClick={composeEventHandlers(onClick, (event) => {
        if (!checked) {
          onUserInteraction();
          onCheck();
        }

        if (bubbleInput && isFormControl) {
          hasConsumerStoppedPropagationRef.current = event.isPropagationStopped();
          if (!hasConsumerStoppedPropagationRef.current) event.stopPropagation();
        }
      })}
    />
  );
}

/* -------------------------------------------------------------------------------------------------
 * Radio
 * -----------------------------------------------------------------------------------------------*/

interface RadioProps extends Omit<PrimitiveButtonProps, 'checked'> {
  checked?: boolean;
  required?: boolean;
  onCheck?(): void;
}

function Radio(props: ScopedProps<RadioProps>) {
  const {
    __scopeRadio,
    ref: forwardedRef,
    name,
    checked,
    required,
    disabled,
    value,
    onCheck,
    form,
    ...radioProps
  } = props;

  return (
    <RadioProvider
      __scopeRadio={__scopeRadio}
      checked={checked}
      disabled={disabled}
      required={required}
      onCheck={onCheck}
      name={name}
      form={form}
      value={value}
      // @ts-expect-error
      internal_do_not_use_render={({ isFormControl }: RadioContextValue) => (
        <>
          <RadioTrigger {...radioProps} ref={forwardedRef} __scopeRadio={__scopeRadio} />
          {isFormControl && <RadioBubbleInput __scopeRadio={__scopeRadio} />}
        </>
      )}
    />
  );
}

/* -------------------------------------------------------------------------------------------------
 * Radio Indicator
 * -----------------------------------------------------------------------------------------------*/

const INDICATOR_NAME = 'RadioIndicator';

type PrimitiveSpanProps = ComponentPropsWithRef<typeof Primitive.span>;
interface RadioIndicatorProps extends PrimitiveSpanProps {
  forceMount?: true;
}

function RadioIndicator(props: ScopedProps<RadioIndicatorProps>) {
  const { __scopeRadio, ref: forwardedRef, forceMount, ...indicatorProps } = props;
  const context = useRadioContext(INDICATOR_NAME, __scopeRadio);
  return (
    <Presence present={forceMount || context.checked}>
      <Primitive.span
        data-state={getState(context.checked)}
        data-disabled={context.disabled ? '' : undefined}
        {...indicatorProps}
        ref={forwardedRef}
      />
    </Presence>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Radio BubbleInput
 * -----------------------------------------------------------------------------------------------*/

const BUBBLE_INPUT_NAME = 'RadioBubbleInput';

type PrimitiveInputProps = ComponentPropsWithRef<typeof Primitive.input>;
interface RadioBubbleInputProps extends Omit<PrimitiveInputProps, 'checked'> {}

function RadioBubbleInput(props: ScopedProps<RadioBubbleInputProps>) {
  const { __scopeRadio, ref: forwardedRef, onClick, ...inputProps } = props;
  const {
    control,
    checked,
    required,
    disabled,
    name,
    value,
    form,
    bubbleInput,
    setBubbleInput,
    hasConsumerStoppedPropagationRef,
    userInteractionCount,
  } = useRadioContext(BUBBLE_INPUT_NAME, __scopeRadio);

  const composedRefs = useComposedRefs(forwardedRef, setBubbleInput);
  const controlSize = useSize(control);
  const shouldStopClickPropagationRef = useRef(false);
  const prevCheckedRef = useRef(checked);
  const prevUserInteractionCountRef = useRef(userInteractionCount);

  useEffect(() => {
    const input = bubbleInput;
    if (!input) return;

    const inputProto = window.HTMLInputElement.prototype;
    const descriptor = Object.getOwnPropertyDescriptor(inputProto, 'checked') as PropertyDescriptor;
    const setChecked = descriptor.set;

    const isUserInteraction = userInteractionCount !== prevUserInteractionCountRef.current;
    prevUserInteractionCountRef.current = userInteractionCount;
    const checkedChanged = prevCheckedRef.current !== checked;
    prevCheckedRef.current = checked;

    const bubbles = !(isUserInteraction && hasConsumerStoppedPropagationRef.current);
    if (checkedChanged && setChecked) {
      shouldStopClickPropagationRef.current = !isUserInteraction;
      const event = new Event('click', { bubbles });
      setChecked.call(input, checked);
      input.dispatchEvent(event);
      shouldStopClickPropagationRef.current = false;
    }
  }, [bubbleInput, checked, hasConsumerStoppedPropagationRef, userInteractionCount]);

  const defaultCheckedRef = useRef(checked);

  return (
    <Primitive.input
      type="radio"
      aria-hidden
      defaultChecked={defaultCheckedRef.current}
      required={required}
      disabled={disabled}
      name={name}
      value={value}
      form={form}
      {...inputProps}
      tabIndex={-1}
      ref={composedRefs}
      onClick={composeEventHandlers(onClick, (event) => {
        if (shouldStopClickPropagationRef.current) {
          event.stopPropagation();
        }
      })}
      style={{
        ...props.style,
        ...controlSize,
        position: 'absolute',
        pointerEvents: 'none',
        opacity: 0,
        margin: 0,
        transform: 'translateX(-100%)',
      }}
    />
  );
}

/* ---------------------------------------------------------------------------------------------- */

function isFunction(value: unknown) {
  return typeof value === 'function';
}

function getState(checked: boolean) {
  return checked ? 'checked' : 'unchecked';
}

export {
  createRadioScope,
  useRadioContext,
  //
  Radio,
  RadioProvider,
  RadioTrigger,
  RadioIndicator,
  RadioBubbleInput,
};
export type { RadioProps, RadioProviderProps, RadioTriggerProps, RadioBubbleInputProps };
