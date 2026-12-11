import { useCallback, useId, useMemo, type ComponentPropsWithRef, type ComponentRef } from 'react';
import { createContextScope, type Scope } from '@/hooks/create-context';
import { Primitive } from '@/components/Primitive';
import { createCollection } from '../collection';
import { useControllableState } from '@/hooks/useControllableState';
import * as CollapsiblePrimitive from '../collapsible';
import { createCollapsibleScope } from '../collapsible';
import composeEventHandlers from '@/utils/copmoseEventHandlers';

const AccordionType = {
  Single: 'single',
  Multiple: 'multiple',
} as const;

const Orientation = {
  Vertical: 'vertical',
  Horizontal: 'horizontal',
} as const;

const Direction = {
  LTR: 'ltr',
  RTL: 'rtl',
};

type AccordionType = (typeof AccordionType)[keyof typeof AccordionType];
type Orientation = (typeof Orientation)[keyof typeof Orientation];
type Direction = (typeof Direction)[keyof typeof Direction];

/* -------------------------------------------------------------------------------------------------
 * Accordion
 * -----------------------------------------------------------------------------------------------*/

const ACCORDION_NAME = 'Accordion';
const ACCORDION_KEYS = ['Home', 'End', 'ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'];

const [Collection, useCollection, createCollectionScope] = createCollection<AccordionTriggerElement>(ACCORDION_NAME);

type ScopedProps<P> = P & { __scopeAccordion?: Scope };
const [createAccordionContext, createAccordionScope] = createContextScope(ACCORDION_NAME, [
  createCollectionScope,
  createCollapsibleScope,
]);
const useCollapsibleScope = createCollapsibleScope();

interface AccordionSingleProps extends AccordionImplSingleProps {
  type: typeof AccordionType.Single;
}
interface AccordionMultipleProps extends AccordionImplMultipleProps {
  type: typeof AccordionType.Multiple;
}

function Accordion(props: ScopedProps<AccordionSingleProps | AccordionMultipleProps>) {
  const { ref: forwardedRef, type, ...accordionProps } = props;
  const singleProps = accordionProps as AccordionImplSingleProps;
  const multipleProps = accordionProps as AccordionImplMultipleProps;
  return (
    <Collection.Provider scope={props.__scopeAccordion}>
      {type === AccordionType.Multiple ? (
        <AccordionImplMultiple {...multipleProps} ref={forwardedRef} />
      ) : (
        <AccordionImplSingle {...singleProps} ref={forwardedRef} />
      )}
    </Collection.Provider>
  );
}

/* -----------------------------------------------------------------------------------------------*/

type AccordionValueContextValue = {
  value: string[];
  onItemOpen(value: string): void;
  onItemClose(value: string): void;
};

const [AccordionValueProvider, useAccordionValueContext] =
  createAccordionContext<AccordionValueContextValue>(ACCORDION_NAME);

const [AccordionCollapsibleProvider, useAccordionCollapsibleContext] = createAccordionContext(ACCORDION_NAME, {
  collapsible: false,
});

interface AccordionImplSingleProps extends AccordionImplProps {
  value?: string;
  defaultValue?: string;
  onValueChange?(value: string): void;
  collapsible?: boolean;
}

function AccordionImplSingle(props: ScopedProps<AccordionImplSingleProps>) {
  const {
    __scopeAccordion,
    ref: forwardedRef,
    value: valueProp,
    defaultValue,
    onValueChange,
    collapsible = false,
    ...accordionSingleProps
  } = props;

  const [value, setValue] = useControllableState({
    prop: valueProp,
    defaultProp: defaultValue ?? '',
    onChange: onValueChange,
  });

  return (
    <AccordionValueProvider
      scope={__scopeAccordion}
      value={useMemo(() => (value ? [value] : []), [value])}
      onItemOpen={setValue}
      onItemClose={useCallback(() => collapsible && setValue(''), [collapsible, setValue])}
    >
      <AccordionCollapsibleProvider scope={props.__scopeAccordion} collapsible={collapsible}>
        <AccordionImpl {...accordionSingleProps} ref={forwardedRef} />
      </AccordionCollapsibleProvider>
    </AccordionValueProvider>
  );
}

/* -----------------------------------------------------------------------------------------------*/

interface AccordionImplMultipleProps extends AccordionImplProps {
  value?: string[];
  defaultValue?: string[];
  onValueChange?(value: string[]): void;
}

function AccordionImplMultiple(props: ScopedProps<AccordionImplMultipleProps>) {
  const {
    __scopeAccordion,
    ref: forwardedRef,
    value: valueProp,
    defaultValue,
    onValueChange,
    ...accordionMultipleProps
  } = props;

  const [value, setValue] = useControllableState({
    prop: valueProp,
    defaultProp: defaultValue ?? [],
    onChange: onValueChange,
  });

  const handleItemOpen = useCallback(
    (itemValue: string) => setValue((prevValue) => [...prevValue, itemValue]),
    [setValue],
  );

  const handleItemClose = useCallback(
    (itemValue: string) => setValue((prevValue) => prevValue.filter((value) => value !== itemValue)),
    [setValue],
  );

  return (
    <AccordionValueProvider
      scope={__scopeAccordion}
      value={value}
      onItemOpen={handleItemOpen}
      onItemClose={handleItemClose}
    >
      <AccordionCollapsibleProvider scope={props.__scopeAccordion} collapsible={true}>
        <AccordionImpl {...accordionMultipleProps} ref={forwardedRef} />
      </AccordionCollapsibleProvider>
    </AccordionValueProvider>
  );
}

/* -----------------------------------------------------------------------------------------------*/

type AccordionImplContextValue = {
  disabled?: boolean;
  direction: AccordionImplProps['dir'];
  orientation: AccordionImplProps['orientation'];
};

const [AccordionImplProvider, useAccordionContext] = createAccordionContext<AccordionImplContextValue>(ACCORDION_NAME);

type PrimitiveDivProps = ComponentPropsWithRef<typeof Primitive.div>;
interface AccordionImplProps extends PrimitiveDivProps {
  disabled?: boolean;
  orientation?: Orientation;
  dir?: Direction;
}

function AccordionImpl(props: ScopedProps<AccordionImplProps>) {
  const {
    __scopeAccordion,
    ref: forwardedRef,
    disabled,
    dir,
    orientation = Orientation.Vertical,
    ...accordionProps
  } = props;
  const getItems = useCollection(__scopeAccordion);

  const handleKeyDown = composeEventHandlers(props.onKeyDown, (event) => {
    if (!ACCORDION_KEYS.includes(event.key)) return;
    const target = event.target as HTMLElement;
    const triggerCollection = getItems().filter((item) => !item.ref.current?.disabled);
    const triggerIndex = triggerCollection.findIndex((item) => item.ref.current === target);
    const triggerCount = triggerCollection.length;
    const isDirectionLTR = dir === Direction.LTR;

    if (triggerIndex === -1) return;

    event.preventDefault();

    let nextIndex = triggerIndex;
    const homeIndex = 0;
    const endIndex = triggerCount - 1;

    const moveNext = () => {
      nextIndex = triggerIndex + 1;
      if (nextIndex > endIndex) {
        nextIndex = homeIndex;
      }
    };

    const movePrev = () => {
      nextIndex = triggerIndex - 1;
      if (nextIndex < homeIndex) {
        nextIndex = endIndex;
      }
    };

    switch (event.key) {
      case 'Home':
        nextIndex = homeIndex;
        break;
      case 'End':
        nextIndex = endIndex;
        break;
      case 'ArrowRight':
        if (orientation === Orientation.Horizontal) {
          if (isDirectionLTR) {
            moveNext();
          } else {
            movePrev();
          }
        }
        break;
      case 'ArrowDown':
        if (orientation === Orientation.Vertical) {
          moveNext();
        }
        break;
      case 'ArrowLeft':
        if (orientation === Orientation.Horizontal) {
          if (isDirectionLTR) {
            movePrev();
          } else {
            moveNext();
          }
        }
        break;
      case 'ArrowUp':
        if (orientation === Orientation.Vertical) {
          movePrev();
        }
        break;
    }

    const clampedIndex = nextIndex % triggerCount;
    triggerCollection[clampedIndex]!.ref.current?.focus();
  });

  return (
    <AccordionImplProvider scope={__scopeAccordion} disabled={disabled} direction={dir} orientation={orientation}>
      <Collection.Slot scope={__scopeAccordion}>
        <Primitive.div
          {...accordionProps}
          data-orientation={orientation}
          ref={forwardedRef}
          onKeyDown={disabled ? undefined : handleKeyDown}
        />
      </Collection.Slot>
    </AccordionImplProvider>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Accordion Item
 * -----------------------------------------------------------------------------------------------*/

const ITEM_NAME = 'AccordionItem';

type AccordionItemContextValue = { open?: boolean; disabled?: boolean; triggerId: string };
const [AccordionItemProvider, useAccordionItemContext] = createAccordionContext<AccordionItemContextValue>(ITEM_NAME);

type CollapsibleProps = ComponentPropsWithRef<typeof CollapsiblePrimitive.Root>;
interface AccordionItemProps extends Omit<CollapsibleProps, 'open' | 'defaultOpen' | 'onOpenChange'> {
  disabled?: boolean;
  value: string;
}

function AccordionItem(props: ScopedProps<AccordionItemProps>) {
  const { __scopeAccordion, ref: forwardedRef, value, ...accordionItemProps } = props;
  const accordionContext = useAccordionContext(ITEM_NAME, __scopeAccordion);
  const valueContext = useAccordionValueContext(ITEM_NAME, __scopeAccordion);
  const collapsibleScope = useCollapsibleScope(__scopeAccordion);
  const triggerId = useId();
  const open = (value && valueContext.value.includes(value)) || false;
  const disabled = accordionContext.disabled || props.disabled;

  return (
    <AccordionItemProvider scope={__scopeAccordion} open={open} disabled={disabled} triggerId={triggerId}>
      <CollapsiblePrimitive.Root
        data-orientation={accordionContext.orientation}
        data-state={getState(open)}
        {...collapsibleScope}
        {...accordionItemProps}
        ref={forwardedRef}
        disabled={disabled}
        open={open}
        onOpenChange={(open) => {
          if (open) {
            valueContext.onItemOpen(value);
          } else {
            valueContext.onItemClose(value);
          }
        }}
      />
    </AccordionItemProvider>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Accordion Header
 * -----------------------------------------------------------------------------------------------*/

const HEADER_NAME = 'AccordionHeader';

type PrimitiveHeading3Props = ComponentPropsWithRef<typeof Primitive.h3>;
interface AccordionHeaderProps extends PrimitiveHeading3Props {}

function AccordionHeader(props: ScopedProps<AccordionHeaderProps>) {
  const { __scopeAccordion, ref: forwardedRef, ...headerProps } = props;
  const accordionContext = useAccordionContext(ACCORDION_NAME, __scopeAccordion);
  const itemContext = useAccordionItemContext(HEADER_NAME, __scopeAccordion);
  return (
    <Primitive.h3
      data-orientation={accordionContext.orientation}
      data-state={getState(itemContext.open)}
      data-disabled={itemContext.disabled ? '' : undefined}
      {...headerProps}
      ref={forwardedRef}
    />
  );
}

/* -------------------------------------------------------------------------------------------------
 * Accordion Trigger
 * -----------------------------------------------------------------------------------------------*/

const TRIGGER_NAME = 'AccordionTrigger';

type AccordionTriggerElement = ComponentRef<typeof CollapsiblePrimitive.Trigger>;
type CollapsibleTriggerProps = ComponentPropsWithRef<typeof CollapsiblePrimitive.Trigger>;
interface AccordionTriggerProps extends CollapsibleTriggerProps {}

function AccordionTrigger(props: ScopedProps<AccordionTriggerProps>) {
  const { __scopeAccordion, ref: forwardedRef, ...triggerProps } = props;
  const accordionContext = useAccordionContext(ACCORDION_NAME, __scopeAccordion);
  const itemContext = useAccordionItemContext(TRIGGER_NAME, __scopeAccordion);
  const collapsibleContext = useAccordionCollapsibleContext(TRIGGER_NAME, __scopeAccordion);
  const collapsibleScope = useCollapsibleScope(__scopeAccordion);
  return (
    <Collection.ItemSlot scope={__scopeAccordion}>
      <CollapsiblePrimitive.Trigger
        aria-disabled={(itemContext.open && !collapsibleContext.collapsible) || undefined}
        data-orientation={accordionContext.orientation}
        id={itemContext.triggerId}
        {...collapsibleScope}
        {...triggerProps}
        ref={forwardedRef}
      />
    </Collection.ItemSlot>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Accordion Content
 * -----------------------------------------------------------------------------------------------*/

const CONTENT_NAME = 'AccordionContent';

type CollapsibleContentProps = ComponentPropsWithRef<typeof CollapsiblePrimitive.Content>;
interface AccordionContentProps extends CollapsibleContentProps {}

function AccordionContent(props: ScopedProps<AccordionContentProps>) {
  const { __scopeAccordion, ref: forwardedRef, ...contentProps } = props;
  const accordionContext = useAccordionContext(ACCORDION_NAME, __scopeAccordion);
  const itemContext = useAccordionItemContext(CONTENT_NAME, __scopeAccordion);
  const collapsibleScope = useCollapsibleScope(__scopeAccordion);
  return (
    <CollapsiblePrimitive.Content
      role="region"
      aria-labelledby={itemContext.triggerId}
      data-orientation={accordionContext.orientation}
      {...collapsibleScope}
      {...contentProps}
      ref={forwardedRef}
      style={{
        '--accordion-content-height': 'var(--collapsible-content-height)',
        '--accordion-content-width': 'var(--collapsible-content-width)',
        ...props.style,
      }}
    />
  );
}

/* -----------------------------------------------------------------------------------------------*/

function getState(open?: boolean) {
  return open ? 'open' : 'closed';
}

export {
  createAccordionScope,
  //
  Accordion,
  AccordionItem,
  AccordionHeader,
  AccordionTrigger,
  AccordionContent,
  //
  Accordion as Root,
  AccordionItem as Item,
  AccordionHeader as Header,
  AccordionTrigger as Trigger,
  AccordionContent as Content,
};
export type {
  AccordionSingleProps,
  AccordionMultipleProps,
  AccordionItemProps,
  AccordionHeaderProps,
  AccordionTriggerProps,
  AccordionContentProps,
};
