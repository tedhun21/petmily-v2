import styled from '@emotion/styled';
import {
  cloneElement,
  isValidElement,
  useState,
  type ComponentType,
  type MouseEvent,
  type ReactElement,
  type SVGProps,
} from 'react';

type IconComponent = ComponentType<SVGProps<SVGSVGElement> & { size?: number }>;
type Icon = IconComponent | ReactElement | string;

interface IProps {
  emptyIcon: Icon;
  filledIcon: Icon;
  value: number;
  max?: number;
  step?: number;
  size?: number;
  color?: string;
  trackColor?: string;
  onChange?: (value: number) => void;
  readOnly?: boolean;
}

const clamp = (n: number, min: number, max: number) => Math.min(Math.max(n, min), max);

export default function ProgressIcon({
  emptyIcon,
  filledIcon,
  value,
  max = 10,
  step = 1,
  size = 24,
  color = 'currentColor',
  trackColor = 'currentColor',
  onChange,
  readOnly = false,
}: IProps) {
  const [hoverValue, setHoverValue] = useState<number | null>(null);
  const displayValue = hoverValue ?? value;

  const getValueAt = (event: MouseEvent<HTMLDivElement>, index: number) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const ratio = clamp((event.clientX - left) / width, 0, 1);
    const snapped = Math.round((index + ratio) / step) * step;

    return clamp(Number(snapped.toFixed(10)), 0, max);
  };

  return (
    <Wrapper
      $readOnly={readOnly}
      role={readOnly ? 'img' : 'slider'}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      onPointerLeave={() => setHoverValue(null)}
    >
      {Array.from({ length: max }, (_, index) => {
        const fill = clamp(displayValue - index, 0, 1);

        return (
          <IconSlot
            key={index}
            onPointerMove={readOnly ? undefined : (e) => setHoverValue(getValueAt(e, index))}
            onClick={readOnly ? undefined : (e) => onChange?.(getValueAt(e, index))}
          >
            <IconRenderer icon={emptyIcon} size={size} color={trackColor} />
            <FilledSlot style={{ width: `${fill * 100}%` }}>
              <IconRenderer icon={filledIcon} size={size} color={color} />
            </FilledSlot>
          </IconSlot>
        );
      })}
    </Wrapper>
  );
}

function IconRenderer({ icon, size, color }: { icon: Icon; size: number; color: string }) {
  if (typeof icon === 'string') {
    // 주의: 신뢰할 수 있는 SVG 문자열만 전달할 것 (XSS)
    return icon.trim().startsWith('<svg') ? (
      <SvgMarkup style={{ width: size, height: size, color }} dangerouslySetInnerHTML={{ __html: icon }} />
    ) : (
      <img src={icon} width={size} height={size} alt="" />
    );
  }

  if (isValidElement(icon)) {
    return cloneElement(icon as ReactElement<Record<string, unknown>>, {
      'aria-hidden': true,
      color,
      width: size,
      height: size,
    });
  }

  const Component = icon;
  return <Component aria-hidden="true" size={size} color={color} />;
}

const Wrapper = styled.div<{ $readOnly: boolean }>`
  display: inline-flex;
  cursor: ${({ $readOnly }) => ($readOnly ? 'default' : 'pointer')};
`;

const IconSlot = styled.div`
  position: relative;
  line-height: 0;
`;

const FilledSlot = styled.div`
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
`;

const SvgMarkup = styled.span`
  display: block;

  svg {
    display: block;
    width: 100%;
    height: 100%;
    color: inherit;
  }
`;
