import { useCallback, useMemo, useRef, type ComponentPropsWithRef } from 'react';
import { Primitive } from '@/components/Primitive';
import * as RovingFocusGroup from '../roving-focus';
import { createRovingFocusGroupScope, type RovingFocusGroupProps } from '../roving-focus';
import { createContextScope, type Scope } from '@/hooks/create-context';
import { useControllableState } from '@/hooks/useControllableState';
import * as TogglePrimitive from '../toggle';

/* -------------------------------------------------------------------------------------------------
 * ToggleGroup
 * -----------------------------------------------------------------------------------------------*/

const TOGGLE_GROUP_NAME = 'ToggleGroup';

const ToggleGroupType = {
  Single: 'single',
  Multiple: 'multiple',
} as const;
type ToggleGroupType = (typeof ToggleGroupType)[keyof typeof ToggleGroupType];

type ScopedProps<P> = P & { __scopeToggleGroup?: Scope };
const [createToggleGroupContext, createToggleGroupScope] = createContextScope(TOGGLE_GROUP_NAME, [
  createRovingFocusGroupScope,
]);
const useRovingFocusGroupScope = createRovingFocusGroupScope();

interface ToggleGroupSingleProps extends ToggleGroupImplSingleProps {
  type: typeof ToggleGroupType.Single;
}
interface ToggleGroupMultipleProps extends ToggleGroupImplMultipleProps {
  type: typeof ToggleGroupType.Multiple;
}

function ToggleGroup(props: ToggleGroupSingleProps | ToggleGroupMultipleProps) {
  const { ref: forwardedRef, type, ...toggleGroupProps } = props;

  if (type === ToggleGroupType.Single) {
    const singleProps = toggleGroupProps as ToggleGroupImplSingleProps;
    return <ToggleGroupImplSingle role="radiogroup" {...singleProps} ref={forwardedRef} />;
  }
  if (type === ToggleGroupType.Multiple) {
    const multipleProps = toggleGroupProps as ToggleGroupImplMultipleProps;
    return <ToggleGroupImplMultiple role="toolbar" {...multipleProps} ref={forwardedRef} />;
  }
}

/* -----------------------------------------------------------------------------------------------*/

type ToggleGroupValueContextValue = {
  type: ToggleGroupType;
  value: string[];
  onItemActivate(value: string): void;
  onItemDeactivate(value: string): void;
};

const [ToggleGroupValueProvider, useToggleGroupValueContext] =
  createToggleGroupContext<ToggleGroupValueContextValue>(TOGGLE_GROUP_NAME);

interface ToggleGroupImplSingleProps extends ToggleGroupImplProps {
  value?: string;
  defaultValue?: string;
  onValueChange?(value: string): void;
}

function ToggleGroupImplSingle(props: ScopedProps<ToggleGroupImplSingleProps>) {
  const { ref: forwardedRef, value: valueProp, defaultValue, onValueChange, ...toggleGroupSingleProps } = props;

  const [value, setValue] = useControllableState({
    prop: valueProp,
    defaultProp: defaultValue ?? '',
    onChange: onValueChange,
  });

  return (
    <ToggleGroupValueProvider
      scope={props.__scopeToggleGroup}
      type={ToggleGroupType.Single}
      value={useMemo(() => (value ? [value] : []), [value])}
      onItemActivate={setValue}
      onItemDeactivate={useCallback(() => setValue(''), [setValue])}
    >
      <ToggleGroupImpl {...toggleGroupSingleProps} ref={forwardedRef} />
    </ToggleGroupValueProvider>
  );
}

interface ToggleGroupImplMultipleProps extends ToggleGroupImplProps {
  value?: string[];
  defaultValue?: string[];
  onValueChange?(value: string[]): void;
}

function ToggleGroupImplMultiple(props: ScopedProps<ToggleGroupImplMultipleProps>) {
  const { ref: forwardedRef, value: valueProp, defaultValue, onValueChange, ...toggleGroupMultipleProps } = props;

  const [value, setValue] = useControllableState({
    prop: valueProp,
    defaultProp: defaultValue ?? [],
    onChange: onValueChange,
  });

  const handleButtonActivate = useCallback(
    (itemValue: string) => setValue((prevValue) => [...prevValue, itemValue]),
    [setValue],
  );

  const handleButtonDeactivate = useCallback(
    (itemValue: string) => setValue((prevValue) => prevValue.filter((value) => value !== itemValue)),
    [setValue],
  );

  return (
    <ToggleGroupValueProvider
      scope={props.__scopeToggleGroup}
      type={ToggleGroupType.Multiple}
      value={value}
      onItemActivate={handleButtonActivate}
      onItemDeactivate={handleButtonDeactivate}
    >
      <ToggleGroupImpl {...toggleGroupMultipleProps} ref={forwardedRef} />
    </ToggleGroupValueProvider>
  );
}

/* -----------------------------------------------------------------------------------------------*/

type ToggleGroupContextValue = { rovingFocus: boolean; disabled: boolean };

const [ToggleGroupContext, useToggleGroupContext] =
  createToggleGroupContext<ToggleGroupContextValue>(TOGGLE_GROUP_NAME);

type PrimitiveDivProps = ComponentPropsWithRef<typeof Primitive.div>;
interface ToggleGroupImplProps extends PrimitiveDivProps {
  disabled?: boolean;
  rovingFocus?: boolean;
  loop?: RovingFocusGroupProps['loop'];
  orientation?: RovingFocusGroupProps['orientation'];
  dir?: RovingFocusGroupProps['dir'];
}

function ToggleGroupImpl(props: ScopedProps<ToggleGroupImplProps>) {
  const {
    __scopeToggleGroup,
    ref: forwardedRef,
    disabled = false,
    rovingFocus = true,
    orientation,
    dir,
    loop = true,
    ...toggleGroupProps
  } = props;
  const rovingFocusGroupScope = useRovingFocusGroupScope(__scopeToggleGroup);

  return (
    <ToggleGroupContext scope={__scopeToggleGroup} rovingFocus={rovingFocus} disabled={disabled}>
      {rovingFocus ? (
        <RovingFocusGroup.Root asChild {...rovingFocusGroupScope}>
          <Primitive.div dir={dir} {...toggleGroupProps} ref={forwardedRef} />
        </RovingFocusGroup.Root>
      ) : (
        <Primitive.div dir={dir} {...toggleGroupProps} ref={forwardedRef} />
      )}
    </ToggleGroupContext>
  );
}

/* -------------------------------------------------------------------------------------------------
 * ToggleGroupItem
 * -----------------------------------------------------------------------------------------------*/

const ITEM_NAME = 'ToggleGroupItem';

interface ToggleGroupItemProps extends Omit<ToggleGroupItemImplProps, 'pressed'> {}

function ToggleGroupItem(props: ScopedProps<ToggleGroupItemProps>) {
  const valueContext = useToggleGroupValueContext(ITEM_NAME, props.__scopeToggleGroup);
  const context = useToggleGroupContext(ITEM_NAME, props.__scopeToggleGroup);
  const rovingFocusGroupScope = useRovingFocusGroupScope(props.__scopeToggleGroup);
  const pressed = valueContext.value.includes(props.value);
  const disabled = context.disabled || props.disabled;
  const commonProps = { ...props, pressed, disabled };
  const ref = useRef<HTMLDivElement>(null);

  return context.rovingFocus ? (
    <RovingFocusGroup.Item asChild {...rovingFocusGroupScope} focusable={!disabled} active={pressed} ref={ref}>
      <ToggleGroupItemImpl {...commonProps} ref={props.ref} />
    </RovingFocusGroup.Item>
  ) : (
    <ToggleGroupItemImpl {...commonProps} ref={props.ref} />
  );
}

type ToggleProps = ComponentPropsWithRef<typeof TogglePrimitive.Root>;
interface ToggleGroupItemImplProps extends Omit<ToggleProps, 'defaultPressed' | 'onPressedChange'> {
  value: string;
}

function ToggleGroupItemImpl(props: ScopedProps<ToggleGroupItemImplProps>) {
  const { __scopeToggleGroup, ref: forwardedRef, value, ...itemProps } = props;
  const valueContext = useToggleGroupValueContext(ITEM_NAME, __scopeToggleGroup);
  const singleProps = { role: 'radio', 'aria-checked': props.pressed, 'aria-pressed': undefined };
  const typeProps = valueContext.type === ToggleGroupType.Single ? singleProps : undefined;
  return (
    <TogglePrimitive.Root
      {...typeProps}
      {...itemProps}
      ref={forwardedRef}
      onPressedChange={(pressed) => {
        if (pressed) {
          valueContext.onItemActivate(value);
        } else {
          valueContext.onItemDeactivate(value);
        }
      }}
    />
  );
}

/* -----------------------------------------------------------------------------------------------*/

export {
  createToggleGroupScope,
  //
  ToggleGroup,
  ToggleGroupItem,
  //
  ToggleGroup as Root,
  ToggleGroupItem as Item,
};
export type { ToggleGroupSingleProps, ToggleGroupMultipleProps, ToggleGroupItemProps };
