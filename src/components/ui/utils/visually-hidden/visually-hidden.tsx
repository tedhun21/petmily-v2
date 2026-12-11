import type { ComponentPropsWithRef, CSSProperties } from 'react';
import { Primitive } from '@/components/Primitive';

const VISUALLY_HIDDEN_STYLES = Object.freeze({
  position: 'absolute',
  border: 0,
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: 'hidden',
  clip: 'rect(0,0,0,0)',
  whiteSpace: 'nowrap',
  wordWrap: 'normal',
}) satisfies CSSProperties;

type PrimitiveSpanProps = ComponentPropsWithRef<typeof Primitive.span>;
interface VisuallyHiddenProps extends PrimitiveSpanProps {}

function VisuallyHidden(props: VisuallyHiddenProps) {
  const { ref: forwardedRef, ...hiddenProps } = props;
  return <Primitive.span {...hiddenProps} ref={forwardedRef} style={{ ...VISUALLY_HIDDEN_STYLES, ...props.style }} />;
}

export {
  VisuallyHidden,
  //
  VisuallyHidden as Root,
  //
  VISUALLY_HIDDEN_STYLES,
};
export type { VisuallyHiddenProps };
