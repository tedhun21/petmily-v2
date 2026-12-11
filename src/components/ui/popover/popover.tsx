import { useControllableState } from '@/hooks/useControllableState';
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type ComponentRef,
  type Dispatch,
  type ReactNode,
  type RefObject,
  type SetStateAction,
} from 'react';
import * as PopperPrimitive from '../popper/popper';
import { createPopperScope } from '../popper/popper';
import { Primitive } from '@/components/Primitive';
import { useComposedRefs } from '@/hooks/useComposedRefs';
import composeEventHandlers from '@/utils/copmoseEventHandlers';
import { Presence } from '../presence';
import { Portal as PortalPrimitive } from '../utils/portal/portal';
import { DismissableLayer } from '../dimissable-layer/dismissable-layer';
import RemoveScroll from '../RemoveScroll/RemoveScroll';
import { createContextScope, type Scope } from '@/hooks/create-context';
import {
  FocusScope,
  FocusScopeBranchProvider,
  useFocusScopeBranch,
  useFocusScopeBranchRegistry,
  type FocusScopeBranchRegistry,
  type FocusScopeProps,
} from '../focus-scope';
import { useFocusGuards } from '../focus-guards';

/* -------------------------------------------------------------------------------------------------
 * Popover
 * -----------------------------------------------------------------------------------------------*/

const POPOVER_NAME = 'Popper';

type ScopedProps<P> = P & { __scopePopover?: Scope };
const [createPopoverContext, createPopoverScope] = createContextScope(POPOVER_NAME);
const usePopperScope = createPopperScope();

type PopoverContextValue = {
  triggerRef: RefObject<HTMLButtonElement | null>;
  contentId: string;
  titleId: string;
  descriptionId: string;
  titlePresent: boolean;
  descriptionPresent: boolean;
  setTitleCount: Dispatch<SetStateAction<number>>;
  setDescriptionCount: Dispatch<SetStateAction<number>>;
  open: boolean;
  onOpenChange(open: boolean): void;
  onOpenToggle(): void;
  hasCustomAnchor: boolean;
  onCustomAnchorAdd(): void;
  onCustomAnchorRemove(): void;
  modal: boolean;
};

const [PopoverProvider, usePopoverContext] = createPopoverContext<PopoverContextValue>(POPOVER_NAME);

interface PopoverProps {
  children?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  modal?: boolean;
}

function Popover(props: ScopedProps<PopoverProps>) {
  const { __scopePopover, children, open: openProp, defaultOpen, onOpenChange, modal = false } = props;
  const popperScope = usePopperScope(__scopePopover);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const [hasCustomAnchor, setHasCustomAnchor] = useState(false);
  const [titleCount, setTitleCount] = useState(0);
  const [descriptionCount, setDescriptionCount] = useState(0);
  const [open, setOpen] = useControllableState({
    prop: openProp,
    defaultProp: defaultOpen ?? false,
    onChange: onOpenChange,
  });

  return (
    <PopperPrimitive.Root {...popperScope}>
      <PopoverProvider
        scope={__scopePopover}
        contentId={useId()}
        titleId={useId()}
        descriptionId={useId()}
        titlePresent={titleCount > 0}
        descriptionPresent={descriptionCount > 0}
        setTitleCount={setTitleCount}
        setDescriptionCount={setDescriptionCount}
        triggerRef={triggerRef}
        open={open}
        onOpenChange={setOpen}
        onOpenToggle={useCallback(() => setOpen((prev) => !prev), [setOpen])}
        hasCustomAnchor={hasCustomAnchor}
        onCustomAnchorAdd={useCallback(() => setHasCustomAnchor(true), [])}
        onCustomAnchorRemove={useCallback(() => setHasCustomAnchor(false), [])}
        modal={modal}
      >
        {children}
      </PopoverProvider>
    </PopperPrimitive.Root>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Popover Anchor
 * -----------------------------------------------------------------------------------------------*/

const ANCHOR_NAME = 'PopoverAnchor';

type PopperAnchorProps = ComponentPropsWithRef<typeof PopperPrimitive.Anchor>;
interface PopoverAnchorProps extends PopperAnchorProps {}

function PopoverAnchor(props: ScopedProps<PopoverAnchorProps>) {
  const { __scopePopover, ref: forwardedRef, ...anchorProps } = props;
  const { onCustomAnchorAdd, onCustomAnchorRemove } = usePopoverContext(ANCHOR_NAME, __scopePopover);
  const popperScope = usePopperScope(__scopePopover);

  useEffect(() => {
    onCustomAnchorAdd();
    return () => onCustomAnchorRemove();
  }, [onCustomAnchorAdd, onCustomAnchorRemove]);

  return <PopperPrimitive.Anchor {...popperScope} {...anchorProps} ref={forwardedRef} />;
}

/* -------------------------------------------------------------------------------------------------
 * Popover Trigger
 * -----------------------------------------------------------------------------------------------*/

const TRIGGER_NAME = 'PopoverTrigger';

type PrimitiveButtonProps = ComponentPropsWithRef<typeof Primitive.button>;
interface PopoverTriggerProps extends PrimitiveButtonProps {}

function PopoverTrigger(props: ScopedProps<PopoverTriggerProps>) {
  const { __scopePopover, ref: forwardedRef, onClick, ...triggerProps } = props;
  const { triggerRef, onOpenToggle, hasCustomAnchor } = usePopoverContext(TRIGGER_NAME, __scopePopover);
  const popperScope = usePopperScope(__scopePopover);

  const composedRefs = useComposedRefs(forwardedRef, triggerRef);

  const trigger = (
    <Primitive.button
      type="button"
      {...triggerProps}
      ref={composedRefs}
      onClick={composeEventHandlers(onClick, onOpenToggle)}
    />
  );

  return hasCustomAnchor ? (
    trigger
  ) : (
    <PopperPrimitive.Anchor asChild {...popperScope}>
      {trigger}
    </PopperPrimitive.Anchor>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Popover Portal
 * -----------------------------------------------------------------------------------------------*/

const PORTAL_NAME = 'PopoverPortal';

type PortalContextValue = { forceMount?: true };
const [PortalProvider, usePortalContext] = createPopoverContext<PortalContextValue>(PORTAL_NAME, {
  forceMount: undefined,
});

type PortalProps = ComponentPropsWithRef<typeof PortalPrimitive>;
interface PopoverPortalProps {
  children?: ReactNode;
  container?: PortalProps['container'];
  forceMount?: true;
}

function PopoverPortal(props: ScopedProps<PopoverPortalProps>) {
  const { __scopePopover, children, forceMount, ...portalProps } = props;
  const context = usePopoverContext(PORTAL_NAME, __scopePopover);

  return (
    <PortalProvider scope={__scopePopover} forceMount={forceMount}>
      <Presence present={forceMount || context.open}>
        <PortalPrimitive asChild {...portalProps}>
          {children}
        </PortalPrimitive>
      </Presence>
    </PortalProvider>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Popover Content
 * -----------------------------------------------------------------------------------------------*/

const CONTENT_NAME = 'PopoverContent';

interface PopoverContentProps extends PopoverContentTypeProps {
  forceMount?: true;
}

function PopoverContent(props: ScopedProps<PopoverContentProps>) {
  const portalContext = usePortalContext(CONTENT_NAME, props.__scopePopover);
  const { ref: forwardedRef, forceMount = portalContext.forceMount, ...contentProps } = props;
  const context = usePopoverContext(CONTENT_NAME, props.__scopePopover);

  return (
    <Presence present={forceMount || context.open}>
      {context.modal ? (
        <PopoverContentModal {...contentProps} ref={forwardedRef} />
      ) : (
        <PopoverContentNonModal {...contentProps} ref={forwardedRef} />
      )}
    </Presence>
  );
}

interface PopoverContentTypeProps extends Omit<
  PopoverContentImplProps,
  'trapFocus' | 'disableOutsidePointerEvents' | 'branchRegistry' | 'branchNodes'
> {}

function PopoverContentModal(props: ScopedProps<PopoverContentTypeProps>) {
  const { ref: forwardedRef, ...modalProps } = props;
  const context = usePopoverContext(CONTENT_NAME, props.__scopePopover);
  const contentRef = useRef<HTMLDivElement>(null);
  const composedRefs = useComposedRefs(forwardedRef, contentRef);
  const isRightClickOutsideRef = useRef(false);
  const { nodes: branchNodes, registry: branchRegistry } = useFocusScopeBranchRegistry();

  return (
    <RemoveScroll asChild allowPinchZoom shards={useMemo(() => [], [])}>
      <PopoverContentImpl
        {...modalProps}
        ref={composedRefs}
        branchNodes={branchNodes}
        branchRegistry={branchRegistry}
        trapFocus={context.open}
        disableOutsidePointerEvents
        onCloseAutoFocus={composeEventHandlers(props.onCloseAutoFocus, (event) => {
          event.preventDefault();
          if (!isRightClickOutsideRef.current) context.triggerRef.current?.focus();
        })}
        onPointerDownOutside={composeEventHandlers(
          props.onPointerDownOutside,
          (event) => {
            const originalEvent = event.detail.originalEvent;
            const ctrlLeftClick = originalEvent.button === 0 && originalEvent.ctrlKey === true;
            const isRightClick = originalEvent.button === 2 || ctrlLeftClick;

            isRightClickOutsideRef.current = isRightClick;
          },
          { checkForDefaultPrevented: false },
        )}
        onFocusOutside={composeEventHandlers(props.onFocusOutside, (event) => event.preventDefault(), {
          checkForDefaultPrevented: false,
        })}
      />
    </RemoveScroll>
  );
}

function PopoverContentNonModal(props: ScopedProps<PopoverContentTypeProps>) {
  const { __scopePopover, ref: forwardedRef, onInteractOutside, ...modalProps } = props;
  const { triggerRef } = usePopoverContext(CONTENT_NAME, __scopePopover);

  return (
    <PopoverContentImpl
      {...modalProps}
      ref={forwardedRef}
      onInteractOutside={(event) => {
        onInteractOutside?.(event);

        const target = event.target as HTMLElement;
        const targetIsTrigger = triggerRef.current?.contains(target);
        if (targetIsTrigger) event.preventDefault();
      }}
    />
  );
}

/* -----------------------------------------------------------------------------------------------*/

type PopoverContentImplElement = ComponentRef<typeof PopperPrimitive.Content>;
type DismissableLayerProps = ComponentPropsWithRef<typeof DismissableLayer>;
type PopperContentProps = ComponentPropsWithRef<typeof PopperPrimitive.Content>;
interface PopoverContentImplProps extends PopperContentProps, Omit<DismissableLayerProps, 'onDismiss'> {
  trapFocus?: FocusScopeProps['trapped'];
  onOpenAutoFocus?: FocusScopeProps['onMountAutoFocus'];
  onCloseAutoFocus?: FocusScopeProps['onUnmountAutoFocus'];
  branchNodes?: HTMLElement[];
  branchRegistry?: FocusScopeBranchRegistry;
}

function PopoverContentImpl(props: ScopedProps<PopoverContentImplProps>) {
  const {
    __scopePopover,
    ref: forwardedRef,
    trapFocus,
    onOpenAutoFocus,
    onCloseAutoFocus,
    disableOutsidePointerEvents,
    onEscapeKeyDown,
    onPointerDownOutside,
    onFocusOutside,
    onInteractOutside,
    branchNodes,
    branchRegistry,
    ...contentProps
  } = props;
  const context = usePopoverContext(CONTENT_NAME, __scopePopover);
  const popperScope = usePopperScope(__scopePopover);

  const [contentNode, setContentNode] = useState<PopoverContentImplElement | null>(null);
  const composedRefs = useComposedRefs(forwardedRef, setContentNode);
  useFocusScopeBranch(contentNode);

  useFocusGuards();

  return (
    <FocusScopeBranchProvider registry={branchRegistry}>
      <FocusScope
        asChild
        loop
        trapped={trapFocus}
        branches={branchNodes}
        onMountAutoFocus={onOpenAutoFocus}
        onUnmountAutoFocus={onCloseAutoFocus}
      >
        <DismissableLayer
          asChild
          disableOutsidePointerEvents={disableOutsidePointerEvents}
          onInteractOutside={onInteractOutside}
          onEscapeKeyDown={onEscapeKeyDown}
          onPointerDownOutside={onPointerDownOutside}
          onFocusOutside={onFocusOutside}
          onDismiss={() => context.onOpenChange(false)}
        >
          <PopperPrimitive.Content
            data-state={getOpenState(context.open)}
            role="dialog"
            id={context.contentId}
            {...popperScope}
            {...contentProps}
            ref={composedRefs}
            style={{
              ...contentProps.style,
              ...{
                '--popover-content-transform-origin': 'var(--popper-transform-origin)',
                '--popover-content-available-width': 'var(--popper-content-available-width)',
                '--popover-coontent-available-height': 'var(--popper-content-available-height)',
                '--popover-trigger-width': 'var(--popper-anchor-width)',
                '--popover-trigger-heightt': 'var(--popper-anchor-height)',
              },
            }}
          />
        </DismissableLayer>
      </FocusScope>
    </FocusScopeBranchProvider>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Popover Title
 * -----------------------------------------------------------------------------------------------*/

const TITLE_NAME = 'PopoverTitle';

type PrimitiveHeading2Props = ComponentPropsWithRef<typeof Primitive.h2>;
interface PopoverTitleProps extends PrimitiveHeading2Props {}

function PopoverTitle(props: ScopedProps<PopoverTitleProps>) {
  const { __scopePopover, ref: forwardedRef, ...titleProps } = props;
  const context = usePopoverContext(TITLE_NAME, __scopePopover);
  useLayoutEffect(() => {
    context.setTitleCount((count) => count + 1);
    return () => context.setTitleCount((count) => count - 1);
  }, [context.setTitleCount]);
  return <Primitive.h2 id={context.titleId} {...titleProps} ref={forwardedRef} />;
}

/* -------------------------------------------------------------------------------------------------
 * Popover Description
 * -----------------------------------------------------------------------------------------------*/

const DESCRIPTION_NAME = 'PopoverDescription';

type PrimitiveParagraphProps = ComponentPropsWithRef<typeof Primitive.p>;
interface PopoverDescriptionProps extends PrimitiveParagraphProps {}

function PopoverDescription(props: ScopedProps<PopoverDescriptionProps>) {
  const { __scopePopover, ref: forwardedRef, ...descriptionProps } = props;
  const context = usePopoverContext(DESCRIPTION_NAME, __scopePopover);
  useLayoutEffect(() => {
    context.setDescriptionCount((count) => count + 1);
    return () => context.setDescriptionCount((count) => count - 1);
  }, [context.setDescriptionCount]);
  return <Primitive.p id={context.descriptionId} {...descriptionProps} ref={forwardedRef} />;
}

/* -------------------------------------------------------------------------------------------------
 * Popover Close
 * -----------------------------------------------------------------------------------------------*/

const CLOSE_NAME = 'PopoverClose';

interface PopoverCloseProps extends PrimitiveButtonProps {}

function PopoverClose(props: ScopedProps<PopoverCloseProps>) {
  const { __scopePopover, ref: forwardedRef, onClick, ...closeProps } = props;
  const { onOpenChange } = usePopoverContext(CLOSE_NAME, __scopePopover);
  return (
    <Primitive.button
      type="button"
      {...closeProps}
      ref={forwardedRef}
      onClick={composeEventHandlers(onClick, () => onOpenChange(false))}
    />
  );
}

/* -------------------------------------------------------------------------------------------------
 * Popover Arrow
 * -----------------------------------------------------------------------------------------------*/

type PopperArrowProps = ComponentPropsWithRef<typeof PopperPrimitive.Arrow>;
interface PopoverArrowProps extends PopperArrowProps {}

function PopoverArrow(props: ScopedProps<PopoverArrowProps>) {
  const { __scopePopover, ref: forwardedRef, ...arrowProps } = props;
  const popperScope = usePopperScope(__scopePopover);
  return <PopperPrimitive.Arrow {...popperScope} {...arrowProps} ref={forwardedRef} />;
}

/* -----------------------------------------------------------------------------------------------*/

function getOpenState(open: boolean) {
  return open ? 'open' : 'closed';
}

export {
  createPopoverScope,
  //
  Popover,
  PopoverAnchor,
  PopoverTrigger,
  PopoverPortal,
  PopoverContent,
  PopoverTitle,
  PopoverDescription,
  PopoverClose,
  PopoverArrow,
  //
  Popover as Root,
  PopoverAnchor as Anchor,
  PopoverTrigger as Trigger,
  PopoverPortal as Portal,
  PopoverContent as Content,
  PopoverTitle as Title,
  PopoverDescription as Description,
  PopoverClose as Close,
  PopoverArrow as Arrow,
};
export type {
  PopoverProps,
  PopoverAnchorProps,
  PopoverTriggerProps,
  PopoverPortalProps,
  PopoverContentProps,
  PopoverTitleProps,
  PopoverDescriptionProps,
  PopoverCloseProps,
  PopoverArrowProps,
};
