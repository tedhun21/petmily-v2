import {
  useRef,
  Children,
  useCallback,
  type ReactNode,
  type RefObject,
  type ComponentPropsWithRef,
  type ComponentRef,
  useMemo,
  useLayoutEffect,
  type Dispatch,
  type SetStateAction,
  useId,
  useState,
} from 'react';
import { Presence } from '../presence';
import { useControllableState } from '@/hooks/useControllableState';
import { Primitive } from '@/components/Primitive';
import composeEventHandlers from '@/utils/copmoseEventHandlers';
import { Portal as PortalPrimitive } from '../utils/portal/portal';
import RemoveScroll from '../RemoveScroll/RemoveScroll';
import { DismissableLayer, useDismissableLayerSurface } from '../dimissable-layer/dismissable-layer';
import { useComposedRefs } from '@/hooks/useComposedRefs';
import { createContextScope, type Scope } from '@/hooks/create-context';
import {
  FocusScope,
  FocusScopeBranchProvider,
  useFocusScopeBranchRegistry,
  type FocusScopeBranchRegistry,
  type FocusScopeProps,
} from '../focus-scope/focus-scope';
import { useFocusGuards } from '../focus-guards/focus-guards';

/* -----------------------------------------------------------------------------------------------------
 * Dialog
 * ---------------------------------------------------------------------------------------------------*/

const DIALOG_NAME = 'Dialog';

type ScopedProps<P> = P & { __scopeDialog?: Scope };
const [createDialogContext, createDialogScope] = createContextScope(DIALOG_NAME);

type DialogContextValue = {
  triggerRef: RefObject<HTMLButtonElement | null>;
  contentRef: RefObject<DialogContentElement | null>;
  contentId: string;
  titleId: string;
  descriptionId: string;
  titlePresent: boolean;
  descriptionPresent: boolean;
  setTitleCount: Dispatch<SetStateAction<number>>;
  setDescriptionCount: Dispatch<SetStateAction<number>>;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenToggle: () => void;
  modal: boolean;
  branchNodes: HTMLElement[];
  branchRegistry: FocusScopeBranchRegistry;
};

const [DialogProvider, useDialogContext] = createDialogContext<DialogContextValue>(DIALOG_NAME);

interface DialogProps {
  children?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  modal?: boolean;
}

function Dialog(props: ScopedProps<DialogProps>) {
  const { __scopeDialog, children, open: controlledOpen, defaultOpen, onOpenChange, modal = true } = props;
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const contentRef = useRef<DialogContentElement | null>(null);
  const { nodes: branchNodes, registry: branchRegistry } = useFocusScopeBranchRegistry();
  const [open, setOpen] = useControllableState({
    prop: controlledOpen,
    defaultProp: defaultOpen ?? false,
    onChange: onOpenChange,
  });

  const [titleCount, setTitleCount] = useState(0);
  const [descriptionCount, setDescriptionCount] = useState(0);

  return (
    <DialogProvider
      scope={__scopeDialog}
      triggerRef={triggerRef}
      contentRef={contentRef}
      contentId={useId()}
      titleId={useId()}
      descriptionId={useId()}
      titlePresent={titleCount > 0}
      descriptionPresent={descriptionCount > 0}
      setTitleCount={setTitleCount}
      setDescriptionCount={setDescriptionCount}
      open={open}
      onOpenChange={setOpen}
      onOpenToggle={useCallback(() => setOpen((prev) => !prev), [setOpen])}
      modal={modal}
      branchNodes={branchNodes}
      branchRegistry={branchRegistry}
    >
      {children}
    </DialogProvider>
  );
}

/* -----------------------------------------------------------------------------------------------------
 * Dialog Trigger
 * ---------------------------------------------------------------------------------------------------*/

const TRIGGER_NAME = 'DialogTrigger';

type PrimitiveButtonProps = ComponentPropsWithRef<typeof Primitive.button>;
interface DialogTriggerProps extends PrimitiveButtonProps {}

function DialogTrigger(props: ScopedProps<DialogTriggerProps>) {
  const { __scopeDialog, ref: forwardedRef, onClick, ...triggerProps } = props;
  const { triggerRef, onOpenToggle } = useDialogContext(TRIGGER_NAME, __scopeDialog);
  const composedRef = useComposedRefs(forwardedRef, triggerRef);

  return (
    <Primitive.button
      type="button"
      {...triggerProps}
      ref={composedRef}
      onClick={composeEventHandlers(onClick, onOpenToggle)}
    />
  );
}

/* -----------------------------------------------------------------------------------------------------
 * Dialog Portal
 * ---------------------------------------------------------------------------------------------------*/

const PORTAL_NAME = 'DialogPortal';

type PortalContextValue = { forceMount?: true };
const [PortalProvider, usePortalContext] = createDialogContext<PortalContextValue>(PORTAL_NAME, {
  forceMount: undefined,
});

type PortalProps = ComponentPropsWithRef<typeof PortalPrimitive>;
interface DialogPortalProps extends PortalProps {
  forceMount?: true;
}

function DialogPortal(props: ScopedProps<DialogPortalProps>) {
  const { __scopeDialog, children, forceMount, ...portalProps } = props;
  const context = useDialogContext(PORTAL_NAME, __scopeDialog);

  return (
    <PortalProvider scope={__scopeDialog} forceMount={forceMount}>
      {Children.map(children, (child) => (
        <Presence present={forceMount || context.open}>
          <PortalPrimitive asChild {...portalProps}>
            {child}
          </PortalPrimitive>
        </Presence>
      ))}
    </PortalProvider>
  );
}

/* -----------------------------------------------------------------------------------------------------
 * Dialog Overlay
 * ---------------------------------------------------------------------------------------------------*/

const OVERLAY_NAME = 'DialogOverlay';

interface DialogOverlayProps extends DialogOverlayImplProps {
  forceMount?: true;
}

function DialogOverlay(props: ScopedProps<DialogOverlayProps>) {
  const portalContext = usePortalContext(OVERLAY_NAME, props.__scopeDialog);
  const { ref: forwardedRef, forceMount = portalContext.forceMount, ...overlayProps } = props;
  const context = useDialogContext(OVERLAY_NAME, props.__scopeDialog);

  return context.modal ? (
    <Presence present={forceMount || context.open}>
      <DialogOverlayImpl {...overlayProps} ref={forwardedRef} />
    </Presence>
  ) : null;
}

type PrimitiveDivProps = ComponentPropsWithRef<typeof Primitive.div>;
interface DialogOverlayImplProps extends PrimitiveDivProps {}

function DialogOverlayImpl(props: ScopedProps<DialogOverlayImplProps>) {
  const { __scopeDialog, ref: forwardedRef, ...overlayProps } = props;
  const context = useDialogContext(OVERLAY_NAME, __scopeDialog);

  const registerDismissableSurface = useDismissableLayerSurface();
  const composedRefs = useComposedRefs(forwardedRef, registerDismissableSurface);

  return (
    <RemoveScroll
      asChild
      allowPinchZoom
      shards={useMemo(
        () => [context.contentRef, ...context.branchNodes.map((node) => ({ current: node }))],
        [context.contentRef, context.branchNodes],
      )}
    >
      <Primitive.div data-state={getState(context.open)} {...overlayProps} ref={composedRefs} />
    </RemoveScroll>
  );
}

/* -----------------------------------------------------------------------------------------------------
 * Dialog Content
 * ---------------------------------------------------------------------------------------------------*/

const CONTENT_NAME = 'DialogContent';

type DialogContentElement = DialogContentImplElement;
interface DialogContentProps extends DialogContentTypeProps {
  forceMount?: true;
}

function DialogContent(props: ScopedProps<DialogContentProps>) {
  const portalContext = usePortalContext(CONTENT_NAME, props.__scopeDialog);
  const { ref: forwardedRef, forceMount = portalContext.forceMount, ...contentProps } = props;
  const context = useDialogContext(CONTENT_NAME, props.__scopeDialog);

  return (
    <Presence present={forceMount || context.open}>
      {context.modal ? (
        <DialogContentModal {...contentProps} ref={forwardedRef} />
      ) : (
        <DialogContentNonModal {...contentProps} ref={forwardedRef} />
      )}
    </Presence>
  );
}

interface DialogContentTypeProps extends Omit<DialogContentImplProps, 'trapFocus' | 'disableOutsidePointerEvents'> {}

function DialogContentModal(props: ScopedProps<DialogContentTypeProps>) {
  const { ref: forwardedRef, onPointerDownOutside, ...modalProps } = props;
  const context = useDialogContext(CONTENT_NAME, props.__scopeDialog);
  const contentRef = useRef<HTMLDivElement>(null);
  const composedRefs = useComposedRefs(forwardedRef, context.contentRef, contentRef);

  return (
    <DialogContentImpl
      {...modalProps}
      ref={composedRefs}
      trapFocus={context.open}
      disableOutsidePointerEvents={context.open}
      onCloseAutoFocus={composeEventHandlers(props.onCloseAutoFocus, (event) => {
        event.preventDefault();
        context.triggerRef.current?.focus();
      })}
      onPointerDownOutside={composeEventHandlers(onPointerDownOutside, (event) => {
        const originalEvent = event.detail.originalEvent;
        const ctrlLeftClick = originalEvent.button === 0 && originalEvent.ctrlKey === true;
        const isRightClick = originalEvent.button === 2 || ctrlLeftClick;
        if (isRightClick) event.preventDefault();
      })}
      onFocusOutside={composeEventHandlers(props.onFocusOutside, (event) => {
        event.preventDefault();
      })}
    />
  );
}

function DialogContentNonModal(props: ScopedProps<DialogContentTypeProps>) {
  const { ref: forwardedRef, ...modalProps } = props;
  const context = useDialogContext(CONTENT_NAME, props.__scopeDialog);
  const hasInteractedOutsideRef = useRef(false);
  const hasPointerDownOutsideRef = useRef(false);

  return (
    <DialogContentImpl
      {...modalProps}
      ref={forwardedRef}
      disableOutsidePointerEvents={false}
      onCloseAutoFocus={(event) => {
        props.onCloseAutoFocus?.(event);

        if (!event.defaultPrevented) {
          if (!hasInteractedOutsideRef.current) context.triggerRef.current?.focus();
          event.preventDefault();
        }
      }}
      onInteractOutside={(event) => {
        props.onInteractOutside?.(event);

        if (!event.defaultPrevented) {
          hasInteractedOutsideRef.current = true;
          if (event.detail.originalEvent.type === 'pointerdown') {
            hasPointerDownOutsideRef.current = true;
          }
        }

        const target = event.target as HTMLElement;
        const targetIsTrigger = context.triggerRef.current?.contains(target);
        if (targetIsTrigger) event.preventDefault();

        if (event.detail.originalEvent.type === 'foucsin' && hasPointerDownOutsideRef.current) {
          event.preventDefault();
        }
      }}
    />
  );
}

type DialogContentImplElement = ComponentRef<typeof DismissableLayer>;
type DismissableLayerProps = ComponentPropsWithRef<typeof DismissableLayer>;
interface DialogContentImplProps extends Omit<DismissableLayerProps, 'onDismiss'> {
  trapFocus?: FocusScopeProps['trapped'];
  onOpenAutoFocus?: FocusScopeProps['onMountAutoFocus'];
  onCloseAutoFocus?: FocusScopeProps['onUnmountAutoFocus'];
}

function DialogContentImpl(props: ScopedProps<DialogContentImplProps>) {
  const {
    __scopeDialog,
    ref: forwardedRef,
    children,
    trapFocus,
    onOpenAutoFocus,
    onCloseAutoFocus,
    ...contentProps
  } = props;
  const context = useDialogContext(CONTENT_NAME, __scopeDialog);
  useFocusGuards();

  return (
    <FocusScopeBranchProvider registry={context.branchRegistry}>
      <FocusScope
        asChild
        loop
        trapped={trapFocus}
        branches={context.branchNodes}
        onMountAutoFocus={onOpenAutoFocus}
        onUnmountAutoFocus={onCloseAutoFocus}
      >
        <DismissableLayer
          role="dialog"
          id={context.contentId}
          aria-labelledby={context.titlePresent ? context.titleId : undefined}
          data-state={getState(context.open)}
          {...contentProps}
          ref={forwardedRef}
          deferPointerDownOutside
          onDismiss={() => context.onOpenChange(false)}
        >
          {children}
        </DismissableLayer>
      </FocusScope>
    </FocusScopeBranchProvider>
  );
}

/* -----------------------------------------------------------------------------------------------------
 * Dialog Title
 * ---------------------------------------------------------------------------------------------------*/

const TITLE_NAME = 'DialogTitle';

type PrimitiveHeading2Props = ComponentPropsWithRef<typeof Primitive.h2>;
interface DialogTitleProps extends PrimitiveHeading2Props {}

function DialogTitle(props: ScopedProps<DialogTitleProps>) {
  const { __scopeDialog, ref: forwardedRef, ...titleProps } = props;
  const context = useDialogContext(TITLE_NAME, props.__scopeDialog);

  useLayoutEffect(() => {
    context.setTitleCount((count) => count + 1);
    return () => context.setTitleCount((count) => count - 1);
  }, [context.setTitleCount]);
  return <Primitive.h2 id={context.titleId} {...titleProps} ref={forwardedRef} />;
}

/* -----------------------------------------------------------------------------------------------------
 * Dialog Description
 * ---------------------------------------------------------------------------------------------------*/

const DESCRIPTION_NAME = 'DialogDescription';

type PrimitiveParagraphProps = ComponentPropsWithRef<typeof Primitive.p>;
interface DialogDescriptionProps extends PrimitiveParagraphProps {}

function DialogDescription(props: ScopedProps<DialogDescriptionProps>) {
  const { __scopeDialog, ref: forwardedRef, ...descriptionProps } = props;
  const context = useDialogContext(DESCRIPTION_NAME, __scopeDialog);

  useLayoutEffect(() => {
    context.setDescriptionCount((count) => count + 1);
    return () => context.setDescriptionCount((count) => count - 1);
  }, [context.setDescriptionCount]);

  return <Primitive.p id={context.descriptionId} {...descriptionProps} ref={forwardedRef} />;
}

/* -----------------------------------------------------------------------------------------------------
 * Dialog Close
 * ---------------------------------------------------------------------------------------------------*/

const CLOSE_NAME = 'DialogClose';

interface DialogCloseProps extends PrimitiveButtonProps {}

function DialogClose(props: ScopedProps<DialogCloseProps>) {
  const { __scopeDialog, ref: forwardedRef, onClick, ...closeProps } = props;
  const context = useDialogContext(CLOSE_NAME, __scopeDialog);

  return (
    <Primitive.button
      type="button"
      {...closeProps}
      ref={forwardedRef}
      onClick={composeEventHandlers(onClick, () => context.onOpenChange(false))}
    />
  );
}

/* -----------------------------------------------------------------------------------------------*/

function getState(open: boolean) {
  return open ? 'open' : 'closed';
}

export {
  createDialogScope,
  //
  Dialog,
  DialogTrigger,
  DialogPortal,
  DialogOverlay,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
  //
  Dialog as Root,
  DialogTrigger as Trigger,
  DialogPortal as Portal,
  DialogOverlay as Overlay,
  DialogContent as Content,
  DialogTitle as Title,
  DialogDescription as Description,
  DialogClose as Close,
};
export type {
  DialogProps,
  DialogTriggerProps,
  DialogPortalProps,
  DialogOverlayProps,
  DialogContentProps,
  DialogTitleProps,
  DialogDescriptionProps,
  DialogCloseProps,
};
