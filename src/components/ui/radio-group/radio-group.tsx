import { useEffect, useRef, useState, type ComponentPropsWithRef, type ComponentRef, type ReactNode } from 'react';
import { createContextScope, type Scope } from '@/hooks/create-context';
import * as RovingFocusGroup from '../roving-focus';
import { createRovingFocusGroupScope, type RovingFocusGroupProps } from '../roving-focus';
import { Primitive } from '@/components/Primitive';
import {
  createRadioScope,
  RadioBubbleInput,
  RadioIndicator,
  RadioProvider,
  RadioTrigger,
  useRadioContext,
  type Radio,
} from './radio';
import { useControllableState } from '@/hooks/useControllableState';
import { useComposedRefs } from '@/hooks/useComposedRefs';
import composeEventHandlers from '@/utils/copmoseEventHandlers';

const ARROW_KEYS = ['ArrowUp', 'ArrowUp', 'ArrowLeft', 'ArrowRight'];

/* -------------------------------------------------------------------------------------------------
 * RadioGroup
 * -----------------------------------------------------------------------------------------------*/

const RADIO_GROUP_NAME = 'RadioGroup';

type ScopedProps<P> = P & { __scopeRadioGroup?: Scope };
const [createRadioGroupContext, createRadioGroupScope] = createContextScope(RADIO_GROUP_NAME, [
  createRovingFocusGroupScope,
  createRadioScope,
]);
const useRovingFocusGroupScope = createRovingFocusGroupScope();
const useRadioScope = createRadioScope();

type RadioGroupContextValue = {
  name?: string;
  form?: string;
  required: boolean;
  disabled: boolean;
  value: string | null;
  onValueChange(value: string): void;
};

const [RadioGroupProvider, useRadioGroupContext] = createRadioGroupContext<RadioGroupContextValue>(RADIO_GROUP_NAME);

type RadioGroupElement = ComponentRef<typeof Primitive.div>;
type PrimitiveDivProps = ComponentPropsWithRef<typeof Primitive.div>;
interface RadioGroupProps extends PrimitiveDivProps {
  name?: RadioGroupContextValue['name'];
  form?: ComponentPropsWithRef<typeof Radio>['form'];
  required?: ComponentPropsWithRef<typeof Radio>['required'];
  disabled?: ComponentPropsWithRef<typeof Radio>['disabled'];
  dir?: RovingFocusGroupProps['dir'];
  orientation?: RovingFocusGroupProps['orientation'];
  loop?: RovingFocusGroupProps['loop'];
  defaultValue?: string;
  value?: string | null;
  onValueChange?: RadioGroupContextValue['onValueChange'];
}

function RadioGroup(props: ScopedProps<RadioGroupProps>) {
  const {
    __scopeRadioGroup,
    ref: forwardedRef,
    name,
    form,
    defaultValue,
    value: valueProp,
    required = false,
    disabled = false,
    orientation,
    dir,
    loop = true,
    onValueChange,
    ...groupProps
  } = props;
  const rovingFocusGroupScope = useRovingFocusGroupScope(__scopeRadioGroup);

  const [value, setValue] = useControllableState({
    prop: valueProp,
    defaultProp: defaultValue ?? null,
    onChange: onValueChange as (value: string | null) => void,
  });

  const [control, setControl] = useState<RadioGroupElement | null>(null);
  const composedRefs = useComposedRefs(forwardedRef, setControl);

  const initialValueRef = useRef(value);
  useEffect(() => {
    const associatedForm = form ? control?.ownerDocument.getElementById(form) : control?.closest('form');
    if (associatedForm instanceof HTMLFormElement) {
      const reset = () => setValue(initialValueRef.current);
      associatedForm.addEventListener('reset', reset);
      return () => associatedForm.removeEventListener('reset', reset);
    }
  }, [control, form, setValue]);

  return (
    <RadioGroupProvider
      scope={__scopeRadioGroup}
      name={name}
      form={form}
      required={required}
      disabled={disabled}
      value={value}
      onValueChange={setValue}
    >
      <RovingFocusGroup.Root asChild {...rovingFocusGroupScope} orientation={orientation} dir={dir} loop={loop}>
        <Primitive.div
          role="radiogroup"
          aria-required={required}
          aria-orientation={orientation}
          data-disabled={disabled ? '' : undefined}
          dir={dir}
          {...groupProps}
          ref={composedRefs}
        />
      </RovingFocusGroup.Root>
    </RadioGroupProvider>
  );
}

/* -------------------------------------------------------------------------------------------------
 * RadioGroup ItemProvider
 * -----------------------------------------------------------------------------------------------*/

const ITEM_PROVIDER_NAME = 'RadioGroupItemProvider';
const ITEM_TRIGGER_NAME = 'RadioGroupItemTrigger';

interface RadioGroupItemProviderProps {
  value: string;
  disabled?: boolean;
  children?: ReactNode;
}

function RadioGroupItemProvider(props: ScopedProps<RadioGroupItemProviderProps>) {
  const {
    __scopeRadioGroup,
    value,
    disabled,
    children,
    // @ts-expect-error
    internal_do_not_use_render,
  } = props;
  const context = useRadioGroupContext(ITEM_PROVIDER_NAME, __scopeRadioGroup);
  const radioScope = useRadioScope(__scopeRadioGroup);
  const isDisabled = context.disabled || disabled;
  return (
    <RadioProvider
      {...radioScope}
      checked={context.value === value}
      disabled={isDisabled}
      required={context.required}
      name={context.name}
      form={context.form}
      value={value}
      onCheck={() => context.onValueChange(value)}
      // @ts-expect-error
      internal_do_not_use_render={internal_do_not_use_render}
    >
      {children}
    </RadioProvider>
  );
}

/* -------------------------------------------------------------------------------------------------
 * RadioGroup ItemTrigger
 * -----------------------------------------------------------------------------------------------*/

type RadioGroupItemTriggerElement = ComponentRef<typeof RadioTrigger>;
interface RadioGroupItemTriggerProps extends ComponentPropsWithRef<typeof RadioTrigger> {}

function RadioGroupItemTrigger(props: ScopedProps<RadioGroupItemTriggerProps>) {
  const { __scopeRadioGroup, ref: forwardedRef, ...triggerProps } = props;
  const rovingFocusGroupScope = useRovingFocusGroupScope(__scopeRadioGroup);
  const radioScope = useRadioScope(__scopeRadioGroup);
  const { checked, disabled } = useRadioContext(ITEM_TRIGGER_NAME, radioScope.__scopeRadio);
  const ref = useRef<RadioGroupItemTriggerElement>(null);
  const composedRefs = useComposedRefs(forwardedRef, ref);
  const isArrowKeyPressedRef = useRef(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (ARROW_KEYS.includes(event.key)) {
        isArrowKeyPressedRef.current = true;
      }
    };
    const handleKeyUp = () => (isArrowKeyPressedRef.current = false);
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  return (
    <RovingFocusGroup.Item asChild {...rovingFocusGroupScope} focusable={!disabled} active={checked}>
      <RadioTrigger
        {...radioScope}
        {...triggerProps}
        ref={composedRefs}
        onKeyDown={composeEventHandlers(triggerProps.onKeyDown, (event) => {
          if (event.key === 'Enter') event.preventDefault();
        })}
        onFocus={composeEventHandlers(triggerProps.onFocus, () => {
          if (isArrowKeyPressedRef.current) {
            ref.current?.click();
          }
        })}
      />
    </RovingFocusGroup.Item>
  );
}

/* -------------------------------------------------------------------------------------------------
 * RadioGroup Item
 * -----------------------------------------------------------------------------------------------*/

type RadioProps = ComponentPropsWithRef<typeof Radio>;
interface RadioGroupItemProps extends Omit<RadioProps, 'onCheck' | 'name'> {
  value: string;
}

function RadioGroupItem(props: ScopedProps<RadioGroupItemProps>) {
  const { __scopeRadioGroup, ref: forwardedRef, value, disabled, ...itemProps } = props;
  return (
    <RadioGroupItemProvider
      __scopeRadioGroup={__scopeRadioGroup}
      value={value}
      disabled={disabled}
      // @ts-expect-error
      internal_do_not_use_render={({ isFormControl }) => (
        <>
          <RadioGroupItemTrigger {...itemProps} ref={forwardedRef} __scopeRadioGroup={__scopeRadioGroup} />
          {isFormControl && <RadioGroupItemBubbleInput __scopeRadioGroup={__scopeRadioGroup} />}
        </>
      )}
    />
  );
}

/* -------------------------------------------------------------------------------------------------
 * RadioGroup ItemBubbleInput
 * -----------------------------------------------------------------------------------------------*/

type RadioBubbleInput = ComponentPropsWithRef<typeof RadioBubbleInput>;
interface RadioGroupItemBubbleInputProps extends RadioBubbleInput {}

function RadioGroupItemBubbleInput(props: ScopedProps<RadioGroupItemBubbleInputProps>) {
  const { __scopeRadioGroup, ref: forwardedRef, ...bubbleProps } = props;
  const radioScope = useRadioScope(__scopeRadioGroup);
  return <RadioBubbleInput {...radioScope} {...bubbleProps} ref={forwardedRef} />;
}

/* -------------------------------------------------------------------------------------------------
 * RadioGroup Indicator
 * -----------------------------------------------------------------------------------------------*/

type RadioIndicatorProps = ComponentPropsWithRef<typeof RadioIndicator>;
interface RadioGroupIndicatorProps extends RadioIndicatorProps {}

function RadioGroupIndicator(props: ScopedProps<RadioGroupIndicatorProps>) {
  const { __scopeRadioGroup, ref: forwardedRef, ...indicatorProps } = props;
  const radioScope = useRadioScope(__scopeRadioGroup);
  return <RadioIndicator {...radioScope} {...indicatorProps} ref={forwardedRef} />;
}

/* ---------------------------------------------------------------------------------------------- */

export {
  createRadioGroupScope,
  //
  RadioGroup,
  RadioGroupItem,
  RadioGroupItemProvider,
  RadioGroupItemTrigger,
  RadioGroupItemBubbleInput,
  RadioGroupIndicator,
  //
  RadioGroup as Root,
  RadioGroupItem as Item,
  RadioGroupItemProvider as ItemProvider,
  RadioGroupItemTrigger as ItemTrigger,
  RadioGroupItemBubbleInput as ItemBubbleInput,
  RadioGroupIndicator as Indicator,
};
export type {
  RadioGroupProps,
  RadioGroupItemProps,
  RadioGroupItemProviderProps,
  RadioGroupItemTriggerProps,
  RadioGroupItemBubbleInputProps,
  RadioGroupIndicatorProps,
};
