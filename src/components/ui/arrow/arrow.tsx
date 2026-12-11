import type { ComponentPropsWithRef } from 'react';
import { Primitive } from '@/components/Primitive';

type PrimitiveSvgProps = ComponentPropsWithRef<typeof Primitive.svg>;
interface ArrowProps extends PrimitiveSvgProps {}

function Arrow(props: ArrowProps) {
  const { children, asChild, ref: forwardedRef, width = 10, height = 5, ...arrowProps } = props;

  return (
    <Primitive.svg
      {...arrowProps}
      ref={forwardedRef}
      width={width}
      height={height}
      viewBox="0 0 30 10"
      preserveAspectRatio="none"
    >
      {asChild ? children : <polygon points="0,0 30,0 15,10" />}
    </Primitive.svg>
  );
}

export {
  Arrow,
  //
  Arrow as Root,
};
export type { ArrowProps };
