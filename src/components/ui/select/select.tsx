import {
  Fragment,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type ComponentPropsWithRef,
  type ComponentRef,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from 'react';
import { createContextScope, type Scope } from '@/hooks/create-context';
import { useControllableState } from '@/hooks/useControllableState';
import * as PopperPrimitive from '../popper';
import { createPopperScope } from '../popper';
import { Primitive } from '@/components/Primitive';
import { useComposedRefs } from '@/hooks/useComposedRefs';
import { createCollection } from '../collection';
import { Portal as PortalPrimitive } from '../utils/portal';
import type { PortalProps } from '../utils/portal';
import { Presence } from '../presence';
import RemoveScroll from '../RemoveScroll/RemoveScroll';
import { FocusScope, type FocusScopeProps } from '../focus-scope';
import { DismissableLayer, type DismissableLayerProps } from '../dimissable-layer';
import { createPortal } from 'react-dom';
import { clamp } from '@/utils/number';
import composeEventHandlers from '@/utils/copmoseEventHandlers';
import { useCallbackRef } from '@/hooks/useCallbackRef';
import { useFocusGuards } from '../focus-guards';
import { VISUALLY_HIDDEN_STYLES } from '../utils/visually-hidden';

const Position = {
  ItemAligned: 'item-aligend',
  Popper: 'popper',
};

const Direction = {
  LTR: 'ltr',
  RTL: 'rtl',
} as const;

type Position = (typeof Position)[keyof typeof Position];
type Direction = (typeof Direction)[keyof typeof Direction];

const OPEN_KEYS = [' ', 'Enter', 'ArrowUp', 'ArrowDown'];
const SELECTION_KEYS = [' ', 'Enter'];

/* -------------------------------------------------------------------------------------------------
 * Select Provider
 * -----------------------------------------------------------------------------------------------*/

const SELECT_NAME = 'Select';

type ItemData = { value: string; disabled: boolean; textValue: string };
const [Collection, useCollection, createCollectionScope] = createCollection<SelectItemElement, ItemData>(SELECT_NAME);

type ScopedProps<P> = P & { __scopeSelect?: Scope };
const [createSelectContext, createSelectScope] = createContextScope(SELECT_NAME, [
  createCollectionScope,
  createPopperScope,
]);
const usePopperScope = createPopperScope();

type SelectContextValue = {
  trigger: SelectTriggerElement | null;
  onTriggerChange(node: SelectTriggerElement | null): void;
  valueNode: SelectValueElement | null;
  onValueNodeChange(node: SelectValueElement): void;
  valueNodeHasChildren: boolean;
  onValueNodeHasChildrenChange(hasChildren: boolean): void;
  contentId: string;
  value: string | undefined;
  onValueChange(value: string): void;
  open: boolean;
  required?: boolean;
  onOpenChange(open: boolean): void;
  dir: SelectProps['dir'];
  triggerPointerDownPosRef: React.MutableRefObject<{ x: number; y: number } | null>;
  disabled?: boolean;
  name?: string;
  autoComplete?: string;
  form?: string;
  nativeOptions: Set<NativeOption>;
  nativeSelectKey: string;
  isFormControl: boolean;
};

const [SelectProviderImpl, useSelectContext] = createSelectContext<SelectContextValue>(SELECT_NAME);

type NativeOption = ReactElement<ComponentProps<'option'>>;

type SelectNativeOptionsContextValue = {
  onNativeOptionAdd(option: NativeOption): void;
  onNativeOptionRemove(option: NativeOption): void;
};
const [SelectNativeOptionsProvider, useSelectNativeOptionsContext] =
  createSelectContext<SelectNativeOptionsContextValue>(SELECT_NAME);

export interface SelectSharedProps {
  children?: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?(open: boolean): void;
  dir?: Direction;
  name?: string;
  autoComplete?: string;
  disabled?: boolean;
  required?: boolean;
  form?: string;
}

interface SelectProviderProps extends SelectSharedProps {
  value?: string;
  defaultValue?: string;
  onValueChange?(value: string): void;
}

function SelectProvider(props: ScopedProps<SelectProviderProps>) {
  const {
    __scopeSelect,
    children,
    open: openProp,
    defaultOpen,
    onOpenChange,
    value: valueProp,
    defaultValue,
    onValueChange,
    dir,
    name,
    autoComplete,
    disabled,
    required,
    form,
    // @ts-expect-error
    internal_do_not_use_render,
  } = props;
  const popperScope = usePopperScope(__scopeSelect);
  const [trigger, setTrigger] = useState<SelectTriggerElement | null>(null);
  const [valueNode, setValueNode] = useState<SelectValueElement | null>(null);
  const [valueNodeHasChildren, setValueNodeHasChildren] = useState(false);
  const [open, setOpen] = useControllableState({
    prop: openProp,
    defaultProp: defaultOpen ?? false,
    onChange: onOpenChange,
  });
  const [value, setValue] = useControllableState({
    prop: valueProp,
    defaultProp: defaultValue,
    onChange: onValueChange as any,
  });
  const triggerPointerDownPosRef = useRef<{ x: number; y: number }>(null);

  // SSR 환경에서 JS 없이도 폼 제출이 가능하도록 기본적으로 Hidden input을 생성하기 위함
  const isFormControl = trigger ? !!form || !!trigger.closest('form') : true;
  const [nativeOptionsSet, setNativeOptionsSet] = useState(new Set<NativeOption>());
  const contentId = useId();

  const nativeSelectKey = Array.from(nativeOptionsSet)
    .map((option) => option.props.value)
    .join(';');

  const handleNativeOptionAdd = useCallback((option: NativeOption) => {
    setNativeOptionsSet((prev) => new Set(prev).add(option));
  }, []);
  const handleNativeOptionRemove = useCallback((option: NativeOption) => {
    setNativeOptionsSet((prev) => {
      const optionsSet = new Set(prev);
      optionsSet.delete(option);
      return optionsSet;
    });
  }, []);

  const context = {
    required,
    trigger,
    onTriggerChange: setTrigger,
    valueNode,
    onValueNodeChange: setValueNode,
    valueNodeHasChildren,
    onValueNodeHasChildrenChange: setValueNodeHasChildren,
    contentId,
    open,
    onOpenChange: setOpen,
    value,
    onValueChange: setValue,
    dir,
    triggerPointerDownPosRef,
    disabled,
    name,
    autoComplete,
    form,
    nativeOptions: nativeOptionsSet,
    nativeSelectKey,
    isFormControl,
  };
  return (
    <PopperPrimitive.Root {...popperScope}>
      <SelectProviderImpl scope={__scopeSelect} {...context}>
        <Collection.Provider scope={__scopeSelect}>
          <SelectNativeOptionsProvider
            scope={__scopeSelect}
            onNativeOptionAdd={handleNativeOptionAdd}
            onNativeOptionRemove={handleNativeOptionRemove}
          >
            {isFunction(internal_do_not_use_render) ? internal_do_not_use_render(context) : children}
          </SelectNativeOptionsProvider>
        </Collection.Provider>
      </SelectProviderImpl>
    </PopperPrimitive.Root>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Select
 * -----------------------------------------------------------------------------------------------*/

type SelectProps = SelectSharedProps & {
  value?: string;
  defaultValue?: string;
  onValueChange?(value: string): void;
};

function Select(props: ScopedProps<SelectProps>) {
  const { __scopeSelect, children, ...providerProps } = props;
  return (
    <SelectProvider
      __scopeSelect={__scopeSelect}
      {...providerProps}
      // @ts-expect-error
      internal_do_not_use_render={({ isFormControl }: SelectContextValue) => (
        <>
          {children}
          {isFormControl ? <SelectBubbleInput __scopeSelect={__scopeSelect} /> : null}
        </>
      )}
    />
  );
}

/* -------------------------------------------------------------------------------------------------
 * Select Trigger
 * -----------------------------------------------------------------------------------------------*/

const TRIGGER_NAME = 'SelectTrigger';

type SelectTriggerElement = ComponentRef<typeof Primitive.button>;
type PrimitiveButtonProps = ComponentPropsWithRef<typeof Primitive.button>;
interface SelectTriggerProps extends PrimitiveButtonProps {}

function SelectTrigger(props: ScopedProps<SelectTriggerProps>) {
  const { __scopeSelect, ref: forwardedRef, disabled = false, ...triggerProps } = props;
  const popperScope = usePopperScope(__scopeSelect);
  const context = useSelectContext(TRIGGER_NAME, __scopeSelect);
  const isDisabled = context.disabled || disabled;
  const composedRef = useComposedRefs(forwardedRef, context.onTriggerChange);
  const getItems = useCollection(__scopeSelect);
  const pointerTypeRef = useRef<PointerEvent['pointerType']>('touch');

  const [searchRef, handleTypeaheadSearch, resetTypeahead] = useTypeaheadSearch((search) => {
    const enabledItems = getItems().filter((item) => !item.disabled);
    const currentItem = enabledItems.find((item) => item.value === context.value);
    const nextItem = findNextItem(enabledItems, search, currentItem);
    if (nextItem !== undefined) {
      context.onValueChange(nextItem.value);
    }
  });

  const handleOpen = (pointerEvent?: React.MouseEvent | React.PointerEvent) => {
    if (!isDisabled) {
      context.onOpenChange(true);
      resetTypeahead();
    }

    if (pointerEvent) {
      context.triggerPointerDownPosRef.current = {
        x: Math.round(pointerEvent.pageX),
        y: Math.round(pointerEvent.pageY),
      };
    }
  };

  return (
    <PopperPrimitive.Anchor asChild {...popperScope}>
      <Primitive.button
        type="button"
        role="combobox"
        dir={context.dir}
        data-state={context.open ? 'open' : 'closed'}
        disabled={isDisabled}
        data-disabled={isDisabled ? '' : undefined}
        data-placeholder={shouldShowPlaceholder(context.value) ? '' : undefined}
        {...triggerProps}
        ref={composedRef}
        onClick={composeEventHandlers(triggerProps.onClick, (event) => {
          event.currentTarget.focus();

          // mouse 환경은 PointerDown단계에서 빠르게 열린다 (중복 실행 방지)
          if (pointerTypeRef.current !== 'mouse') {
            handleOpen(event);
          }
        })}
        onPointerDown={composeEventHandlers(triggerProps.onPointerDown, (event) => {
          pointerTypeRef.current = event.pointerType;
          const target = event.target as HTMLElement;
          if (target.hasPointerCapture(event.pointerId)) {
            target.releasePointerCapture(event.pointerId);
          }

          if (event.button === 0 && event.ctrlKey === false && event.pointerType === 'mouse') {
            handleOpen(event);
            event.preventDefault();
          }
        })}
        onKeyDown={composeEventHandlers(triggerProps.onKeyDown, (event) => {
          const isTypingAhead = searchRef.current !== '';
          const isModifierKey = event.ctrlKey || event.altKey || event.metaKey;
          if (!isModifierKey && event.key.length === 1) handleTypeaheadSearch(event.key);
          if (isTypingAhead && event.key === ' ') return;
          if (OPEN_KEYS.includes(event.key)) {
            handleOpen();
            event.preventDefault();
          }
        })}
      />
    </PopperPrimitive.Anchor>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Select Value
 * -----------------------------------------------------------------------------------------------*/

const VALUE_NAME = 'SelectValue';

type SelectValueElement = ComponentRef<typeof Primitive.span>;
type PrimitiveSpanProps = ComponentPropsWithRef<typeof Primitive.span>;
interface SelectValueProps extends Omit<PrimitiveSpanProps, 'placeholder'> {
  placeholder?: ReactNode;
}

function SelectValue(props: ScopedProps<SelectValueProps>) {
  const { __scopeSelect, ref: forwardedRef, style, children, placeholder = '', ...valueProps } = props;
  const context = useSelectContext(VALUE_NAME, __scopeSelect);
  const { onValueNodeHasChildrenChange } = context;
  const hasChildren = children !== undefined;
  const composedRefs = useComposedRefs(forwardedRef, context.onValueNodeChange);

  useLayoutEffect(() => {
    onValueNodeHasChildrenChange(hasChildren);
  }, [onValueNodeHasChildrenChange, hasChildren]);

  const showPlaceholder = shouldShowPlaceholder(context.value);

  return (
    <Primitive.span
      {...valueProps}
      asChild={showPlaceholder ? false : valueProps.asChild}
      ref={composedRefs}
      style={{ pointerEvents: 'none' }}
    >
      <Fragment key={showPlaceholder ? 'placeholder' : 'value'}>{showPlaceholder ? placeholder : children}</Fragment>
    </Primitive.span>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Select Icon
 * -----------------------------------------------------------------------------------------------*/

interface SelectIconProps extends PrimitiveSpanProps {}

function SelectIcon(props: ScopedProps<SelectIconProps>) {
  const { __scopeSelect, ref: forwardedRef, children, ...iconProps } = props;
  return (
    <Primitive.span aria-hidden {...iconProps} ref={forwardedRef}>
      {children || '▼'}
    </Primitive.span>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Select Portal
 * -----------------------------------------------------------------------------------------------*/

const PORTAL_NAME = 'SelecttPortal';

type PortalContextValue = { forceMount?: true };
const [PortalProvider, usePortalContext] = createSelectContext<PortalContextValue>(PORTAL_NAME, {
  forceMount: undefined,
});

interface SelectPortalProps {
  children?: ReactNode;
  container?: PortalProps['container'];
  forceMount?: true;
}

function SelectPortal(props: ScopedProps<SelectPortalProps>) {
  const { __scopeSelect, forceMount, ...portalProps } = props;
  return (
    <PortalProvider scope={props.__scopeSelect} forceMount={forceMount}>
      <PortalPrimitive asChild {...portalProps} />
    </PortalProvider>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Select Content
 * -----------------------------------------------------------------------------------------------*/

const CONTENT_NAME = 'SelectContent';

type SelectContentElement = SelectContentImplElement;
interface SelectContentProps extends SelectContentImplProps {
  forceMount?: true;
}

function SelectContent(props: ScopedProps<SelectContentProps>) {
  const portalContext = usePortalContext(CONTENT_NAME, props.__scopeSelect);
  const { ref: forwardedRef, forceMount = portalContext.forceMount, ...contentProps } = props;
  const context = useSelectContext(CONTENT_NAME, props.__scopeSelect);
  const [fragment, setFragment] = useState<DocumentFragment>();

  useLayoutEffect(() => {
    setFragment(new DocumentFragment());
  }, []);

  return (
    <Presence present={forceMount || context.open}>
      {({ present }) =>
        present ? (
          <SelectContentImpl {...contentProps} ref={forwardedRef} />
        ) : (
          <SelectContentFragment {...contentProps} fragment={fragment} />
        )
      }
    </Presence>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Select ContentFragment
 * -----------------------------------------------------------------------------------------------*/

interface SelectContentFragmentProps extends SelectContentImplProps {
  fragment?: DocumentFragment;
}

function SelectContentFragment(props: ScopedProps<SelectContentFragmentProps>) {
  const { __scopeSelect, ref: forwardedRef, children, fragment } = props;
  if (!fragment) return null;
  return createPortal(
    <SelectContentProvider scope={__scopeSelect}>
      <Collection.Slot scope={__scopeSelect}>
        <div ref={forwardedRef}>{children}</div>
      </Collection.Slot>
    </SelectContentProvider>,
    fragment,
  );
}

/* -------------------------------------------------------------------------------------------------
 * Select ContentImpl
 * -----------------------------------------------------------------------------------------------*/

const CONTENT_MARGIN = 10;

type SelectContentContextValue = {
  content?: SelectContentElement | null;
  viewport?: SelectViewportElement | null;
  onViewportChange?: (node: SelectViewportElement | null) => void;
  itemRefCallback?: (node: SelectItemElement | null, value: string, disabled: boolean) => void;
  selectedItem?: SelectItemElement | null;
  onItemLeave?: () => void;
  itemTextRefCallback?: (node: SelectItemTextElement | null, value: string, disabled: boolean) => void;
  focusSelectedItem?: () => void;
  selectedItemText?: SelectItemTextElement | null;
  position?: SelectContentProps['position'];
  isPositioned?: boolean;
  searchRef?: RefObject<string>;
};

const [SelectContentProvider, useSelectContentContext] = createSelectContext<SelectContentContextValue>(CONTENT_NAME);

type SelectContentImplElement = SelectPopperPositionElement | SelectItemAlignedPositionElement;

type SelectPopperPrivateProps = { onPlaced?: PopperContentProps['onPlaced'] };

interface SelectContentImplProps
  extends
    Omit<SelectPopperPositionProps, keyof SelectPopperPrivateProps>,
    Omit<SelectItemAlignedPositionProps, keyof SelectPopperPrivateProps> {
  onCloseAutoFocus?: FocusScopeProps['onUnmountAutoFocus'];
  onEscapeKeyDown?: DismissableLayerProps['onEscapeKeyDown'];
  onPointerDownOutside?: DismissableLayerProps['onPointerDownOutside'];
  position?: Position;
}

function SelectContentImpl(props: ScopedProps<SelectContentImplProps>) {
  const {
    __scopeSelect,
    ref: forwardedRef,
    position = Position.ItemAligned,
    onCloseAutoFocus,
    onEscapeKeyDown,
    onPointerDownOutside,
    //
    // PopperContent props
    side,
    sideOffset,
    align,
    alignOffset,
    arrowPadding,
    collisionBoundary,
    collisionPadding,
    sticky,
    hideWhenDetached,
    avoidCollisions,
    //
    ...contentProps
  } = props;
  const context = useSelectContext(CONTENT_NAME, __scopeSelect);
  const [content, setContent] = useState<SelectContentImplElement | null>(null);
  const [viewport, setViewport] = useState<SelectViewportElement | null>(null);
  const composedRefs = useComposedRefs(forwardedRef, setContent);
  const [selectedItem, setSelectedItem] = useState<SelectItemElement | null>(null);
  const [selectedItemText, setSelectedItemText] = useState<SelectItemTextElement | null>(null);
  const getItems = useCollection(__scopeSelect);
  const [isPositioned, setIsPositioned] = useState(false);
  const firstValidItemFoundRef = useRef(false);

  useFocusGuards();

  const focusFirst = useCallback(
    (candidates: Array<HTMLElement | null>) => {
      const [firstItem, ...restItems] = getItems().map((item) => item.ref.current);
      const [lastItem] = restItems.slice(-1);

      const PREVIOUSLY_FOCUSED_ELEMENT = document.activeElement;
      for (const candidate of candidates) {
        if (candidate === PREVIOUSLY_FOCUSED_ELEMENT) return;
        candidate?.scrollIntoView({ block: 'nearest' });
        if (candidate === firstItem && viewport) viewport.scrollTop = 0;
        if (candidate === lastItem && viewport) viewport.scrollTop = viewport.scrollHeight;
        candidate?.focus();
        if (document.activeElement !== PREVIOUSLY_FOCUSED_ELEMENT) return;
      }
    },
    [getItems, viewport],
  );

  const focusSelectedItem = useCallback(() => focusFirst([selectedItem, content]), [focusFirst, selectedItem, content]);

  useEffect(() => {
    if (isPositioned) {
      focusSelectedItem();
    }
  }, [isPositioned, focusSelectedItem]);

  const { onOpenChange, triggerPointerDownPosRef } = context;
  useEffect(() => {
    if (content) {
      let pointerMoveDelta = { x: 0, y: 0 };

      const handlePointerMove = (event: PointerEvent) => {
        pointerMoveDelta = {
          x: Math.abs(Math.round(event.pageX) - (triggerPointerDownPosRef.current?.x ?? 0)),
          y: Math.abs(Math.round(event.pageY) - (triggerPointerDownPosRef.current?.y ?? 0)),
        };
      };
      const handlePointerUp = (event: PointerEvent) => {
        if (pointerMoveDelta.x <= 10 && pointerMoveDelta.y <= 10) {
          event.preventDefault();
        } else {
          if (!event.composedPath().includes(content)) {
            onOpenChange(false);
          }
        }
        document.removeEventListener('pointermove', handlePointerMove);
        triggerPointerDownPosRef.current = null;
      };

      if (triggerPointerDownPosRef.current !== null) {
        document.addEventListener('pointermove', handlePointerMove);
        document.addEventListener('pointerup', handlePointerUp, { capture: true, once: true });
      }

      return () => {
        document.removeEventListener('pointermove', handlePointerMove);
        document.removeEventListener('pointerup', handlePointerUp, { capture: true });
      };
    }
  }, [content, onOpenChange, triggerPointerDownPosRef]);

  const itemRefCallback = useCallback(
    (node: SelectItemElement | null, value: string, disabled: boolean) => {
      const isFirstValidItem = !firstValidItemFoundRef.current && !disabled;
      const isSelectedItem = context.value !== undefined && context.value === value;
      if (isSelectedItem || isFirstValidItem) {
        setSelectedItem(node);
        if (isFirstValidItem) firstValidItemFoundRef.current = true;
      }
    },
    [context.value],
  );
  const handleItemLeave = useCallback(() => content?.focus(), [content]);
  const itemTextRefCallback = useCallback(
    (node: SelectItemTextElement | null, value: string, disabled: boolean) => {
      const isFirstValidItem = !firstValidItemFoundRef.current && !disabled;
      const isSelectedItem = context.value !== undefined && context.value === value;
      if (isSelectedItem || isFirstValidItem) {
        setSelectedItemText(node);
      }
    },
    [context.value],
  );

  const SelectPosition = position === Position.Popper ? SelectPopperPosition : SelectItemAlignedPosition;
  const popperContentProps =
    SelectPosition === SelectPopperPosition
      ? {
          side,
          sideOffset,
          align,
          alignOffset,
          arrowPadding,
          collisionBoundary,
          collisionPadding,
          sticky,
          hideWhenDetached,
          avoidCollisions,
        }
      : {};
  return (
    <SelectContentProvider
      scope={__scopeSelect}
      content={content}
      viewport={viewport}
      onViewportChange={setViewport}
      itemRefCallback={itemRefCallback}
      selectedItem={selectedItem}
      onItemLeave={handleItemLeave}
      itemTextRefCallback={itemTextRefCallback}
      focusSelectedItem={focusSelectedItem}
      selectedItemText={selectedItemText}
      position={position}
      isPositioned={isPositioned}
    >
      <RemoveScroll asChild allowPinchZoom>
        <FocusScope
          asChild
          trapped={context.open}
          onMountAutoFocus={(event) => {
            event.preventDefault();
          }}
          onUnmountAutoFocus={composeEventHandlers(onCloseAutoFocus, (event) => {
            context.trigger?.focus({ preventScroll: true });
            event.preventDefault();
          })}
        >
          <DismissableLayer
            asChild
            disableOutsidePointerEvents
            onEscapeKeyDown={onEscapeKeyDown}
            onPointerDownOutside={onPointerDownOutside}
            onDismiss={() => context.onOpenChange(false)}
          >
            <SelectPosition
              role="listbox"
              data-state={context.open ? 'open' : 'closed'}
              {...contentProps}
              {...popperContentProps}
              onPlaced={() => setIsPositioned(true)}
              ref={composedRefs}
              style={{ display: 'flex', flexDirection: 'column', outline: 'none', ...contentProps.style }}
            />
          </DismissableLayer>
        </FocusScope>
      </RemoveScroll>
    </SelectContentProvider>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Select ItemAlignedPosition
 * -----------------------------------------------------------------------------------------------*/

type SelectItemAlignedPositionElement = ComponentRef<typeof Primitive.div>;
interface SelectItemAlignedPositionProps extends PrimitiveDivProps, SelectPopperPrivateProps {}

function SelectItemAlignedPosition(props: ScopedProps<SelectItemAlignedPositionProps>) {
  const { __scopeSelect, ref: forwardedRef, onPlaced, ...popperProps } = props;
  const context = useSelectContext(CONTENT_NAME, __scopeSelect);
  const contentContext = useSelectContentContext(CONTENT_NAME, __scopeSelect);
  const [contentWrapper, setContentWrapper] = useState<HTMLDivElement | null>(null);
  const [content, setContent] = useState<SelectItemAlignedPositionElement | null>(null);
  const composedRefs = useComposedRefs(forwardedRef, setContent);
  const getItems = useCollection(__scopeSelect);
  const shouldExpandOnScrollRef = useRef(false);
  const shouldRepositionRef = useRef(true);

  const { viewport, selectedItem, selectedItemText, focusSelectedItem } = contentContext;
  const position = useCallback(() => {
    if (
      context.trigger &&
      context.valueNode &&
      contentWrapper &&
      content &&
      viewport &&
      selectedItem &&
      selectedItemText
    ) {
      const triggerRect = context.trigger.getBoundingClientRect();

      // -----------------------------------------------------------------------------------------
      //  Horizontal positioning
      // -----------------------------------------------------------------------------------------
      const contentRect = content.getBoundingClientRect();
      const valueNodeRect = context.valueNode.getBoundingClientRect();
      const itemTextRect = selectedItemText.getBoundingClientRect();

      if (context.dir !== Direction.RTL) {
        const itemTextOffset = itemTextRect.left - contentRect.left;
        const left = valueNodeRect.left - itemTextOffset;
        const leftDelta = triggerRect.left - left;
        const minContentWidth = triggerRect.width + leftDelta;
        const contentWidth = Math.max(minContentWidth, contentRect.width);
        const rightEdge = window.innerWidth - CONTENT_MARGIN;
        const clampedLeft = clamp(left, [CONTENT_MARGIN, Math.max(CONTENT_MARGIN, rightEdge - contentWidth)]);

        contentWrapper.style.minWidth = minContentWidth + 'px';
        contentWrapper.style.left = clampedLeft + 'px';
      } else {
        const itemTextOffset = contentRect.right - itemTextRect.right;
        const right = window.innerWidth - valueNodeRect.right - itemTextOffset;
        const rightDelta = window.innerWidth - triggerRect.right - right;
        const minContentWidth = triggerRect.width + rightDelta;
        const contentWidth = Math.max(minContentWidth, contentRect.width);
        const leftEdge = window.innerWidth - CONTENT_MARGIN;
        const clampedRight = clamp(right, [CONTENT_MARGIN, Math.max(CONTENT_MARGIN, leftEdge - contentWidth)]);

        contentWrapper.style.minWidth = minContentWidth + 'px';
        contentWrapper.style.right = clampedRight + 'px';
      }

      // -----------------------------------------------------------------------------------------
      // Vertical positioning
      // -----------------------------------------------------------------------------------------
      const items = getItems();
      const availableHeight = window.innerHeight - CONTENT_MARGIN * 2;
      const itemsHeight = viewport.scrollHeight;

      const contentStyles = window.getComputedStyle(content);
      const contentBorderTopWidth = parseInt(contentStyles.borderTopWidth, 10);
      const contentPaddingTop = parseInt(contentStyles.paddingTop, 10);
      const contentBorderBottomWidth = parseInt(contentStyles.borderBottomWidth, 10);
      const contentPaddingBottom = parseInt(contentStyles.paddingBottom, 10);
      const fullContentHeight =
        contentBorderTopWidth + contentPaddingTop + itemsHeight + contentPaddingBottom + contentBorderBottomWidth;
      const minContentHeight = Math.min(selectedItem.offsetHeight * 5, fullContentHeight);

      const viewportStyles = window.getComputedStyle(viewport);
      const viewportPaddingTop = parseInt(viewportStyles.paddingTop, 10);
      const viewportPaddingBottom = parseInt(viewportStyles.paddingBottom, 10);

      const topEdgeToTriggerMiddle = triggerRect.top + triggerRect.height / 2 - CONTENT_MARGIN;
      const triggerMiddleToBottomEdge = availableHeight - topEdgeToTriggerMiddle;

      const selectedItemHalfHeight = selectedItem.offsetHeight / 2;
      const itemOffsetMiddle = selectedItem.offsetTop + selectedItemHalfHeight;
      const contentTopToItemMiddle = contentBorderTopWidth + contentPaddingTop + itemOffsetMiddle;
      const itemMiddleToContentBottom = fullContentHeight - contentTopToItemMiddle;

      const willAlignWithoutTopOverflow = contentTopToItemMiddle <= topEdgeToTriggerMiddle;

      if (willAlignWithoutTopOverflow) {
        const isLastItem = items.length > 0 && selectedItem === items[items.length - 1]!.ref.current;
        contentWrapper.style.bottom = 0 + 'px';
        const viewportOffsetBottom = content.clientHeight - viewport.offsetTop - viewport.offsetHeight;
        const clampedTriggerMiddleToBottomEdge = Math.max(
          triggerMiddleToBottomEdge,
          selectedItemHalfHeight +
            (isLastItem ? viewportPaddingBottom : 0) +
            viewportOffsetBottom +
            contentBorderBottomWidth,
        );
        const height = contentTopToItemMiddle + clampedTriggerMiddleToBottomEdge;
        contentWrapper.style.height = height + 'px';
      } else {
        const isFirstItem = items.length > 0 && selectedItem === items[0]!.ref.current;
        contentWrapper.style.top = 0 + 'px';
        const clampedTopEdgeToTriggerMiddle = Math.max(
          topEdgeToTriggerMiddle,
          contentBorderTopWidth + viewport.offsetTop + (isFirstItem ? viewportPaddingTop : 0) + selectedItemHalfHeight,
        );
        const height = clampedTopEdgeToTriggerMiddle + itemMiddleToContentBottom;
        contentWrapper.style.height = height + 'px';
        viewport.scrollTop = contentTopToItemMiddle - topEdgeToTriggerMiddle + viewport.offsetTop;
      }

      contentWrapper.style.margin = `${CONTENT_MARGIN}px 0`;
      contentWrapper.style.minHeight = minContentHeight + 'px';
      contentWrapper.style.maxHeight = availableHeight + 'px';

      onPlaced?.();

      requestAnimationFrame(() => (shouldExpandOnScrollRef.current = true));
    }
  }, [
    getItems,
    context.trigger,
    context.valueNode,
    contentWrapper,
    content,
    viewport,
    selectedItem,
    selectedItemText,
    context.dir,
    onPlaced,
  ]);

  useLayoutEffect(() => {
    position();
  }, [position]);

  const [contentZIndex, setContentZIndex] = useState<string>();
  useLayoutEffect(() => {
    if (content) setContentZIndex(window.getComputedStyle(content).zIndex);
  }, [content]);

  const handleScrollButtonChange = useCallback(
    (node: SelectScrollButtonImplElement | null) => {
      if (node && shouldRepositionRef.current === true) {
        position();
        focusSelectedItem?.();
        shouldRepositionRef.current = false;
      }
    },
    [position, focusSelectedItem],
  );

  return (
    <SelectViewportProvider
      scope={__scopeSelect}
      contentWrapper={contentWrapper}
      shouldExpandOnScrollRef={shouldExpandOnScrollRef}
      onScrollButtonChange={handleScrollButtonChange}
    >
      <div
        ref={setContentWrapper}
        style={{ display: 'flex', flexDirection: 'column', position: 'fixed', zIndex: contentZIndex }}
      >
        <Primitive.div
          {...popperProps}
          ref={composedRefs}
          style={{ boxSizing: 'border-box', maxHeight: '100%', ...popperProps.style }}
        />
      </div>
    </SelectViewportProvider>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Select PopperPosition
 * -----------------------------------------------------------------------------------------------*/

type SelectPopperPositionElement = ComponentRef<typeof PopperPrimitive.Content>;
type PopperContentProps = ComponentPropsWithRef<typeof PopperPrimitive.Content>;
interface SelectPopperPositionProps extends PopperContentProps, SelectPopperPrivateProps {}

function SelectPopperPosition(props: ScopedProps<SelectPopperPositionProps>) {
  const {
    __scopeSelect,
    ref: forwardedRef,
    align = 'start',
    collisionPadding = CONTENT_MARGIN,
    ...popperProps
  } = props;
  const popperScope = usePopperScope(__scopeSelect);
  return (
    <PopperPrimitive.Content
      {...popperScope}
      {...popperProps}
      ref={forwardedRef}
      align={align}
      collisionPadding={collisionPadding}
      style={{
        boxSizing: 'border-box',
        ...popperProps.style,
        ...{
          '--select-content-transform-origin': 'var(--popper-transform-origin)',
          '--select-content-available-width': 'var(--popper-available-width)',
          '--select-content-available-height': 'var(--popper-available-height)',
          '--select-trigger-width': 'var(--popper-anchor-width)',
          '--select-trigger-height': 'var(--popper-anchor-height)',
        },
      }}
    />
  );
}

/* -------------------------------------------------------------------------------------------------
 * Select Viewport
 * -----------------------------------------------------------------------------------------------*/

const VIEWPORT_NAME = 'SelectViewport';

type SelectViewportContextValue = {
  contentWrapper?: HTMLDivElement | null;
  shouldExpandOnScrollRef?: RefObject<boolean>;
  onScrollButtonChange?: (node: SelectScrollButtonImplElement | null) => void;
};

const [SelectViewportProvider, useSelectViewportContext] = createSelectContext<SelectViewportContextValue>(
  CONTENT_NAME,
  {},
);

type SelectViewportElement = ComponentRef<typeof Primitive.div>;
type PrimitiveDivProps = ComponentPropsWithRef<typeof Primitive.div>;
interface SelectViewportProps extends PrimitiveDivProps {
  nonce?: string;
}

function SelectViewport(props: ScopedProps<SelectViewportProps>) {
  const { __scopeSelect, ref: forwardedRef, ...viewportProps } = props;
  const contentContext = useSelectContentContext(VIEWPORT_NAME, __scopeSelect);
  const viewportContext = useSelectViewportContext(VIEWPORT_NAME, __scopeSelect);
  const composedRefs = useComposedRefs(forwardedRef, contentContext.onViewportChange);
  const prevScrollTopRef = useRef(0);
  return (
    <Collection.Slot scope={__scopeSelect}>
      <Primitive.div
        data-radix-select-viewport=""
        role="presentation"
        {...viewportProps}
        ref={composedRefs}
        style={{ position: 'relative', flex: 1, overflow: 'hidden auto', ...viewportProps.style }}
        onScroll={composeEventHandlers(viewportProps.onScroll, (event) => {
          const viewport = event.currentTarget;
          const { contentWrapper, shouldExpandOnScrollRef } = viewportContext;
          if (shouldExpandOnScrollRef?.current && contentWrapper) {
            const scrolledBy = Math.abs(prevScrollTopRef.current - viewport.scrollTop);
            if (scrolledBy > 0) {
              const availableHeight = window.innerHeight - CONTENT_MARGIN * 2;
              const cssMinHeight = parseFloat(contentWrapper.style.minHeight);
              const cssHeight = parseFloat(contentWrapper.style.height);
              const prevHeight = Math.max(cssMinHeight, cssHeight);

              if (prevHeight < availableHeight) {
                const nextHeight = prevHeight + scrolledBy;
                const clampedNextHeight = Math.min(availableHeight, nextHeight);
                const heightDiff = nextHeight - clampedNextHeight;

                contentWrapper.style.height = clampedNextHeight + 'px';
                if (contentWrapper.style.bottom === '0px') {
                  viewport.scrollTop = heightDiff > 0 ? heightDiff : 0;
                  contentWrapper.style.justifyContent = 'flex-end';
                }
              }
            }
          }
          prevScrollTopRef.current = viewport.scrollTop;
        })}
      />
    </Collection.Slot>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Select Group
 * -----------------------------------------------------------------------------------------------*/

const GROUP_NAME = 'SelectGroup';

type SelectGroupContextValue = { id: string };

const [SelectGroupContextProvider, useSelectGroupContext] = createSelectContext<SelectGroupContextValue>(GROUP_NAME);

interface SelectGroupProps extends PrimitiveDivProps {}

function SelectGroup(props: ScopedProps<SelectGroupProps>) {
  const { __scopeSelect, ref: forwardedRef, ...groupProps } = props;
  const groupId = useId();
  return (
    <SelectGroupContextProvider scope={__scopeSelect} id={groupId}>
      <Primitive.div role="group" {...groupProps} ref={forwardedRef} />
    </SelectGroupContextProvider>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Select Label
 * -----------------------------------------------------------------------------------------------*/

const LABEL_NAME = 'SelectLabel';

interface SelectLabelProps extends PrimitiveDivProps {}

function SelectLabel(props: ScopedProps<SelectLabelProps>) {
  const { __scopeSelect, ref: forwardedRef, ...labelProps } = props;
  const groupContext = useSelectGroupContext(LABEL_NAME, __scopeSelect);
  return <Primitive.div id={groupContext.id} {...labelProps} ref={forwardedRef} />;
}

/* -------------------------------------------------------------------------------------------------
 * Select Item
 * -----------------------------------------------------------------------------------------------*/

const ITEM_NAME = 'SelectItem';

type SelectItemContextValue = {
  value: string;
  disabled: boolean;
  textId: string;
  isSelected: boolean;
  onItemTextChange(node: SelectItemTextElement | null): void;
};

const [SelectItemContextProvider, useSelectItemContext] = createSelectContext<SelectItemContextValue>(ITEM_NAME);

type SelectItemElement = ComponentRef<typeof Primitive.div>;
interface SelectItemProps extends PrimitiveDivProps {
  value: string;
  disabled?: boolean;
  textValue?: string;
}

function SelectItem(props: ScopedProps<SelectItemProps>) {
  const { __scopeSelect, ref: forwardedRef, value, disabled = false, textValue: textValueProp, ...itemProps } = props;
  const context = useSelectContext(ITEM_NAME, __scopeSelect);
  const contentContext = useSelectContentContext(ITEM_NAME, __scopeSelect);
  const isSelected = context.value === value;
  const [textValue, setTextValue] = useState(textValueProp ?? '');
  const [isFocused, setIsFocused] = useState(false);
  const handleItemRefCallback = useCallbackRef((node: SelectItemElement | null) =>
    contentContext.itemRefCallback?.(node, value, disabled),
  );
  const composedRefs = useComposedRefs(forwardedRef, handleItemRefCallback);
  const pointerTypeRef = useRef<PointerEvent['pointerType']>('touch');

  const handleSelect = () => {
    context.onValueChange(value);
    context.onOpenChange(false);
  };

  return (
    <SelectItemContextProvider
      scope={__scopeSelect}
      value={value}
      disabled={disabled}
      textId={useId()}
      isSelected={isSelected}
      onItemTextChange={useCallback((node) => {
        setTextValue((prevTextValue) => prevTextValue || (node?.textContent ?? '').trim());
      }, [])}
    >
      <Collection.ItemSlot scope={__scopeSelect} value={value} disabled={disabled} textValue={textValue}>
        <Primitive.div
          role="option"
          data-highlighted={isFocused ? '' : undefined}
          data-state={isSelected ? 'checked' : 'unchecked'}
          data-disabled={disabled ? '' : undefined}
          // tabIndex={disabled ? undefined : -1}
          {...itemProps}
          ref={composedRefs}
          onFocus={composeEventHandlers(itemProps.onFocus, () => setIsFocused(true))}
          onBlur={composeEventHandlers(itemProps.onBlur, () => setIsFocused(false))}
          onClick={composeEventHandlers(itemProps.onClick, () => {
            if (disabled) return;

            if (pointerTypeRef.current !== 'mouse') {
              handleSelect();
            }
          })}
          onPointerUp={composeEventHandlers(itemProps.onPointerUp, () => {
            if (disabled) return;

            if (pointerTypeRef.current === 'mouse') {
              handleSelect();
            }
          })}
          onPointerDown={composeEventHandlers(itemProps.onPointerDown, (event) => {
            pointerTypeRef.current = event.pointerType;
          })}
          onPointerMove={composeEventHandlers(itemProps.onPointerMove, (event) => {
            pointerTypeRef.current = event.pointerType;
            if (disabled) {
              contentContext.onItemLeave?.();
            } else if (pointerTypeRef.current === 'mouse') {
              event.currentTarget.focus({ preventScroll: true });
            }
          })}
          onPointerLeave={composeEventHandlers(itemProps.onPointerLeave, (event) => {
            if (event.currentTarget === document.activeElement) {
              contentContext.onItemLeave?.();
            }
          })}
          onKeyDown={composeEventHandlers(itemProps.onKeyDown, (event) => {
            if (disabled || event.target !== event.currentTarget) return;
            const isTypingAhead = contentContext.searchRef?.current !== '';

            if (isTypingAhead && event.key === ' ') return;

            if (SELECTION_KEYS.includes(event.key)) {
              handleSelect();
            }

            if (event.key === ' ') {
              event.preventDefault();
            }
          })}
        />
      </Collection.ItemSlot>
    </SelectItemContextProvider>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Select ItemText
 * -----------------------------------------------------------------------------------------------*/

const ITEM_TEXT_NAME = 'SelectItemText';

type SelectItemTextElement = ComponentRef<typeof Primitive.span>;
interface SelectItemTextProps extends PrimitiveSpanProps {}

function SelectItemText(props: ScopedProps<SelectItemTextProps>) {
  const { __scopeSelect, ref: forwardedRef, ...itemTextProps } = props;
  const context = useSelectContext(ITEM_TEXT_NAME, __scopeSelect);
  const contentContext = useSelectContentContext(ITEM_TEXT_NAME, __scopeSelect);
  const itemContext = useSelectItemContext(ITEM_TEXT_NAME, __scopeSelect);
  const nativeOptionsContext = useSelectNativeOptionsContext(ITEM_TEXT_NAME, __scopeSelect);
  const [itemTextNode, setItemTextNode] = useState<SelectItemTextElement | null>(null);
  const handleItemTextRefCallback = useCallbackRef((node: SelectItemTextElement | null) =>
    contentContext.itemTextRefCallback?.(node, itemContext.value, itemContext.disabled),
  );
  const composedRefs = useComposedRefs(
    forwardedRef,
    setItemTextNode,
    itemContext.onItemTextChange,
    handleItemTextRefCallback,
  );

  const textContent = itemTextNode?.textContent;
  const nativeOption = useMemo(
    () => (
      <option key={itemContext.value} value={itemContext.value} disabled={itemContext.disabled}>
        {textContent}
      </option>
    ),
    [itemContext.disabled, itemContext.value, textContent],
  );

  const { onNativeOptionAdd, onNativeOptionRemove } = nativeOptionsContext;
  useLayoutEffect(() => {
    onNativeOptionAdd(nativeOption);
    return () => onNativeOptionRemove(nativeOption);
  }, []);

  return (
    <>
      <Primitive.span id={itemContext.textId} {...itemTextProps} ref={composedRefs} />
      {itemContext.isSelected &&
      context.valueNode &&
      !context.valueNodeHasChildren &&
      !shouldShowPlaceholder(context.value)
        ? createPortal(itemTextProps.children, context.valueNode)
        : null}
    </>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Select ItemIndicator
 * -----------------------------------------------------------------------------------------------*/

const ITEM_INDICATOR_NAME = 'SelectItemIndicator';

interface SelectItemIndicatorProps extends PrimitiveSpanProps {}

function SelectItemIndicator(props: ScopedProps<SelectItemIndicatorProps>) {
  const { __scopeSelect, ref: forwardedRef, ...itemIndicatorProps } = props;
  const itemContext = useSelectItemContext(ITEM_INDICATOR_NAME, __scopeSelect);
  return itemContext.isSelected ? <Primitive.span aria-hidden {...itemIndicatorProps} ref={forwardedRef} /> : null;
}

/* -------------------------------------------------------------------------------------------------
 * Select ScrollUpButton
 * -----------------------------------------------------------------------------------------------*/

const SCROLL_UP_BUTTON_NAME = 'SelectScrollUpButton';

interface SelectScrollUpButtonProps extends Omit<SelectScrollButtonImplProps, 'onAutoScroll'> {}

function SelectScrollUpButton(props: ScopedProps<SelectScrollUpButtonProps>) {
  const { ref: forwardedRef, ...scrollUpButtonProps } = props;
  const contentContext = useSelectContentContext(SCROLL_UP_BUTTON_NAME, props.__scopeSelect);
  const viewportContext = useSelectViewportContext(SCROLL_UP_BUTTON_NAME, props.__scopeSelect);
  const [canScrollUp, setCanScrollUp] = useState(false);
  const composedRefs = useComposedRefs(forwardedRef, viewportContext.onScrollButtonChange);

  useLayoutEffect(() => {
    if (contentContext.viewport && contentContext.isPositioned) {
      const viewport = contentContext.viewport;

      function handleScroll() {
        const canScrollUp = viewport.scrollTop > 0;
        setCanScrollUp(canScrollUp);
      }
      handleScroll();
      viewport.addEventListener('scroll', handleScroll);
      return () => viewport.removeEventListener('scroll', handleScroll);
    }
  }, [contentContext.viewport, contentContext.isPositioned]);

  return canScrollUp ? (
    <SelectScrollButtonImpl
      {...scrollUpButtonProps}
      ref={composedRefs}
      onAutoScroll={() => {
        const { viewport, selectedItem } = contentContext;
        if (viewport && selectedItem) {
          viewport.scrollTop = viewport.scrollTop - selectedItem.offsetHeight;
        }
      }}
    />
  ) : null;
}

/* -------------------------------------------------------------------------------------------------
 * Select ScrollDownButton
 * -----------------------------------------------------------------------------------------------*/

const SCROLL_DOWN_BUTTON_NAME = 'SelectScrollDownButton';

interface SelectScrollDownButtonProps extends Omit<SelectScrollButtonImplProps, 'onAutoScroll'> {}

function SelectScrollDownButton(props: ScopedProps<SelectScrollDownButtonProps>) {
  const { ref: forwardedRef, ...scrollDownButtonProps } = props;
  const contentContext = useSelectContentContext(SCROLL_DOWN_BUTTON_NAME, props.__scopeSelect);
  const viewportContext = useSelectViewportContext(SCROLL_DOWN_BUTTON_NAME, props.__scopeSelect);
  const [canScrollDown, setCanScrollDown] = useState(false);
  const composedRefs = useComposedRefs(forwardedRef, viewportContext.onScrollButtonChange);

  useLayoutEffect(() => {
    if (contentContext.viewport && contentContext.isPositioned) {
      const viewport = contentContext.viewport;
      function handleScroll() {
        const maxScroll = viewport.scrollHeight - viewport.clientHeight;
        const canScrollDown = Math.ceil(viewport.scrollTop) < maxScroll;
        setCanScrollDown(canScrollDown);
      }
      handleScroll();
      viewport.addEventListener('scroll', handleScroll);
      return () => viewport.removeEventListener('scroll', handleScroll);
    }
  }, [contentContext.viewport, contentContext.isPositioned]);

  return canScrollDown ? (
    <SelectScrollButtonImpl
      {...scrollDownButtonProps}
      ref={composedRefs}
      onAutoScroll={() => {
        const { viewport, selectedItem } = contentContext;
        if (viewport && selectedItem) {
          viewport.scrollTop = viewport.scrollTop + selectedItem.offsetHeight;
        }
      }}
    />
  ) : null;
}

type SelectScrollButtonImplElement = ComponentRef<typeof Primitive.div>;
interface SelectScrollButtonImplProps extends PrimitiveDivProps {
  onAutoScroll(): void;
}

function SelectScrollButtonImpl(props: ScopedProps<SelectScrollButtonImplProps>) {
  const { __scopeSelect, ref: forwardedRef, onAutoScroll, ...scrollIndicatorProps } = props;
  const contentContext = useSelectContentContext('SelectScrollButton', __scopeSelect);
  const autoScrollTimerRef = useRef<number | null>(null);
  const getItems = useCollection(__scopeSelect);

  const clearAutoScrollTimer = useCallback(() => {
    if (autoScrollTimerRef.current !== null) {
      window.clearInterval(autoScrollTimerRef.current);
      autoScrollTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearAutoScrollTimer();
  }, [clearAutoScrollTimer]);

  // 원인: scroll button(up, down)은 viewport와 같은 레이아웃 공간을 사용한다.
  // 스크롤 버튼이 생성되면, viewport 전체를 밀어낸다
  // 이처럼 스크롤 버튼이 뒤늦게 화면에 등장하면 viewport의 위치나 크기가 변경되면,
  // 아이템이 살짝 잘리거나 화면 밖으로 튕겨나는 현상이 발생한다.
  // 해결: 화면 그리기 직전(useLayoutEffect), activeItem을 찾아서 scollIntoView를 호출하여,
  // 스크롤 버튼 때문에 뷰포트가 밀리거나 줄어들었더라도 activeItem이 여전히 viewport안에서 완전히 보이도록 스크롤 위치를 재조정한다.
  useLayoutEffect(() => {
    const activeItem = getItems().find((item) => item.ref.current === document.activeElement);
    activeItem?.ref.current?.scrollIntoView({ block: 'nearest' });
  }, [getItems]);

  return (
    <Primitive.div
      aria-hidden
      {...scrollIndicatorProps}
      ref={forwardedRef}
      style={{ flexShrink: 0, ...scrollIndicatorProps.style }}
      onPointerDown={composeEventHandlers(scrollIndicatorProps.onPointerDown, () => {
        if (autoScrollTimerRef.current === null) {
          autoScrollTimerRef.current = window.setInterval(onAutoScroll, 50);
        }
      })}
      onPointerMove={composeEventHandlers(scrollIndicatorProps.onPointerMove, () => {
        contentContext.onItemLeave?.();
        if (autoScrollTimerRef.current === null) {
          autoScrollTimerRef.current = window.setInterval(onAutoScroll, 50);
        }
      })}
      onPointerLeave={composeEventHandlers(scrollIndicatorProps.onPointerLeave, () => {
        clearAutoScrollTimer();
      })}
    />
  );
}

/* -------------------------------------------------------------------------------------------------
 * Select Separator
 * -----------------------------------------------------------------------------------------------*/

interface SelectSeparatorProps extends PrimitiveDivProps {}

function SelectSeparator(props: ScopedProps<SelectSeparatorProps>) {
  const { __scopeSelect, ref: forwardedRef, ...separatorProps } = props;
  return <Primitive.div aria-hidden {...separatorProps} ref={forwardedRef} />;
}

/* -------------------------------------------------------------------------------------------------
 * Select Arrow
 * -----------------------------------------------------------------------------------------------*/

const ARROW_NAME = 'SelectArrow';

type PopperArrowProps = ComponentPropsWithRef<typeof PopperPrimitive.Arrow>;
interface SelectArrowProps extends PopperArrowProps {}

function SelectArrow(props: ScopedProps<SelectArrowProps>) {
  const { __scopeSelect, ref: forwardedRef, ...arrowProps } = props;
  const popperScope = usePopperScope(__scopeSelect);
  const contentContext = useSelectContentContext(ARROW_NAME, __scopeSelect);
  return contentContext.position === Position.Popper ? (
    <PopperPrimitive.Arrow {...popperScope} {...arrowProps} ref={forwardedRef} />
  ) : null;
}

/* -------------------------------------------------------------------------------------------------
 * Select BubbleInput
 * -----------------------------------------------------------------------------------------------*/

const BUBBLE_INPUT_NAME = 'SelectBubbleInput';

type SelectBubbleInputElement = ComponentRef<typeof Primitive.select>;
type PrimitiveSelectProps = ComponentPropsWithRef<typeof Primitive.select>;
interface SelectBubbleInputProps extends Omit<PrimitiveSelectProps, 'value'> {}

function SelectBubbleInput(props: ScopedProps<SelectBubbleInputProps>) {
  const { __scopeSelect, ref: forwardedRef, ...bubbleInputProps } = props;
  const context = useSelectContext(BUBBLE_INPUT_NAME, __scopeSelect);
  const { value, onValueChange, required, disabled, name, autoComplete, form } = context;
  const { nativeOptions, nativeSelectKey } = context;
  const ref = useRef<SelectBubbleInputElement>(null);
  const composedRefs = useComposedRefs(forwardedRef, ref);
  const selectValue = value ?? '';

  const hasEmptyValueOption = Array.from(nativeOptions).some((option) => (option.props.value ?? '') === '');

  return (
    <Primitive.select
      key={nativeSelectKey}
      aria-hidden
      required={required}
      tabIndex={-1}
      name={name}
      autoComplete={autoComplete}
      disabled={disabled}
      form={form}
      onChange={(event) => onValueChange(event.target.value)}
      {...bubbleInputProps}
      style={{ ...VISUALLY_HIDDEN_STYLES, ...props.style }}
      ref={composedRefs}
      defaultValue={selectValue}
    >
      {shouldShowPlaceholder(value) && !hasEmptyValueOption ? <option value="" /> : null}
      {Array.from(nativeOptions)}
    </Primitive.select>
  );
}

/* -----------------------------------------------------------------------------------------------*/

function isFunction(value: unknown) {
  return typeof value === 'function';
}

function shouldShowPlaceholder(value?: string) {
  return value === '' || value === undefined;
}

function useTypeaheadSearch(onSearchChange: (search: string) => void) {
  const handleSearchChange = useCallbackRef(onSearchChange);
  const searchRef = useRef('');
  const timerRef = useRef(0);

  const handleTypeaheadSearch = useCallback(
    (key: string) => {
      const search = searchRef.current + key;
      handleSearchChange(search);

      (function updateSearch(value: string) {
        searchRef.current = value;
        window.clearTimeout(timerRef.current);
        if (value !== '') timerRef.current = window.setTimeout(() => updateSearch(''), 1000);
      })(search);
    },
    [handleSearchChange],
  );

  const resetTypeahead = useCallback(() => {
    searchRef.current = '';
    window.clearTimeout(timerRef.current);
  }, []);

  useEffect(() => {
    return () => window.clearTimeout(timerRef.current);
  }, []);

  return [searchRef, handleTypeaheadSearch, resetTypeahead] as const;
}

/**
 * 1. 동일 문자 연타 정규화 (isRepeated, normalizedSearch)
 * 2. 현재 선택 위치 기준 배열 회전 (wrapArray)
 * 3. 한 글자 검색 시 현재 아이템 제외 (excludeCurrentItem)
 * 4. 접두사 매칭 및 결과 반환 (find, startsWith)
 */
function findNextItem<T extends { textValue: string }>(items: T[], search: string, currentItem?: T) {
  const isRepeated = search.length > 1 && Array.from(search).every((char) => char === search[0]);
  const normalizedSearch = isRepeated ? search[0]! : search;
  const currentItemIndex = currentItem ? items.indexOf(currentItem) : -1;
  let wrappedItems = wrapArray(items, Math.max(currentItemIndex, 0));
  const excludeCurrentItem = normalizedSearch.length === 1;
  if (excludeCurrentItem) wrappedItems = wrappedItems.filter((v) => v !== currentItem);
  const nextItem = wrappedItems.find((item) => item.textValue.toLowerCase().startsWith(normalizedSearch.toLowerCase()));
  return nextItem !== currentItem ? nextItem : undefined;
}

function wrapArray<T>(array: T[], startIndex: number) {
  return array.map((_, index) => array[(startIndex + index) % array.length]!);
}

export {
  createSelectScope,
  //
  Select,
  SelectProvider,
  SelectTrigger,
  SelectValue,
  SelectIcon,
  SelectPortal,
  SelectContent,
  SelectViewport,
  SelectGroup,
  SelectLabel,
  SelectItem,
  SelectItemText,
  SelectItemIndicator,
  SelectScrollUpButton,
  SelectScrollDownButton,
  SelectSeparator,
  SelectArrow,
  SelectBubbleInput,
  //
  Select as Root,
  SelectProvider as Provider,
  SelectTrigger as Trigger,
  SelectValue as Value,
  SelectIcon as Icon,
  SelectPortal as Portal,
  SelectContent as Content,
  SelectViewport as Viewport,
  SelectGroup as Group,
  SelectLabel as Label,
  SelectItem as Item,
  SelectItemText as ItemText,
  SelectItemIndicator as ItemIndicator,
  SelectScrollUpButton as ScrollUpButton,
  SelectScrollDownButton as ScrollDownButton,
  SelectSeparator as Separator,
  SelectArrow as Arrow,
  SelectBubbleInput as BubbleInput,
};
export type {
  SelectProps,
  SelectProviderProps,
  SelectTriggerProps,
  SelectValueProps,
  SelectIconProps,
  SelectPortalProps,
  SelectContentProps,
  SelectViewportProps,
  SelectGroupProps,
  SelectLabelProps,
  SelectItemProps,
  SelectItemTextProps,
  SelectItemIndicatorProps,
  SelectScrollUpButtonProps,
  SelectScrollDownButtonProps,
  SelectSeparatorProps,
  SelectArrowProps,
  SelectBubbleInputProps,
};
