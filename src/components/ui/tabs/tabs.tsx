import { Primitive } from '@/components/Primitive';
import { createContextScope, type Scope } from '@/hooks/create-context';
import * as RovingFocusGroup from '../roving-focus';
import { createRovingFocusGroupScope, type RovingFocusGroupProps } from '../roving-focus';
import { useId, type ComponentPropsWithRef } from 'react';
import { useControllableState } from '@/hooks/useControllableState';
import { Presence } from '../presence';
import composeEventHandlers from '@/utils/copmoseEventHandlers';

const ActivationMode = {
  Automatic: 'automatic',
  Manual: 'manual',
} as const;
type ActivationMode = (typeof ActivationMode)[keyof typeof ActivationMode];

/* -------------------------------------------------------------------------------------------------
 * Tabs
 * -----------------------------------------------------------------------------------------------*/

const TABS_NAME = 'Tabs';

type ScopedProps<P> = P & { __scopeTabs?: Scope };
const [createTabsContext, createTabsScope] = createContextScope(TABS_NAME, [createRovingFocusGroupScope]);
const useRovingFocusGroupScope = createRovingFocusGroupScope();

type TabsContextValue = {
  baseId: string;
  value: string;
  onValueChange: (value: string) => void;
  orientation?: TabsProps['orientation'];
  dir?: TabsProps['dir'];
  activationMode: TabsProps['activationMode'];
};

const [TabsProvider, useTabsContext] = createTabsContext<TabsContextValue>(TABS_NAME);

type PrimitiveDivProps = ComponentPropsWithRef<typeof Primitive.div>;
interface TabsProps extends PrimitiveDivProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  orientation?: RovingFocusGroupProps['orientation'];
  dir?: RovingFocusGroupProps['dir'];
  activationMode?: ActivationMode;
}

function Tabs(props: ScopedProps<TabsProps>) {
  const {
    __scopeTabs,
    ref: forwardedRef,
    value: valueProp,
    onValueChange,
    defaultValue,
    orientation = 'horizontal',
    dir,
    activationMode = ActivationMode.Automatic,
    ...tabsProps
  } = props;
  const [value, setValue] = useControllableState({
    prop: valueProp,
    onChange: onValueChange,
    defaultProp: defaultValue ?? '',
  });
  return (
    <TabsProvider
      scope={__scopeTabs}
      baseId={useId()}
      value={value}
      onValueChange={setValue}
      orientation={orientation}
      dir={dir}
      activationMode={activationMode}
    >
      <Primitive.div dir={dir} data-orientation={orientation} {...tabsProps} ref={forwardedRef} />
    </TabsProvider>
  );
}

/* -------------------------------------------------------------------------------------------------
 * TabsList
 * -----------------------------------------------------------------------------------------------*/

const TAB_LIST_NAME = 'TabsList';

interface TabsListProps extends PrimitiveDivProps {
  loop?: RovingFocusGroupProps['loop'];
}

function TabsList(props: ScopedProps<TabsListProps>) {
  const { __scopeTabs, ref: forwardedRef, loop = true, ...listProps } = props;
  const context = useTabsContext(TAB_LIST_NAME, __scopeTabs);
  const rovingFocusGroupScope = useRovingFocusGroupScope(__scopeTabs);
  return (
    <RovingFocusGroup.Root
      asChild
      {...rovingFocusGroupScope}
      orientation={context.orientation}
      dir={context.dir}
      loop={loop}
    >
      <Primitive.div role="tablist" aria-orientation={context.orientation} {...listProps} ref={forwardedRef} />
    </RovingFocusGroup.Root>
  );
}

/* -------------------------------------------------------------------------------------------------
 * TabsTrigger
 * -----------------------------------------------------------------------------------------------*/

const TRIGGER_NAME = 'TabsTrigger';

type PrimitiveButtonProps = ComponentPropsWithRef<typeof Primitive.button>;
interface TabsTriggerProps extends PrimitiveButtonProps {
  value: string;
}

function TabsTrigger(props: ScopedProps<TabsTriggerProps>) {
  const { __scopeTabs, ref: forwardedRef, value, disabled = false, ...triggerProps } = props;
  const context = useTabsContext(TRIGGER_NAME, __scopeTabs);
  const rovingFocusGroupScope = useRovingFocusGroupScope(__scopeTabs);
  const triggerId = makeTriggerId(context.baseId, value);
  const contentId = makeContentId(context.baseId, value);
  const isSelected = value === context.value;
  return (
    <RovingFocusGroup.Item asChild {...rovingFocusGroupScope} focusable={!disabled} active={isSelected}>
      <Primitive.button
        type="button"
        role="tab"
        aria-selected={isSelected}
        aria-controls={contentId}
        data-state={isSelected ? 'active' : 'inactive'}
        disabled={disabled}
        id={triggerId}
        {...triggerProps}
        ref={forwardedRef}
        onMouseDown={
          (composeEventHandlers(props.onMouseDown),
          (event) => {
            if (!disabled && event.button === 0 && event.ctrlKey === false) {
              event.currentTarget.focus();
              context.onValueChange(value);
            }
          })
        }
        onKeyDown={composeEventHandlers(props.onKeyDown, (event) => {
          if (disabled || event.target !== event.currentTarget) return;

          if ([' ', 'Enterr'].includes(event.key)) {
            context.onValueChange(value);
          }
        })}
        onFocus={composeEventHandlers(props.onFocus, () => {
          const isAutomaticActivation = context.activationMode !== ActivationMode.Manual;
          if (!isSelected && !disabled && isAutomaticActivation) {
            context.onValueChange(value);
          }
        })}
      />
    </RovingFocusGroup.Item>
  );
}

/* -------------------------------------------------------------------------------------------------
 * TabsContent
 * -----------------------------------------------------------------------------------------------*/

const CONTENT_NAME = 'TabsContent';

interface TabsContentProps extends PrimitiveDivProps {
  value: string;
  forceMount?: true;
}

function TabsContent(props: ScopedProps<TabsContentProps>) {
  const { __scopeTabs, ref: forwardedRef, value, forceMount, children, ...contentProps } = props;
  const context = useTabsContext(CONTENT_NAME, __scopeTabs);

  const isSelected = value === context.value;
  return (
    <Presence present={forceMount || isSelected}>
      {({ present }) => (
        <Primitive.div
          data-state={isSelected ? 'active' : 'inactive'}
          role="tabpanel"
          hidden={!present}
          tabIndex={0}
          {...contentProps}
          ref={forwardedRef}
        >
          {present && children}
        </Primitive.div>
      )}
    </Presence>
  );
}

/* ---------------------------------------------------------------------------------------------- */

function makeTriggerId(baseId: string, value: string) {
  return `${baseId}-trigger-${value}`;
}

function makeContentId(baseId: string, value: string) {
  return `${baseId}-content-${value}`;
}

export {
  createTabsScope,
  //
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  //
  Tabs as Root,
  TabsList as List,
  TabsTrigger as Trigger,
  TabsContent as Content,
};
export type { TabsProps, TabsListProps, TabsTriggerProps, TabsContentProps };
