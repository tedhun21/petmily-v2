import { useCallback, useRef, type ComponentPropsWithRef, type ReactNode, type RefObject } from 'react';
import { useControllableState } from '@/hooks/useControllableState';
import { useComposedRefs } from '@/hooks/useComposedRefs';
import * as MenuPrimitive from '../menu';
import { createMenuScope } from '../menu';
import composeEventHandlers from '@/utils/copmoseEventHandlers';
import { Primitive } from '@/components/Primitive';
import { createContextScope, type Scope } from '@/hooks/create-context';

/* -------------------------------------------------------------------------------------------------
 * DropdownMenu
 * -----------------------------------------------------------------------------------------------*/

const DROPDOWN_MENU_NAME = 'DropdownMenu';

type ScopedProps<P> = P & { __scopeDropdownMenu?: Scope };
const [createDropdownMenuContext, createDropdownMenuScope] = createContextScope(DROPDOWN_MENU_NAME, [createMenuScope]);
const useMenuScope = createMenuScope();

type DropdownMenuContextValue = {
  triggerRef: RefObject<HTMLElement | null>;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenToggle: () => void;
  modal: boolean;
};

const [DropdownMenuProvider, useDropdownMenuContext] =
  createDropdownMenuContext<DropdownMenuContextValue>(DROPDOWN_MENU_NAME);

type DropdownMenuProps = {
  children?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  modal?: boolean;
};

function DropdownMenu(props: ScopedProps<DropdownMenuProps>) {
  const { __scopeDropdownMenu, children, open: controlledOpen, defaultOpen, onOpenChange, modal = true } = props;
  const menuScope = useMenuScope(__scopeDropdownMenu);
  const triggerRef = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useControllableState({
    prop: controlledOpen,
    defaultProp: defaultOpen ?? false,
    onChange: onOpenChange,
  });

  return (
    <DropdownMenuProvider
      scope={__scopeDropdownMenu}
      triggerRef={triggerRef}
      open={open}
      onOpenChange={setOpen}
      onOpenToggle={useCallback(() => setOpen((prev) => !prev), [setOpen])}
      modal={modal}
    >
      <MenuPrimitive.Root {...menuScope} open={open} onOpenChange={setOpen} modal={modal}>
        {children}
      </MenuPrimitive.Root>
    </DropdownMenuProvider>
  );
}

/* -------------------------------------------------------------------------------------------------
 * DropdownMenu Trigger
 * -----------------------------------------------------------------------------------------------*/

const TRIGGER_NAME = 'DropdownMenuTrigger';

type PrimitiveButtonProps = ComponentPropsWithRef<typeof Primitive.button>;
interface DropdownMenuTriggerProps extends PrimitiveButtonProps {}

function DropdownMenuTrigger(props: ScopedProps<DropdownMenuTriggerProps>) {
  const { __scopeDropdownMenu, ref: forwardedRef, onPointerDown, ...triggerProps } = props;
  const { triggerRef, open, onOpenToggle } = useDropdownMenuContext(TRIGGER_NAME, __scopeDropdownMenu);
  const menuScope = useMenuScope(__scopeDropdownMenu);
  const composedRef = useComposedRefs(forwardedRef, triggerRef);

  return (
    <MenuPrimitive.Anchor asChild {...menuScope}>
      <Primitive.button
        type="button"
        {...triggerProps}
        ref={composedRef}
        onPointerDown={composeEventHandlers(onPointerDown, (event) => {
          onOpenToggle();
          if (!open) event.preventDefault();
        })}
      />
    </MenuPrimitive.Anchor>
  );
}

/* -------------------------------------------------------------------------------------------------
 * DropdownMenu Portal
 * -----------------------------------------------------------------------------------------------*/

type MenuPortalProps = ComponentPropsWithRef<typeof MenuPrimitive.Portal>;
interface DropdownMenuPortalProps extends MenuPortalProps {}

function DropdownMenuPortal(props: ScopedProps<DropdownMenuPortalProps>) {
  const { __scopeDropdownMenu, ...portalProps } = props;
  const menuScope = useMenuScope(__scopeDropdownMenu);

  return <MenuPrimitive.Portal {...menuScope} {...portalProps} />;
}

/* -------------------------------------------------------------------------------------------------
 * DropdownMenu Content
 * -----------------------------------------------------------------------------------------------*/

const CONTENT_NAME = 'DropdownMenuContent';

type MenuContentProps = ComponentPropsWithRef<typeof MenuPrimitive.Content>;
interface DropdownMenuContentProps extends MenuContentProps {}

function DropdownMenuContent(props: ScopedProps<DropdownMenuContentProps>) {
  const { __scopeDropdownMenu, ref: forwardedRef, onInteractOutside, ...contentProps } = props;
  const menuScope = useMenuScope(__scopeDropdownMenu);
  const { modal } = useDropdownMenuContext(CONTENT_NAME, __scopeDropdownMenu);

  return (
    <MenuPrimitive.Content
      {...menuScope}
      {...contentProps}
      ref={forwardedRef}
      onInteractOutside={composeEventHandlers(onInteractOutside, (event) => {
        const originalEvent = event.detail?.originalEvent as PointerEvent;
        const ctrlLeftClick = originalEvent?.button === 0 && originalEvent.ctrlKey === true;
        const isRightClick = originalEvent?.button === 2 || ctrlLeftClick;
        if (!modal || isRightClick) {
          event.preventDefault();
        }
      })}
    />
  );
}

/* -------------------------------------------------------------------------------------------------
 * DropdownMenu Group
 * -----------------------------------------------------------------------------------------------*/

type MenuGroupProps = ComponentPropsWithRef<typeof MenuPrimitive.Group>;
interface DropdownMenuGroupProps extends MenuGroupProps {}

function DropdownMenuGroup(props: ScopedProps<DropdownMenuGroupProps>) {
  const { __scopeDropdownMenu, ref: forwardedRef, ...groupProps } = props;
  const menuScope = useMenuScope(__scopeDropdownMenu);
  return <MenuPrimitive.Group {...menuScope} {...groupProps} ref={forwardedRef} />;
}

/* -------------------------------------------------------------------------------------------------
 * DropdownMenu Label
 * -----------------------------------------------------------------------------------------------*/

type MenuLabelProps = ComponentPropsWithRef<typeof MenuPrimitive.Label>;
interface DropdownMenuLabelProps extends MenuLabelProps {}

function DropdownMenuLabel(props: ScopedProps<DropdownMenuLabelProps>) {
  const { __scopeDropdownMenu, ref: forwardedRef, ...labelProps } = props;
  const menuScope = useMenuScope(__scopeDropdownMenu);
  return <MenuPrimitive.Label {...menuScope} {...labelProps} ref={forwardedRef} />;
}

/* -------------------------------------------------------------------------------------------------
 * DropdownMenu Item
 * -----------------------------------------------------------------------------------------------*/

type MenuItemProps = ComponentPropsWithRef<typeof MenuPrimitive.Item>;
interface DropdownMenuItemProps extends MenuItemProps {}

function DropdownMenuItem(props: ScopedProps<DropdownMenuItemProps>) {
  const { __scopeDropdownMenu, ref: forwardedRef, ...itemProps } = props;
  const menuScope = useMenuScope(__scopeDropdownMenu);
  return <MenuPrimitive.Item {...menuScope} {...itemProps} ref={forwardedRef} />;
}

/* -------------------------------------------------------------------------------------------------
 * DropdownMenu CheckboxItem
 * -----------------------------------------------------------------------------------------------*/

type MenuCheckboxItemProps = ComponentPropsWithRef<typeof MenuPrimitive.CheckboxItem>;
interface DropdownMenuCheckboxItemProps extends MenuCheckboxItemProps {}

function DropdownMenuCheckboxItem(props: ScopedProps<DropdownMenuCheckboxItemProps>) {
  const { __scopeDropdownMenu, ref: forwardedRef, ...checkboxItemProps } = props;
  const menuScope = useMenuScope(__scopeDropdownMenu);
  return <MenuPrimitive.CheckboxItem {...menuScope} {...checkboxItemProps} ref={forwardedRef} />;
}

/* -------------------------------------------------------------------------------------------------
 * DropdownMenu RadioGroup
 * -----------------------------------------------------------------------------------------------*/

type MenuRadioGroupProps = ComponentPropsWithRef<typeof MenuPrimitive.RadioGroup>;
interface DropdownMenuRadioGroupProps extends MenuRadioGroupProps {}

function DropdownMenuRadioGroup(props: ScopedProps<DropdownMenuRadioGroupProps>) {
  const { __scopeDropdownMenu, ref: forwardedRef, ...radioGroupProps } = props;
  const menuScope = useMenuScope(__scopeDropdownMenu);
  return <MenuPrimitive.RadioGroup {...menuScope} {...radioGroupProps} ref={forwardedRef} />;
}

/* -------------------------------------------------------------------------------------------------
 * DropdownMenu RadioItem
 * -----------------------------------------------------------------------------------------------*/

type MenuRadioItemProps = ComponentPropsWithRef<typeof MenuPrimitive.RadioItem>;
interface DropdownMenuRadioItemProps extends MenuRadioItemProps {}

function DropdownMenuRadioItem(props: ScopedProps<DropdownMenuRadioItemProps>) {
  const { __scopeDropdownMenu, ref: forwardedRef, ...radioGroupProps } = props;
  const menuScope = useMenuScope(__scopeDropdownMenu);
  return <MenuPrimitive.RadioItem {...menuScope} {...radioGroupProps} ref={forwardedRef} />;
}

/* -------------------------------------------------------------------------------------------------
 * DropdownMenu ItemIndicator
 * -----------------------------------------------------------------------------------------------*/

type MenuItemIndicatorProps = ComponentPropsWithRef<typeof MenuPrimitive.ItemIndicator>;
interface DropdownMenuItemIndicatorProps extends MenuItemIndicatorProps {}

function DropdownMenuItemIndicator(props: ScopedProps<DropdownMenuItemIndicatorProps>) {
  const { __scopeDropdownMenu, ref: forwardedRef, ...itemIndicatorProps } = props;
  const menuScope = useMenuScope(__scopeDropdownMenu);
  return <MenuPrimitive.ItemIndicator {...menuScope} {...itemIndicatorProps} ref={forwardedRef} />;
}

/* -------------------------------------------------------------------------------------------------
 * DropdownMenu Separator
 * -----------------------------------------------------------------------------------------------*/

type MenuSeparatorProps = ComponentPropsWithRef<typeof MenuPrimitive.Separator>;
interface DropdownMenuSeparatorProps extends MenuSeparatorProps {}

function DropdownMenuSeparator(props: ScopedProps<DropdownMenuSeparatorProps>) {
  const { __scopeDropdownMenu, ref: forwardedRef, ...separatorProps } = props;
  const menuScope = useMenuScope(__scopeDropdownMenu);
  return <MenuPrimitive.Separator {...menuScope} {...separatorProps} ref={forwardedRef} />;
}

/* -------------------------------------------------------------------------------------------------
 * DropdownMenu Arrow
 * -----------------------------------------------------------------------------------------------*/

type MenuArrowProps = ComponentPropsWithRef<typeof MenuPrimitive.Arrow>;
interface DropdownMenuArrowProps extends MenuArrowProps {}

function DropdownMenuArrow(props: DropdownMenuArrowProps) {
  const { ref: forwardedRef, ...arrowProps } = props;
  return <MenuPrimitive.Arrow {...arrowProps} ref={forwardedRef} />;
}

/* -------------------------------------------------------------------------------------------------
 * DropdownMenu Sub
 * -----------------------------------------------------------------------------------------------*/

interface DropdownMenuSubProps {
  children?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?(open: boolean): void;
}

function DropdownMenuSub(props: ScopedProps<DropdownMenuSubProps>) {
  const { __scopeDropdownMenu, children, open: openProp, onOpenChange, defaultOpen } = props;
  const menuScope = useMenuScope(__scopeDropdownMenu);
  const [open, setOpen] = useControllableState({
    prop: openProp,
    defaultProp: defaultOpen ?? false,
    onChange: onOpenChange,
  });
  return (
    <MenuPrimitive.Sub {...menuScope} open={open} onOpenChange={setOpen}>
      {children}
    </MenuPrimitive.Sub>
  );
}

/* -------------------------------------------------------------------------------------------------
 * DropdownMenu SubTrigger
 * -----------------------------------------------------------------------------------------------*/

type MenuSubTriggerProps = ComponentPropsWithRef<typeof MenuPrimitive.SubTrigger>;
interface DropdownMenuSubTriggerProps extends MenuSubTriggerProps {}

function DropdownMenuSubTrigger(props: ScopedProps<DropdownMenuSubTriggerProps>) {
  const { __scopeDropdownMenu, ref: forwardedRef, ...subTriggerProps } = props;
  const menuScope = useMenuScope(__scopeDropdownMenu);

  return <MenuPrimitive.SubTrigger {...menuScope} {...subTriggerProps} ref={forwardedRef} />;
}

/* -------------------------------------------------------------------------------------------------
 * DropdownMenu SubContent
 * -----------------------------------------------------------------------------------------------*/

type MenuSubContentProps = ComponentPropsWithRef<typeof MenuPrimitive.SubContent>;
interface DropdownMenuSubContentProps extends MenuSubContentProps {}

function DropdownMenuSubContent(props: ScopedProps<DropdownMenuSubContentProps>) {
  const { __scopeDropdownMenu, ref: forwardedRef, ...subContentProps } = props;
  const menuScope = useMenuScope(__scopeDropdownMenu);
  return <MenuPrimitive.SubContent {...menuScope} {...subContentProps} ref={forwardedRef} />;
}

export {
  createDropdownMenuScope,
  //
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuPortal,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuItemIndicator,
  DropdownMenuSeparator,
  DropdownMenuArrow,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  //
  DropdownMenu as Root,
  DropdownMenuTrigger as Trigger,
  DropdownMenuPortal as Portal,
  DropdownMenuContent as Content,
  DropdownMenuGroup as Group,
  DropdownMenuLabel as Label,
  DropdownMenuItem as Item,
  DropdownMenuCheckboxItem as CheckboxItem,
  DropdownMenuRadioGroup as RadioGroup,
  DropdownMenuRadioItem as RadioItem,
  DropdownMenuItemIndicator as ItemIndicator,
  DropdownMenuSeparator as Separator,
  DropdownMenuArrow as Arrow,
  DropdownMenuSub as Sub,
  DropdownMenuSubTrigger as SubTrigger,
  DropdownMenuSubContent as SubContent,
};
export type {
  DropdownMenuProps,
  DropdownMenuTriggerProps,
  DropdownMenuPortalProps,
  DropdownMenuContentProps,
  DropdownMenuGroupProps,
  DropdownMenuLabelProps,
  DropdownMenuItemProps,
  DropdownMenuCheckboxItemProps,
  DropdownMenuRadioGroupProps,
  DropdownMenuRadioItemProps,
  DropdownMenuItemIndicatorProps,
  DropdownMenuSeparatorProps,
  DropdownMenuArrowProps,
  DropdownMenuSubProps,
  DropdownMenuSubTriggerProps,
  DropdownMenuSubContentProps,
};
