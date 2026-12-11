import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type ComponentRef,
} from 'react';
import { createContextScope, type Scope } from '@/hooks/create-context';
import { Primitive } from '@/components/Primitive';
import { useControllableState } from '@/hooks/useControllableState';
import composeEventHandlers from '@/utils/copmoseEventHandlers';
import { useComposedRefs } from '@/hooks/useComposedRefs';
import { Presence } from '../presence';

/* -------------------------------------------------------------------------------------------------
 * Collapsible
 * -----------------------------------------------------------------------------------------------*/

const COLLAPSIBLE_NAME = 'Collapsible';

type ScopedProps<P> = P & { __scopeCollapsible?: Scope };
const [createCollapsibleContext, createCollapsibleScope] = createContextScope(COLLAPSIBLE_NAME);

type CollapsibleContextValue = {
  contentId: string;
  disabled?: boolean;
  open: boolean;
  onOpenToggle(): void;
};

const [CollapsibleProvider, useCollapsibleContext] =
  createCollapsibleContext<CollapsibleContextValue>(COLLAPSIBLE_NAME);

type PrimitiveDivProps = ComponentPropsWithRef<typeof Primitive.div>;
interface CollapsibleProps extends PrimitiveDivProps {
  defaultOpen?: boolean;
  open?: boolean;
  disabled?: boolean;
  onOpenChange?(open: boolean): void;
}

function Collapsible(props: ScopedProps<CollapsibleProps>) {
  const {
    __scopeCollapsible,
    ref: forwardedRef,
    open: openProp,
    defaultOpen,
    disabled,
    onOpenChange,
    ...collapsibleProps
  } = props;

  const [open, setOpen] = useControllableState({
    prop: openProp,
    defaultProp: defaultOpen ?? false,
    onChange: onOpenChange,
  });

  return (
    <CollapsibleProvider
      scope={__scopeCollapsible}
      disabled={disabled}
      contentId={useId()}
      open={open}
      onOpenToggle={useCallback(() => setOpen((prevOpen) => !prevOpen), [setOpen])}
    >
      <Primitive.div
        data-state={getState(open)}
        data-disabled={disabled ? '' : undefined}
        {...collapsibleProps}
        ref={forwardedRef}
      />
    </CollapsibleProvider>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Collapsible Trigger
 * -----------------------------------------------------------------------------------------------*/

const TRRIGGER_NAME = 'CollapsibleTriggger';

type PrimitiveButtonProps = ComponentPropsWithRef<typeof Primitive.button>;
interface CollapsibleTriggerProps extends PrimitiveButtonProps {}

function CollapsibleTrigger(props: ScopedProps<CollapsibleTriggerProps>) {
  const { __scopeCollapsible, ref: forwardedRef, ...triggerProps } = props;
  const context = useCollapsibleContext(TRRIGGER_NAME, __scopeCollapsible);

  return (
    <Primitive.button
      type="button"
      data-state={getState(context.open)}
      data-disabled={context.disabled ? '' : undefined}
      disabled={context.disabled}
      {...triggerProps}
      ref={forwardedRef}
      onClick={composeEventHandlers(props.onClick, context.onOpenToggle)}
    />
  );
}

/* -------------------------------------------------------------------------------------------------
 * Collapsible Content
 * -----------------------------------------------------------------------------------------------*/

const CONTENT_NAME = 'CollapsibleContent';

interface CollapsibleContentProps extends Omit<CollapsibleContentImplProps, 'present'> {
  forceMount?: true;
}

function CollapsibleContent(props: ScopedProps<CollapsibleContentProps>) {
  const { ref: forwardedRef, forceMount, ...contentProps } = props;
  const context = useCollapsibleContext(CONTENT_NAME, props.__scopeCollapsible);
  return (
    <Presence present={forceMount || context.open}>
      {({ present }) => <CollapsibleContentImpl {...contentProps} ref={forwardedRef} present={present} />}
    </Presence>
  );
}

/* -----------------------------------------------------------------------------------------------*/

type CollapsibleContentImplElement = ComponentRef<typeof Primitive.div>;
interface CollapsibleContentImplProps extends PrimitiveDivProps {
  present: boolean;
}

function CollapsibleContentImpl(props: ScopedProps<CollapsibleContentImplProps>) {
  const { __scopeCollapsible, ref: forwardedRef, present, children, ...contentProps } = props;
  const context = useCollapsibleContext(CONTENT_NAME, __scopeCollapsible);
  const [isPresent, setIsPresent] = useState(present);
  const ref = useRef<CollapsibleContentImplElement>(null);
  const composedRefs = useComposedRefs(forwardedRef, ref);
  const heightRef = useRef<number | undefined>(0);
  const height = heightRef.current;
  const widthRef = useRef<number | undefined>(0);
  const width = widthRef.current;
  const isOpen = context.open || isPresent;
  const isMountAnimationPreventedRef = useRef(isOpen);
  const originalStylesRef = useRef<Record<string, string>>(undefined);

  useEffect(() => {
    const rAF = requestAnimationFrame(() => (isMountAnimationPreventedRef.current = false));
    return () => cancelAnimationFrame(rAF);
  }, []);

  useLayoutEffect(() => {
    const node = ref.current;
    if (node) {
      originalStylesRef.current = originalStylesRef.current || {
        transitionDuration: node.style.transitionDuration,
        animationName: node.style.animationName,
      };
      node.style.transitionDuration = '0s';
      node.style.animationName = 'none';

      const rect = node.getBoundingClientRect();
      heightRef.current = rect.height;
      widthRef.current = rect.width;

      if (!isMountAnimationPreventedRef.current) {
        node.style.transitionDuration = originalStylesRef.current.transitionDuration!;
        node.style.animationName = originalStylesRef.current.animationName;
      }

      setIsPresent(present);
    }
  }, [context.open, present]);

  return (
    <Primitive.div
      data-state={getState(context.open)}
      data-disabled={context.disabled ? '' : undefined}
      id={context.contentId}
      hidden={!isOpen}
      {...contentProps}
      ref={composedRefs}
      style={{
        [`--accordion-content-height` as any]: height ? `${height}px` : undefined,
        [`--accordion-content-width` as any]: width ? `${width}px` : undefined,
        ...props.style,
      }}
    >
      {isOpen && children}
    </Primitive.div>
  );
}

/* -----------------------------------------------------------------------------------------------*/

function getState(open?: boolean) {
  return open ? 'open' : 'closed';
}

export {
  createCollapsibleScope,
  //
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
  //
  Collapsible as Root,
  CollapsibleTrigger as Trigger,
  CollapsibleContent as Content,
};
export type { CollapsibleProps, CollapsibleTriggerProps, CollapsibleContentProps };
