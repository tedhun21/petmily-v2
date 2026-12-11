import { type ComponentPropsWithRef } from 'react';
import { createPortal } from 'react-dom';
import { Primitive } from '@/components/Primitive';

type PrimitiveDivProps = ComponentPropsWithRef<typeof Primitive.div>;
interface PortalProps extends PrimitiveDivProps {
  container?: Element | null;
}

function Portal(props: PortalProps) {
  const { ref: forwardedRef, container: containerProp, ...portalProps } = props;
  const container = containerProp || globalThis?.document.body;

  return createPortal(<Primitive.div {...portalProps} ref={forwardedRef} />, container);
}

export {
  Portal,
  //
  Portal as Root,
};
export type { PortalProps };
