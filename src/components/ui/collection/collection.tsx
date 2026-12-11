import { createContextScope } from '@/hooks/create-context';
import { useComposedRefs } from '@/hooks/useComposedRefs';
import {
  useCallback,
  useEffect,
  useRef,
  type ComponentPropsWithRef,
  type ReactNode,
  type Ref,
  type RefObject,
} from 'react';
import { createSlot, Slot } from '../utils/Slot';

type SlotProps = ComponentPropsWithRef<typeof Slot>;
interface CollectionProps extends SlotProps {
  scope: any;
}

function createCollection<ItemElement extends HTMLElement, ItemData = {}>(name: string) {
  /* -------------------------------------------------------------------------------------------------
   * Colection Provider
   * -----------------------------------------------------------------------------------------------*/
  const PROVIDER_NAME = name + 'CollectionProvider';
  const [createCollectionContext, createCollectionScope] = createContextScope(PROVIDER_NAME);

  interface ContextValue {
    collectionRef: RefObject<HTMLElement | null>;
    itemMap: Map<RefObject<ItemElement | null>, { ref: RefObject<ItemElement | null> } & ItemData>;
  }

  const [CollectionContextProvider, useCollectionContext] = createCollectionContext<ContextValue>(PROVIDER_NAME, {
    collectionRef: { current: null },
    itemMap: new Map(),
  });

  const CollectionProvider = (props: { children?: ReactNode; scope: any }) => {
    const { scope, children } = props;
    const ref = useRef<HTMLElement>(null);
    const itemMap = useRef<ContextValue['itemMap']>(new Map()).current;

    return (
      <CollectionContextProvider scope={scope} itemMap={itemMap} collectionRef={ref}>
        {children}
      </CollectionContextProvider>
    );
  };

  /* -------------------------------------------------------------------------------------------------
   * Collection Slot
   * -----------------------------------------------------------------------------------------------*/
  const COLLECTION_SLOT_NAME = name + 'CollectionSlot';

  const CollectionSlotImpl = createSlot(COLLECTION_SLOT_NAME);
  const CollectionSlot = (props: CollectionProps) => {
    const { scope, ref: forwardedRef, children } = props;

    const context = useCollectionContext(COLLECTION_SLOT_NAME, scope);
    const composedRefs = useComposedRefs(forwardedRef, context.collectionRef);
    return <CollectionSlotImpl ref={composedRefs}>{children}</CollectionSlotImpl>;
  };

  /* -------------------------------------------------------------------------------------------------
   * Collection Item
   * -----------------------------------------------------------------------------------------------*/

  const ITEM_SLOT_NAME = name + 'CollectionoItemSlot';
  const ITEM_DATA_ATTR = 'data-collection-item';

  type CollectionItemSlotProps = ItemData & {
    children: React.ReactNode;
    scope: any;
    ref?: Ref<ItemElement>;
  };

  const CollectionItemSlotImpl = createSlot(ITEM_SLOT_NAME);
  const CollectionItemSlot = (props: CollectionItemSlotProps) => {
    const { scope, ref: forwardedRef, children, ...itemData } = props;
    const ref = useRef<ItemElement>(null);
    const composedRefs = useComposedRefs(forwardedRef, ref);
    const context = useCollectionContext(ITEM_SLOT_NAME, scope);

    useEffect(() => {
      context.itemMap.set(ref, { ref, ...itemData } as any);
      return () => void context.itemMap.delete(ref);
    });

    return (
      <CollectionItemSlotImpl {...{ [ITEM_DATA_ATTR]: '' }} ref={composedRefs}>
        {children}
      </CollectionItemSlotImpl>
    );
  };

  /* -----------------------------------------------------------------------------------------------
   * useCollection
   * ---------------------------------------------------------------------------------------------*/

  function useCollection(scope: any) {
    const { itemMap, collectionRef } = useCollectionContext(name + 'CollectionConsumer', scope);

    const getItems = useCallback(() => {
      const collectionNode = collectionRef.current;
      if (!collectionNode) return [];
      const orderedNodes = Array.from(collectionNode.querySelectorAll(`[${ITEM_DATA_ATTR}]`));
      const items = Array.from(itemMap.values());
      const orderedItems = items.sort(
        (a, b) => orderedNodes.indexOf(a.ref.current!) - orderedNodes.indexOf(b.ref.current!),
      );
      return orderedItems;
    }, [collectionRef, itemMap]);

    return getItems;
  }

  return [
    { Provider: CollectionProvider, Slot: CollectionSlot, ItemSlot: CollectionItemSlot },
    useCollection,
    createCollectionScope,
  ] as const;
}

export { createCollection };
export type { CollectionProps };
