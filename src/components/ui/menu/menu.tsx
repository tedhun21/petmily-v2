import {
  Fragment,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type ComponentRef,
  type PointerEvent,
  type PointerEventHandler,
  type ReactNode,
  type RefObject,
} from 'react';
import { Presence } from '../presence';
import { Portal as PortalPrimitive } from '../utils/portal';
import { DismissableLayer } from '../dimissable-layer/dismissable-layer';
import RemoveScroll from '../RemoveScroll/RemoveScroll';
import * as PopperPrimitive from '../popper';
import { createPopperScope } from '../popper';
import { useCallbackRef } from '@/hooks/useCallbackRef';
import { useComposedRefs } from '@/hooks/useComposedRefs';
import { Primitive } from '@/components/Primitive';
import * as RovingFocusGroup from '../roving-focus';
import { createRovingFocusGroupScope } from '../roving-focus';
import { createContextScope, type Scope } from '@/hooks/create-context';
import { createCollection } from '../collection/collection';
import composeEventHandlers from '@/utils/copmoseEventHandlers';
import {
  FocusScope,
  FocusScopeBranchProvider,
  useFocusScopeBranch,
  useFocusScopeBranchRegistry,
  type FocusScopeProps,
} from '../focus-scope';
import { useFocusGuards } from '../focus-guards/focus-guards';

type Direction = 'ltr' | 'rtl';

const SELECTION_KEYS = ['Enter', ' '];
const FIRST_KEYS = ['ArrowDown', 'PageUp', 'Home'];
const LAST_KEYS = ['ArrowUp', 'PageDown', 'End'];
const FIRST_LAST_KEYS = [...FIRST_KEYS, ...LAST_KEYS];
const SUB_OPEN_KEYS: Record<Direction, string[]> = {
  ltr: [...SELECTION_KEYS, 'ArrowRight'],
  rtl: [...SELECTION_KEYS, 'ArrowLeft'],
};
const SUB_CLOSE_KEYS: Record<Direction, string[]> = {
  ltr: ['ArrowLeft'],
  rtl: ['ArrowRight'],
};

/* -------------------------------------------------------------------------------------------------
 * Menu
 * -----------------------------------------------------------------------------------------------*/

const MENU_NAME = 'Menu';

type ItemData = { disabled: boolean; textValue: string };
const [Collection, useCollection, createCollectionScope] = createCollection<MenuItemElement, ItemData>(MENU_NAME);

type ScopedProps<P> = P & { __scopeMenu?: Scope };
const [createMenuContext, createMenuScope] = createContextScope(MENU_NAME, [
  createCollectionScope,
  createPopperScope,
  createRovingFocusGroupScope,
]);
const usePopperScope = createPopperScope();
const useRovingFocusGroupScope = createRovingFocusGroupScope();

type MenuContextValue = {
  open: boolean;
  onOpenChange(open: boolean): void;
  content: HTMLDivElement | null;
  onContentChange(content: HTMLDivElement | null): void;
};

const [MenuProvider, useMenuContext] = createMenuContext<MenuContextValue>(MENU_NAME);

type MenuRootContextValue = {
  onClose(): void;
  isUsingKeyboardRef: RefObject<boolean>;
  dir: Direction;
  modal: boolean;
};

const [MenuRootProvider, useMenuRootContext] = createMenuContext<MenuRootContextValue>(MENU_NAME);

interface MenuProps {
  children?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  dir?: Direction;
  modal?: boolean;
}

function Menu(props: ScopedProps<MenuProps>) {
  const { __scopeMenu, children, open = false, onOpenChange, dir = 'ltr', modal = true } = props;
  const popperScope = usePopperScope(__scopeMenu);
  const [content, setContent] = useState<HTMLDivElement | null>(null);
  const isUsingKeyboardRef = useRef(false);
  const handleOpenChange = useCallbackRef(onOpenChange);

  useEffect(() => {
    const handleKeyDown = () => {
      isUsingKeyboardRef.current = true;

      document.addEventListener('pointerdown', handlePointer, { capture: true, once: true });
      document.addEventListener('pointermove', handlePointer, { capture: true, once: true });
    };
    const handlePointer = () => (isUsingKeyboardRef.current = false);
    document.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => {
      document.removeEventListener('keydown', handleKeyDown, { capture: true });
      document.removeEventListener('pointerdown', handlePointer, { capture: true });
      document.removeEventListener('pointermove', handlePointer, { capture: true });
    };
  }, []);

  return (
    <PopperPrimitive.Root {...popperScope}>
      <MenuProvider
        scope={__scopeMenu}
        open={open}
        onOpenChange={handleOpenChange}
        content={content}
        onContentChange={setContent}
      >
        <MenuRootProvider
          scope={__scopeMenu}
          onClose={useCallback(() => handleOpenChange(false), [handleOpenChange])}
          isUsingKeyboardRef={isUsingKeyboardRef}
          dir={dir}
          modal={modal}
        >
          {children}
        </MenuRootProvider>
      </MenuProvider>
    </PopperPrimitive.Root>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Menu Anchor
 * -----------------------------------------------------------------------------------------------*/

type PopperAnchorProps = ComponentPropsWithRef<typeof PopperPrimitive.Anchor>;
interface MenuAnchorProps extends PopperAnchorProps {}

function MenuAnchor(props: ScopedProps<MenuAnchorProps>) {
  const { __scopeMenu, ref: forwardedRef, ...anchorProps } = props;
  const popperScope = usePopperScope(__scopeMenu);

  return <PopperPrimitive.Anchor {...popperScope} {...anchorProps} ref={forwardedRef} />;
}

/* -------------------------------------------------------------------------------------------------
 * Menu Portal
 * -----------------------------------------------------------------------------------------------*/

const PORTAL_NAME = 'MenuPortal';
type PortalContextValue = { forceMount?: true };
const [PortalProvider, usePortalContext] = createMenuContext<PortalContextValue>(PORTAL_NAME, {
  forceMount: undefined,
});

type PortalProps = ComponentPropsWithRef<typeof PortalPrimitive>;
interface MenuPortalProps {
  children?: ReactNode;
  container?: PortalProps['container'];
  forceMount?: true;
}

function MenuPortal(props: ScopedProps<MenuPortalProps>) {
  const { __scopeMenu, children, container, forceMount } = props;
  const context = useMenuContext(PORTAL_NAME, __scopeMenu);

  return (
    <PortalProvider scope={__scopeMenu} forceMount={forceMount}>
      <Presence present={forceMount || context.open}>
        <PortalPrimitive asChild container={container}>
          {children}
        </PortalPrimitive>
      </Presence>
    </PortalProvider>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Menu Content
 * -----------------------------------------------------------------------------------------------*/

const CONTENT_NAME = 'MenuContent';

type MenuContentContextValue = {
  onItemEnter(event: PointerEvent): void;
  onItemLeave(event: PointerEvent): void;
  onTriggerLeave(event: PointerEvent): void;
  searchRef: RefObject<string>;
  pointerGraceTimerRef: RefObject<number>;
  onPointerGraceIntentChange(intent: GraceIntent | null): void;
};
const [MenuContentProvider, useMenuContentContext] = createMenuContext<MenuContentContextValue>(CONTENT_NAME);

type MenuItemElement = MenuItemImplElement;
interface MenuContentProps extends MenuContentImplProps {
  forceMount?: true;
}

function MenuContent(props: ScopedProps<MenuContentProps>) {
  const portalContext = usePortalContext(CONTENT_NAME, props.__scopeMenu);
  const { ref: forwardedRef, forceMount = portalContext.forceMount, ...contentProps } = props;
  const context = useMenuContext(CONTENT_NAME, props.__scopeMenu);
  const rootContext = useMenuRootContext(CONTENT_NAME, props.__scopeMenu);

  return (
    <Collection.Provider scope={props.__scopeMenu}>
      <Presence present={forceMount || context.open}>
        <Collection.Slot scope={props.__scopeMenu}>
          {rootContext.modal ? (
            <MenuContentModal {...contentProps} ref={forwardedRef} />
          ) : (
            <MenuContentNonModal {...contentProps} ref={forwardedRef} />
          )}
        </Collection.Slot>
      </Presence>
    </Collection.Provider>
  );
}

interface MenuRootContentProps extends MenuContentImplProps {}

function MenuContentModal(props: ScopedProps<MenuRootContentProps>) {
  const { ref: forwardedRef, ...modalProps } = props;
  const { open, onOpenChange } = useMenuContext(CONTENT_NAME, props.__scopeMenu);

  return (
    <MenuContentImpl
      {...modalProps}
      ref={forwardedRef}
      trapFocus={open}
      disableOutsidePointerEvents={open}
      disableOutsideScroll
      onDismiss={() => onOpenChange(false)}
    />
  );
}

function MenuContentNonModal(props: ScopedProps<MenuRootContentProps>) {
  const { ref: forwardedRef, ...modalProps } = props;
  const { onOpenChange } = useMenuContext(CONTENT_NAME, props.__scopeMenu);

  return (
    <MenuContentImpl
      {...modalProps}
      ref={forwardedRef}
      trapFocus={false}
      disableOutsidePointerEvents={false}
      disableOutsideScroll={false}
      onDismiss={() => onOpenChange(false)}
    />
  );
}

type DismissableLayerProps = ComponentPropsWithRef<typeof DismissableLayer>;
type RovingFocusGroupProps = ComponentPropsWithRef<typeof RovingFocusGroup.Root>;
type PopperContentProps = ComponentPropsWithRef<typeof PopperPrimitive.Content>;
type MenuContentImplPrivateProps = {
  onOpenAutoFocus?: FocusScopeProps['onMountAutoFocus'];
  onDismiss?: DismissableLayerProps['onDismiss'];
  disableOutsidePointerEvents?: DismissableLayerProps['disableOutsidePointerEvents'];
  disableOutsideScroll?: boolean;
  trapFocus?: FocusScopeProps['trapped'];
};

interface MenuContentImplProps extends MenuContentImplPrivateProps, Omit<PopperContentProps, 'dir' | 'onPlaced'> {
  onCloseAutoFocus?: FocusScopeProps['onUnmountAutoFocus'];
  loop?: RovingFocusGroupProps['loop'];
  onEntryFocus?: RovingFocusGroupProps['onEntryFocus'];
  onEscapeKeyDown?: DismissableLayerProps['onEscapeKeyDown'];
  onPointerDownOutside?: DismissableLayerProps['onPointerDownOutside'];
  onFocusOutside?: DismissableLayerProps['onFocusOutside'];
  onInteractOutside?: DismissableLayerProps['onInteractOutside'];
}

function MenuContentImpl(props: ScopedProps<MenuContentImplProps>) {
  const {
    __scopeMenu,
    ref: forwardedRef,
    loop = false,
    trapFocus,
    onOpenAutoFocus,
    onCloseAutoFocus,
    disableOutsidePointerEvents,
    onEntryFocus,
    onEscapeKeyDown,
    onPointerDownOutside,
    onFocusOutside,
    onInteractOutside,
    onDismiss,
    disableOutsideScroll,
    ...contentProps
  } = props;
  const context = useMenuContext(CONTENT_NAME, __scopeMenu);
  const rootContext = useMenuRootContext(CONTENT_NAME, __scopeMenu);
  const popperScope = usePopperScope(__scopeMenu);
  const rovingFocusGroupScope = useRovingFocusGroupScope(__scopeMenu);
  const getItems = useCollection(__scopeMenu);
  const [currentItemId, setCurrentItemId] = useState<string | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  const [branchNode, setBranchNode] = useState<HTMLElement | null>(null);
  useFocusScopeBranch(branchNode);
  const { nodes: branchNodes, registry: branchRegistry } = useFocusScopeBranchRegistry();
  const isModal = Boolean(trapFocus || disableOutsideScroll);
  const composedRefs = useComposedRefs(forwardedRef, contentRef, context.onContentChange, setBranchNode);
  const timeRef = useRef(0);
  const searchRef = useRef('');
  const pointerGraceTimerRef = useRef(0);
  const pointerGraceIntentRef = useRef<GraceIntent | null>(null);
  const pointerDirRef = useRef<Side>('right');
  const lastPointerXRef = useRef(0);
  const shards = useMemo(
    () => (disableOutsideScroll ? [contentRef, ...branchNodes.map((node) => ({ current: node }))] : []),
    [contentRef, branchNodes, disableOutsideScroll],
  );

  const ScrollLockWrapper = disableOutsideScroll ? RemoveScroll : Fragment;
  const scrollLockWrapperProps = disableOutsideScroll ? { asChild: true, allowPinchZoom: true, shards } : undefined;

  const handleTypeaheadSearch = (key: string) => {
    const search = searchRef.current + key;
    const items = getItems().filter((item) => !item.disabled);
    const currentItem = document.activeElement;
    const currentMatch = items.find((item) => item.ref.current === currentItem)?.textValue;
    const values = items.map((item) => item.textValue);
    const nextMatch = getNextMatch(values, search, currentMatch);
    const newItem = items.find((item) => item.textValue === nextMatch)?.ref.current;

    // serachRef를 1초 후 초기화
    (function updateSearch(value: string) {
      searchRef.current = value;
      window.clearTimeout(pointerGraceTimerRef.current);
      if (value !== '') timeRef.current = window.setTimeout(() => updateSearch(''), 1000);
    })(search);

    if (newItem) {
      setTimeout(() => (newItem as HTMLElement).focus());
    }
  };

  useFocusGuards();

  useEffect(() => {
    return () => window.clearTimeout(timeRef.current);
  }, []);

  const isPointerMovingToSubmenu = useCallback((event: PointerEvent) => {
    const isMovingTowards = pointerDirRef.current === pointerGraceIntentRef.current?.side;
    return isMovingTowards && isPointerInGraceArea(event, pointerGraceIntentRef.current?.area);
  }, []);

  return (
    <MenuContentProvider
      scope={__scopeMenu}
      searchRef={searchRef}
      onItemEnter={useCallback(
        (event) => {
          if (isPointerMovingToSubmenu(event)) event.preventDefault();
        },
        [isPointerMovingToSubmenu],
      )}
      onItemLeave={useCallback(
        (event) => {
          if (isPointerMovingToSubmenu(event)) return;
          contentRef.current?.focus();
          setCurrentItemId(null);
        },
        [isPointerMovingToSubmenu],
      )}
      onTriggerLeave={useCallback(
        (event) => {
          if (isPointerMovingToSubmenu(event)) event.preventDefault();
        },
        [isPointerMovingToSubmenu],
      )}
      pointerGraceTimerRef={pointerGraceTimerRef}
      onPointerGraceIntentChange={useCallback((intent) => {
        pointerGraceIntentRef.current = intent;
      }, [])}
    >
      <FocusScopeBranchProvider registry={isModal ? branchRegistry : null}>
        <ScrollLockWrapper {...scrollLockWrapperProps}>
          <FocusScope
            asChild
            trapped={trapFocus}
            branches={branchNodes}
            onMountAutoFocus={composeEventHandlers(onOpenAutoFocus, (event) => {
              event.preventDefault();
              contentRef.current?.focus({ preventScroll: true });
            })}
            onUnmountAutoFocus={onCloseAutoFocus}
          >
            <DismissableLayer
              asChild
              disableOutsidePointerEvents={disableOutsidePointerEvents}
              onEscapeKeyDown={onEscapeKeyDown}
              onPointerDownOutside={onPointerDownOutside}
              onFocusOutside={onFocusOutside}
              onInteractOutside={onInteractOutside}
              onDismiss={onDismiss}
            >
              <RovingFocusGroup.Root
                asChild
                {...rovingFocusGroupScope}
                dir={rootContext.dir}
                orientation="vertical"
                loop={loop}
                currentTabStopId={currentItemId}
                onCurrentTabStopIdChange={setCurrentItemId}
                onEntryFocus={composeEventHandlers(onEntryFocus, (event) => {
                  if (!rootContext.isUsingKeyboardRef.current) event.preventDefault();
                })}
                preventScrollOnEntryFocus
              >
                <PopperPrimitive.Content
                  role="menu"
                  data-state={getOpenState(context.open)}
                  data-menu-content=""
                  dir={rootContext.dir}
                  {...popperScope}
                  {...contentProps}
                  ref={composedRefs}
                  style={{ outline: 'none', ...contentProps.style }}
                  onKeyDown={composeEventHandlers(contentProps.onKeyDown, (event) => {
                    const target = event.target as HTMLElement;
                    const isKeyDownInside = target.closest('[data-menu-content]') === event.currentTarget;
                    const isModifierKey = event.ctrlKey || event.altKey || event.metaKey;
                    const isCharacterKey = event.key.length === 1;
                    if (isKeyDownInside) {
                      if (event.key === 'Tab') event.preventDefault();
                      if (!isModifierKey && isCharacterKey) handleTypeaheadSearch(event.key);
                    }

                    const content = contentRef.current;
                    if (event.target !== content) return;
                    if (!FIRST_LAST_KEYS.includes(event.key)) return;
                    event.preventDefault();
                    const items = getItems().filter((item) => !item.disabled);
                    const candidateNodes = items.map((item) => item.ref.current!);
                    if (LAST_KEYS.includes(event.key)) candidateNodes.reverse();
                    focusFirst(candidateNodes);
                  })}
                  onPointerMove={composeEventHandlers(
                    props.onPointerMove,
                    whenMouse((event) => {
                      const target = event.target as HTMLElement;
                      const pointerXHasChanged = lastPointerXRef.current !== event.clientX;

                      if (event.currentTarget.contains(target) && pointerXHasChanged) {
                        const newDir = event.clientX > lastPointerXRef.current ? 'right' : 'left';
                        pointerDirRef.current = newDir;
                        lastPointerXRef.current = event.clientX;
                      }
                    }),
                  )}
                />
              </RovingFocusGroup.Root>
            </DismissableLayer>
          </FocusScope>
        </ScrollLockWrapper>
      </FocusScopeBranchProvider>
    </MenuContentProvider>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Menu Group
 * -----------------------------------------------------------------------------------------------*/

type PrimitiveDivProps = ComponentPropsWithRef<typeof Primitive.div>;
interface MenuGroupProps extends PrimitiveDivProps {}

function MenuGroup(props: ScopedProps<MenuGroupProps>) {
  const { __scopeMenu, ref: forwardedRef, ...groupProps } = props;
  return <Primitive.div role="group" {...groupProps} ref={forwardedRef} />;
}

/* -------------------------------------------------------------------------------------------------
 * Menu Label
 * -----------------------------------------------------------------------------------------------*/

interface MenuLabelProps extends PrimitiveDivProps {}

function MenuLabel(props: ScopedProps<MenuLabelProps>) {
  const { __scopeMenu, ref: forwardedRef, ...labelProps } = props;
  return <Primitive.div {...labelProps} ref={forwardedRef} />;
}

/* -------------------------------------------------------------------------------------------------
 * Menu Item
 * -----------------------------------------------------------------------------------------------*/

const ITEM_NAME = 'MenuItem';
const ITEM_SELECT = 'menu.itemSelect';

interface MenuItemProps extends Omit<MenuItemImplProps, 'onSelect'> {
  onSelect?: (event: Event) => void;
}

function MenuItem(props: ScopedProps<MenuItemProps>) {
  const { ref: forwardedRef, disabled = false, onSelect, ...itemProps } = props;
  const ref = useRef<HTMLDivElement>(null);
  const rootContext = useMenuRootContext(ITEM_NAME, props.__scopeMenu);
  const contentContext = useMenuContentContext(ITEM_NAME, props.__scopeMenu);
  const composedRefs = useComposedRefs(forwardedRef, ref);
  const isPointerDownRef = useRef(false);

  const handleSelect = () => {
    const menuItem = ref.current;
    if (!disabled && menuItem) {
      const itemSelectEvent = new CustomEvent(ITEM_SELECT, { bubbles: true, cancelable: true });
      menuItem.addEventListener(ITEM_SELECT, (event) => onSelect?.(event), { once: true });
      if (itemSelectEvent.defaultPrevented) {
        isPointerDownRef.current = false;
      } else {
        rootContext.onClose();
      }
    }
  };
  return (
    <MenuItemImpl
      {...itemProps}
      ref={composedRefs}
      disabled={disabled}
      onClick={composeEventHandlers(props.onClick, handleSelect)}
      onPointerDown={(event) => {
        props.onPointerDown?.(event);
        isPointerDownRef.current = true;
      }}
      onPointerUp={composeEventHandlers(props.onPointerUp, (event) => {
        if (!isPointerDownRef.current) event.currentTarget?.click();
      })}
      onKeyDown={composeEventHandlers(props.onKeyDown, (event) => {
        if (disabled || event.target !== event.currentTarget) return;

        const isTypingAhead = contentContext.searchRef.current !== '';
        if (isTypingAhead && event.key === ' ') return;

        if (SELECTION_KEYS.includes(event.key)) {
          event.currentTarget.click();
          event.preventDefault();
        }
      })}
    />
  );
}

type MenuItemImplElement = ComponentRef<typeof Primitive.div>;
interface MenuItemImplProps extends PrimitiveDivProps {
  disabled?: boolean;
  textValue?: string;
}

function MenuItemImpl(props: ScopedProps<MenuItemImplProps>) {
  const { __scopeMenu, ref: forwardedRef, disabled = false, textValue, ...itemProps } = props;
  const contentContext = useMenuContentContext(ITEM_NAME, __scopeMenu);
  const rovingFocusGroupScope = useRovingFocusGroupScope(__scopeMenu);
  const ref = useRef<HTMLDivElement | null>(null);
  const composedRefs = useComposedRefs(forwardedRef, ref);
  const [isFocused, setIsFocused] = useState(false);

  const [textContext, setTextContext] = useState('');

  useEffect(() => {
    const menuItem = ref.current;
    if (menuItem) {
      setTextContext((menuItem.textContent ?? '').trim());
    }
  }, [itemProps.children]);

  return (
    <Collection.ItemSlot scope={__scopeMenu} disabled={disabled} textValue={textValue ?? textContext}>
      <RovingFocusGroup.Item asChild {...rovingFocusGroupScope} focusable={!disabled}>
        <Primitive.div
          role="menuitem"
          data-highlighted={isFocused ? '' : undefined}
          aria-disabled={disabled || undefined}
          data-disabled={disabled ? '' : undefined}
          {...itemProps}
          ref={composedRefs}
          onPointerMove={composeEventHandlers(
            props.onPointerMove,
            whenMouse((event) => {
              if (disabled) {
                contentContext.onItemLeave(event);
              } else {
                contentContext.onItemEnter(event);
                if (!event.defaultPrevented) {
                  const item = event.currentTarget;
                  item.focus({ preventScroll: true });
                }
              }
            }),
          )}
          onPointerLeave={composeEventHandlers(
            props.onPointerLeave,
            whenMouse((event) => contentContext.onItemLeave(event)),
          )}
          onFocus={composeEventHandlers(props.onFocus, () => setIsFocused(true))}
          onBlur={composeEventHandlers(props.onBlur, () => setIsFocused(false))}
        />
      </RovingFocusGroup.Item>
    </Collection.ItemSlot>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Menu CheckboxItem
 * -----------------------------------------------------------------------------------------------*/

type CheckedState = boolean | 'indeterminate';

interface MenuCheckboxItemProps extends MenuItemProps {
  checked?: CheckedState;
  onCheckedChange?: (checked: boolean) => void;
}

function MenuCheckboxItem(props: ScopedProps<MenuCheckboxItemProps>) {
  const { ref: forwardedRef, checked = false, onCheckedChange, ...checkboxItemProps } = props;
  return (
    <ItemIndicatorProvider scope={props.__scopeMenu} checked={checked}>
      <MenuItem
        role="menuitemcheckbox"
        aria-checked={isIndeterminate(checked) ? 'mixed' : checked}
        {...checkboxItemProps}
        ref={forwardedRef}
        data-state={getCheckedState(checked)}
        onSelect={composeEventHandlers(
          checkboxItemProps.onSelect,
          () => onCheckedChange?.(isIndeterminate(checked) ? true : !checked),
          { checkForDefaultPrevented: false },
        )}
      />
    </ItemIndicatorProvider>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Menu RadioGroup
 * -----------------------------------------------------------------------------------------------*/

const RADIO_GROUP_NAME = 'MenuRadioGroup';

const [RadioGroupProvider, useRadioGroupContext] = createMenuContext<MenuRadioGroupProps>(RADIO_GROUP_NAME, {
  value: undefined,
  onValueChange: () => {},
});

interface MenuRadioGroupProps extends MenuGroupProps {
  value?: string;
  onValueChange?: (value: string) => void;
}

function MenuRadioGroup(props: ScopedProps<MenuRadioGroupProps>) {
  const { ref: forwardedRef, value, onValueChange, ...groupProps } = props;
  const handleValueChange = useCallbackRef(onValueChange);
  return (
    <RadioGroupProvider scope={props.__scopeMenu} value={value} onValueChange={handleValueChange}>
      <MenuGroup {...groupProps} ref={forwardedRef} />
    </RadioGroupProvider>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Menu RadioItem
 * -----------------------------------------------------------------------------------------------*/

const RADIO_ITEM_NAME = 'MenuRadioItem';

interface MenuRadioItemProps extends MenuItemProps {
  value: string;
}

function MenuRadioItem(props: ScopedProps<MenuRadioItemProps>) {
  const { ref: forwardedRef, value, ...radioItemProps } = props;
  const context = useRadioGroupContext(RADIO_ITEM_NAME, props.__scopeMenu);
  const checked = value === context.value;
  return (
    <ItemIndicatorProvider scope={props.__scopeMenu} checked={checked}>
      <MenuItem
        role="menuitemradio"
        aria-checked={checked}
        {...radioItemProps}
        ref={forwardedRef}
        data-state={getCheckedState(checked)}
        onSelect={composeEventHandlers(radioItemProps.onSelect, () => context.onValueChange?.(value), {
          checkForDefaultPrevented: false,
        })}
      />
    </ItemIndicatorProvider>
  );
}

/* -------------------------------------------------------------------------------------------------
 * MenuItemIndicator
 * -----------------------------------------------------------------------------------------------*/

const ITEM_INDICATOR_NAME = 'MenuItemIndicator';

type CheckboxContextValue = { checked: CheckedState };

const [ItemIndicatorProvider, useItemIndicatorContext] = createMenuContext<CheckboxContextValue>(ITEM_INDICATOR_NAME, {
  checked: false,
});

type PrimitiveSpanProps = ComponentPropsWithRef<typeof Primitive.span>;
interface MenuItemIndicatorProps extends PrimitiveSpanProps {
  forceMount?: true;
}

function MenuItemIndicator(props: ScopedProps<MenuItemIndicatorProps>) {
  const { __scopeMenu, ref: forwardedRef, forceMount, ...itemIndicatorProps } = props;
  const indicatorContext = useItemIndicatorContext(ITEM_INDICATOR_NAME, __scopeMenu);
  return (
    <Presence present={forceMount || isIndeterminate(indicatorContext.checked) || indicatorContext.checked === true}>
      <Primitive.span
        {...itemIndicatorProps}
        ref={forwardedRef}
        data-state={getCheckedState(indicatorContext.checked)}
      />
    </Presence>
  );
}

/* -------------------------------------------------------------------------------------------------
 * MenuSeparator
 * -----------------------------------------------------------------------------------------------*/

interface MenuSeparatorProps extends PrimitiveDivProps {}

function MenuSeparator(props: ScopedProps<MenuSeparatorProps>) {
  const { __scopeMenu, ref: forwardedRef, ...separatorProps } = props;
  return <Primitive.div role="separator" aria-orientation="horizontal" {...separatorProps} ref={forwardedRef} />;
}

/* -------------------------------------------------------------------------------------------------
 * Menu Arrow
 * -----------------------------------------------------------------------------------------------*/

type PopperArrowProps = ComponentPropsWithRef<typeof PopperPrimitive.Arrow>;
interface MenuArrowProps extends PopperArrowProps {}

function MenuArrow(props: ScopedProps<MenuArrowProps>) {
  const { __scopeMenu, ref: forwardedRef, ...arrowProps } = props;
  const popperScope = usePopperScope(__scopeMenu);
  return <PopperPrimitive.Arrow {...popperScope} {...arrowProps} ref={forwardedRef} />;
}

/* -------------------------------------------------------------------------------------------------
 * Menu Sub
 * -----------------------------------------------------------------------------------------------*/

const SUB_NAME = 'MenuSub';

type MenuSubContextValue = {
  contentId: string;
  triggerId: string;
  trigger: HTMLDivElement | null;
  onTriggerChange(trigger: HTMLDivElement | null): void;
};

const [MenuSubProvider, useMenuSubContext] = createMenuContext<MenuSubContextValue>(SUB_NAME);

type MenuSubProps = {
  children?: ReactNode;
  open?: boolean;
  onOpenChange?(open: boolean): void;
};

function MenuSub(props: ScopedProps<MenuSubProps>) {
  const { __scopeMenu, children, open = false, onOpenChange } = props;
  const popperScope = usePopperScope(__scopeMenu);
  const [trigger, setTrigger] = useState<HTMLDivElement | null>(null);
  const [content, setContent] = useState<HTMLDivElement | null>(null);
  const handleOpenChange = useCallbackRef(onOpenChange);

  return (
    <PopperPrimitive.Root {...popperScope}>
      <MenuProvider
        scope={__scopeMenu}
        open={open}
        onOpenChange={handleOpenChange}
        content={content}
        onContentChange={setContent}
      >
        <MenuSubProvider
          scope={__scopeMenu}
          contentId={useId()}
          triggerId={useId()}
          trigger={trigger}
          onTriggerChange={setTrigger}
        >
          {children}
        </MenuSubProvider>
      </MenuProvider>
    </PopperPrimitive.Root>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Menu SubTrigger
 * -----------------------------------------------------------------------------------------------*/

const SUB_TRIGGER_NAME = 'MenuSubTrigger';

interface MenuSubTriggerProps extends MenuItemImplProps {}

function MenuSubTrigger(props: ScopedProps<MenuSubTriggerProps>) {
  const { ref: forwardedRef, disabled } = props;
  const context = useMenuContext(SUB_TRIGGER_NAME, props.__scopeMenu);
  const rootContext = useMenuRootContext(SUB_TRIGGER_NAME, props.__scopeMenu);
  const subContext = useMenuSubContext(SUB_TRIGGER_NAME, props.__scopeMenu);
  const contentContext = useMenuContentContext(SUB_TRIGGER_NAME, props.__scopeMenu);
  const openTimerRef = useRef<number | null>(null);
  const composedRefs = useComposedRefs(forwardedRef, subContext.onTriggerChange);
  const scope = { __scopeMenu: props.__scopeMenu };

  const clearOpenTimer = useCallback(() => {
    if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    openTimerRef.current = null;
  }, []);

  useEffect(() => clearOpenTimer, [clearOpenTimer]);

  useEffect(() => {
    const pointerGraceTimer = contentContext.pointerGraceTimerRef.current;

    return () => {
      window.clearTimeout(pointerGraceTimer);
      contentContext.onPointerGraceIntentChange(null);
    };
  }, [contentContext.pointerGraceTimerRef, contentContext.onPointerGraceIntentChange]);

  return (
    <MenuAnchor asChild {...scope}>
      <MenuItemImpl
        data-state={getOpenState(context.open)}
        {...props}
        ref={composedRefs}
        onClick={(event) => {
          props.onClick?.(event);
          if (disabled || event.defaultPrevented) return;
          event.currentTarget.focus();
          if (!context.open) context.onOpenChange(true);
        }}
        onPointerMove={composeEventHandlers(
          props.onPointerMove,
          whenMouse((event) => {
            contentContext.onItemEnter(event);
            if (event.defaultPrevented) return;
            if (!disabled && !context.open && !openTimerRef.current) {
              contentContext.onPointerGraceIntentChange(null);
              openTimerRef.current = window.setTimeout(() => {
                context.onOpenChange(true);
                clearOpenTimer();
              }, 100);
            }
          }),
        )}
        onPointerLeave={composeEventHandlers(
          props.onPointerLeave,
          whenMouse((event) => {
            clearOpenTimer();

            const contentRect = context.content?.getBoundingClientRect();
            if (contentRect) {
              const side = context.content?.dataset.side as Side;
              const rightSide = side === 'right';
              const bleed = rightSide ? -5 : +5;
              const contentNearEdge = contentRect[rightSide ? 'left' : 'right'];
              const contentFarEdge = contentRect[rightSide ? 'right' : 'left'];

              contentContext.onPointerGraceIntentChange({
                area: [
                  { x: event.clientX + bleed, y: event.clientY },
                  { x: contentNearEdge, y: contentRect.top },
                  { x: contentFarEdge, y: contentRect.top },
                  { x: contentFarEdge, y: contentRect.bottom },
                  { x: contentNearEdge, y: contentRect.bottom },
                ],
                side,
              });

              window.clearTimeout(contentContext.pointerGraceTimerRef.current);
              contentContext.pointerGraceTimerRef.current = window.setTimeout(
                () => contentContext.onPointerGraceIntentChange(null),
                300,
              );
            } else {
              contentContext.onTriggerLeave(event);
              if (event.defaultPrevented) return;
              contentContext.onPointerGraceIntentChange(null);
            }
          }),
        )}
        onKeyDown={composeEventHandlers(props.onKeyDown, (event) => {
          if (disabled || event.target !== event.currentTarget) return;
          const isTypingAhead = contentContext.searchRef.current !== '';
          if (isTypingAhead && event.key === ' ') return;

          if (SUB_OPEN_KEYS[rootContext.dir].includes(event.key)) {
            context.onOpenChange(true);
            context.content?.focus();
            event.preventDefault();
          }
        })}
      />
    </MenuAnchor>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Menu SubContent
 * -----------------------------------------------------------------------------------------------*/

const SUB_CONTENT_NAME = 'MenuSubContent';

type AlignSubContent = Exclude<(typeof PopperPrimitive.ALIGN_OPTIONS)[number], 'center'>;

interface MenuSubContentProps extends Omit<
  MenuContentImplProps,
  keyof MenuContentImplPrivateProps | 'onCloseAutoFocus' | 'onEntryFocus' | 'side' | 'align'
> {
  forceMount?: true;
  align?: AlignSubContent;
}

function MenuSubContent(props: ScopedProps<MenuSubContentProps>) {
  const portalContext = usePortalContext(CONTENT_NAME, props.__scopeMenu);
  const { ref: forwardedRef, forceMount = portalContext.forceMount, align = 'start', ...subContentProps } = props;
  const context = useMenuContext(CONTENT_NAME, props.__scopeMenu);
  const rootContext = useMenuRootContext(CONTENT_NAME, props.__scopeMenu);
  const subContext = useMenuSubContext(SUB_CONTENT_NAME, props.__scopeMenu);
  const ref = useRef<HTMLDivElement>(null);
  const composedRefs = useComposedRefs(forwardedRef, ref);

  return (
    <Collection.Provider scope={props.__scopeMenu}>
      <Presence present={forceMount || context.open}>
        <Collection.Slot scope={props.__scopeMenu}>
          <MenuContentImpl
            id={subContext.contentId}
            {...subContentProps}
            ref={composedRefs}
            align={align}
            side={rootContext.dir === 'rtl' ? 'left' : 'right'}
            disableOutsidePointerEvents={false}
            disableOutsideScroll={false}
            trapFocus={false}
            onOpenAutoFocus={(event) => {
              if (rootContext.isUsingKeyboardRef.current) ref.current?.focus();
              event.preventDefault();
            }}
            onCloseAutoFocus={(event) => event.preventDefault()}
            onFocusOutside={composeEventHandlers(props.onFocusOutside, (event) => {
              if (event.target !== subContext.trigger) context.onOpenChange(false);
            })}
            onKeyDown={composeEventHandlers(props.onKeyDown, (event) => {
              const isKeyDownInside = event.currentTarget.contains(event.target as HTMLElement);
              const isCloseKey = SUB_CLOSE_KEYS[rootContext.dir].includes(event.key);
              if (isKeyDownInside && isCloseKey) {
                context.onOpenChange(false);
                subContext.trigger?.focus();
                event.preventDefault();
              }
            })}
          />
        </Collection.Slot>
      </Presence>
    </Collection.Provider>
  );
}

/* -----------------------------------------------------------------------------------------------*/

function getOpenState(open: boolean) {
  return open ? 'open' : 'closed';
}

function isIndeterminate(checked?: CheckedState) {
  return checked === 'indeterminate';
}

function getCheckedState(checked: CheckedState) {
  return isIndeterminate(checked) ? 'indeterminate' : checked ? 'checked' : 'unchecked';
}

function focusFirst(candidates: HTMLElement[]) {
  const PREVIOUSLY_FOCUSED_ELEMENT = document.activeElement;
  for (const candidate of candidates) {
    if (candidate === PREVIOUSLY_FOCUSED_ELEMENT) return;
    candidate.focus();
    if (document.activeElement !== PREVIOUSLY_FOCUSED_ELEMENT) return;
  }
}

function wrapArray<T>(array: T[], startIndex: number) {
  return array.map<T>((_, index) => array[(startIndex + index) % array.length]!);
}

function getNextMatch(values: string[], search: string, currentMatch?: string) {
  const isRepeated = search.length > 1 && Array.from(search).every((char) => char === search[0]);
  const normalizedSearch = isRepeated ? search[0]! : search;
  const currentMatchIndex = currentMatch ? values.indexOf(currentMatch) : -1;
  let wrappedValues = wrapArray(values, Math.max(currentMatchIndex, 0));
  const excludeCurrentMatch = normalizedSearch.length === 1;
  if (excludeCurrentMatch) wrappedValues = wrappedValues.filter((v) => v !== currentMatch);
  const nextMatch = wrappedValues.find((value) => value.toLowerCase().startsWith(normalizedSearch.toLowerCase()));
  return nextMatch !== currentMatch ? nextMatch : undefined;
}

type Point = { x: number; y: number };
type Polygon = Point[];
type Side = 'left' | 'right';
type GraceIntent = { area: Polygon; side: Side };

function isPointInPolygon(point: Point, polygon: Polygon) {
  const { x, y } = point;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const ii = polygon[i]!;
    const jj = polygon[j]!;
    const xi = ii.x;
    const yi = ii.y;
    const xj = jj.x;
    const yj = jj.y;

    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }

  return inside;
}

function isPointerInGraceArea(event: PointerEvent, area?: Polygon) {
  if (!area) return false;
  const cursorPos = { x: event.clientX, y: event.clientY };
  return isPointInPolygon(cursorPos, area);
}

function whenMouse<E>(handler: PointerEventHandler<E>): PointerEventHandler<E> {
  return (event) => (event.pointerType === 'mouse' ? handler(event) : undefined);
}

export {
  createMenuScope,
  //
  Menu,
  MenuAnchor,
  MenuPortal,
  MenuContent,
  MenuGroup,
  MenuLabel,
  MenuItem,
  MenuCheckboxItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuItemIndicator,
  MenuSeparator,
  MenuArrow,
  MenuSub,
  MenuSubTrigger,
  MenuSubContent,
  //
  Menu as Root,
  MenuAnchor as Anchor,
  MenuPortal as Portal,
  MenuContent as Content,
  MenuGroup as Group,
  MenuLabel as Label,
  MenuItem as Item,
  MenuCheckboxItem as CheckboxItem,
  MenuRadioGroup as RadioGroup,
  MenuRadioItem as RadioItem,
  MenuItemIndicator as ItemIndicator,
  MenuSeparator as Separator,
  MenuArrow as Arrow,
  MenuSub as Sub,
  MenuSubTrigger as SubTrigger,
  MenuSubContent as SubContent,
};
export type {
  MenuProps,
  MenuAnchorProps,
  MenuPortalProps,
  MenuContentProps,
  MenuGroupProps,
  MenuLabelProps,
  MenuItemProps,
  MenuCheckboxItemProps,
  MenuRadioGroupProps,
  MenuRadioItemProps,
  MenuItemIndicatorProps,
  MenuSeparatorProps,
  MenuArrowProps,
  MenuSubProps,
  MenuSubTriggerProps,
  MenuSubContentProps,
};
