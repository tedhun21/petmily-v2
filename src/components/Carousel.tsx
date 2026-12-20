import styled from '@emotion/styled';
import {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  type CSSProperties,
  type HTMLAttributes,
  type PointerEvent,
  type Ref,
  type ReactElement,
  type ReactNode,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';

type SlidesPerView = number | 'auto';

type BreakpointOptions = {
  slidesPerView?: SlidesPerView;
  slidesPerGroup?: number;
  spaceBetween?: number;
  centeredSlides?: boolean;
};

type AutoplayOptions = {
  delay?: number;
  pauseOnHover?: boolean;
  disableOnInteraction?: boolean;
};

type PaginationOptions = {
  clickable?: boolean;
  type?: 'bullets' | 'fraction' | 'progressbar';
};

type CarouselOptions = {
  slidesPerView?: SlidesPerView;
  slidesPerGroup?: number;
  spaceBetween?: number;
  loop?: boolean;
  speed?: number;
  initialSlide?: number;
  centeredSlides?: boolean;
  direction?: 'horizontal' | 'vertical';
  breakpoints?: Record<number, BreakpointOptions>;
  allowTouchMove?: boolean;
  navigation?: boolean;
  pagination?: boolean | PaginationOptions;
  autoplay?: boolean | AutoplayOptions;
  onSlideChange?: (index: number) => void;
  onReachBeginning?: () => void;
  onReachEnd?: () => void;
};

export type CarouselRef = {
  slideTo: (index: number) => void;
  slideNext: () => void;
  slidePrev: () => void;
  activeIndex: number;
  isBeginning: boolean;
  isEnd: boolean;
};

export type CarouselProps = Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> &
  CarouselOptions & {
    children: ReactNode;
  };

export type CarouselSlideProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
};

const DEFAULT_SPEED = 300;
const DEFAULT_AUTOPLAY_DELAY = 3000;
const TOUCH_THRESHOLD = 40;

function getAutoplayOptions(autoplay: CarouselOptions['autoplay']) {
  if (!autoplay) return null;
  if (autoplay === true) return { delay: DEFAULT_AUTOPLAY_DELAY, pauseOnHover: true, disableOnInteraction: true };

  return {
    delay: autoplay.delay ?? DEFAULT_AUTOPLAY_DELAY,
    pauseOnHover: autoplay.pauseOnHover ?? true,
    disableOnInteraction: autoplay.disableOnInteraction ?? true,
  };
}

function getPaginationOptions(pagination: CarouselOptions['pagination']) {
  if (!pagination) return null;
  if (pagination === true) return { clickable: true, type: 'bullets' as const };

  return {
    clickable: pagination.clickable ?? true,
    type: pagination.type ?? 'bullets',
  };
}

function useBreakpointOptions(options: CarouselOptions) {
  const [activeOptions, setActiveOptions] = useState(options);

  useEffect(() => {
    const updateOptions = () => {
      const breakpoints = options.breakpoints;

      if (!breakpoints) {
        setActiveOptions(options);
        return;
      }

      const matchedBreakpoint = Object.keys(breakpoints)
        .map(Number)
        .filter((breakpoint) => window.innerWidth >= breakpoint)
        .sort((a, b) => b - a)[0];

      setActiveOptions({
        ...options,
        ...(matchedBreakpoint !== undefined ? breakpoints[matchedBreakpoint] : null),
      });
    };

    updateOptions();
    window.addEventListener('resize', updateOptions);

    return () => {
      window.removeEventListener('resize', updateOptions);
    };
  }, [options]);

  return activeOptions;
}

function CarouselRoot(
  {
    children,
    slidesPerView = 1,
    slidesPerGroup = 1,
    spaceBetween = 0,
    loop = false,
    speed = DEFAULT_SPEED,
    initialSlide = 0,
    centeredSlides = false,
    direction = 'horizontal',
    breakpoints,
    allowTouchMove = true,
    navigation = false,
    pagination = false,
    autoplay = false,
    onSlideChange,
    onReachBeginning,
    onReachEnd,
    ...rootProps
  }: CarouselProps,
  ref: Ref<CarouselRef>,
) {
  const optionInput = useMemo(
    () => ({
      slidesPerView,
      slidesPerGroup,
      spaceBetween,
      loop,
      speed,
      initialSlide,
      centeredSlides,
      direction,
      breakpoints,
      allowTouchMove,
      navigation,
      pagination,
      autoplay,
      onSlideChange,
      onReachBeginning,
      onReachEnd,
    }),
    [
      slidesPerView,
      slidesPerGroup,
      spaceBetween,
      loop,
      speed,
      initialSlide,
      centeredSlides,
      direction,
      breakpoints,
      allowTouchMove,
      navigation,
      pagination,
      autoplay,
      onSlideChange,
      onReachBeginning,
      onReachEnd,
    ],
  );

  const options = useBreakpointOptions(optionInput);
  const slideItems = useMemo(() => Children.toArray(children), [children]);
  const slideCount = slideItems.length;
  const maxIndex = Math.max(slideCount - 1, 0);
  const [activeIndex, setActiveIndex] = useState(() => Math.min(initialSlide, maxIndex));
  const [isHovering, setIsHovering] = useState(false);
  const startPointRef = useRef<number | null>(null);
  const paginationOptions = getPaginationOptions(options.pagination);
  const autoplayOptions = getAutoplayOptions(options.autoplay);
  const isBeginning = activeIndex === 0;
  const isEnd = activeIndex === maxIndex;
  const isHorizontal = options.direction !== 'vertical';

  const slideTo = useCallback(
    (index: number) => {
      if (slideCount === 0) return;

      let nextIndex = index;

      if (options.loop) {
        nextIndex = (index + slideCount) % slideCount;
      } else {
        nextIndex = Math.min(Math.max(index, 0), maxIndex);
      }

      setActiveIndex((prevIndex) => {
        if (prevIndex === nextIndex) return prevIndex;
        onSlideChange?.(nextIndex);

        if (nextIndex === 0) onReachBeginning?.();
        if (nextIndex === maxIndex) onReachEnd?.();

        return nextIndex;
      });
    },
    [maxIndex, onReachBeginning, onReachEnd, onSlideChange, options.loop, slideCount],
  );

  const slideNext = useCallback(() => {
    slideTo(activeIndex + (options.slidesPerGroup ?? 1));
  }, [activeIndex, options.slidesPerGroup, slideTo]);

  const slidePrev = useCallback(() => {
    slideTo(activeIndex - (options.slidesPerGroup ?? 1));
  }, [activeIndex, options.slidesPerGroup, slideTo]);

  useImperativeHandle(
    ref,
    () => ({
      slideTo,
      slideNext,
      slidePrev,
      activeIndex,
      isBeginning,
      isEnd,
    }),
    [activeIndex, isBeginning, isEnd, slideNext, slidePrev, slideTo],
  );

  useEffect(() => {
    slideTo(Math.min(activeIndex, maxIndex));
  }, [activeIndex, maxIndex, slideTo]);

  useEffect(() => {
    if (!autoplayOptions || slideCount <= 1) return;
    if (autoplayOptions.pauseOnHover && isHovering) return;

    const timer = window.setInterval(slideNext, autoplayOptions.delay);

    return () => {
      window.clearInterval(timer);
    };
  }, [autoplayOptions, isHovering, slideCount, slideNext]);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!options.allowTouchMove) return;
    startPointRef.current = isHorizontal ? event.clientX : event.clientY;
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (!options.allowTouchMove || startPointRef.current === null) return;

    const endPoint = isHorizontal ? event.clientX : event.clientY;
    const diff = startPointRef.current - endPoint;
    startPointRef.current = null;

    if (Math.abs(diff) < TOUCH_THRESHOLD) return;
    if (diff > 0) slideNext();
    else slidePrev();
  };

  const slideStyle = {
    '--carousel-slide-size':
      options.slidesPerView === 'auto'
        ? 'auto'
        : `calc((100% - ${options.spaceBetween ?? 0}px * (${options.slidesPerView} - 1)) / ${options.slidesPerView})`,
  } as CSSProperties;

  return (
    <Root
      {...rootProps}
      onMouseEnter={(event) => {
        rootProps.onMouseEnter?.(event);
        setIsHovering(true);
      }}
      onMouseLeave={(event) => {
        rootProps.onMouseLeave?.(event);
        setIsHovering(false);
      }}
    >
      <Viewport onPointerDown={handlePointerDown} onPointerUp={handlePointerUp}>
        <Track
          $activeIndex={activeIndex}
          $centeredSlides={options.centeredSlides ?? centeredSlides}
          $direction={options.direction ?? direction}
          $spaceBetween={options.spaceBetween ?? spaceBetween}
          $speed={options.speed ?? speed}
        >
          {slideItems.map((child, index) => {
            if (!isValidElement(child)) return child;

            return cloneElement(child as ReactElement<CarouselSlideProps>, {
              'aria-hidden': index !== activeIndex,
              style: {
                ...slideStyle,
                ...(child.props as CarouselSlideProps).style,
              },
            });
          })}
        </Track>
      </Viewport>

      {navigation && slideCount > 1 ? (
        <>
          <NavigationButton type="button" $side="prev" onClick={slidePrev} disabled={!options.loop && isBeginning}>
            이전
          </NavigationButton>
          <NavigationButton type="button" $side="next" onClick={slideNext} disabled={!options.loop && isEnd}>
            다음
          </NavigationButton>
        </>
      ) : null}

      {paginationOptions && slideCount > 1 ? (
        <Pagination $type={paginationOptions.type}>
          {paginationOptions.type === 'fraction' ? (
            <Fraction>
              {activeIndex + 1} / {slideCount}
            </Fraction>
          ) : null}

          {paginationOptions.type === 'progressbar' ? (
            <ProgressBar>
              <Progress $percent={((activeIndex + 1) / slideCount) * 100} />
            </ProgressBar>
          ) : null}

          {paginationOptions.type === 'bullets'
            ? slideItems.map((_, index) => (
                <Bullet
                  key={index}
                  type="button"
                  aria-label={`${index + 1}번 슬라이드로 이동`}
                  aria-current={index === activeIndex}
                  disabled={!paginationOptions.clickable}
                  onClick={() => slideTo(index)}
                />
              ))
            : null}
        </Pagination>
      ) : null}
    </Root>
  );
}

function CarouselSlide({ children, ...props }: CarouselSlideProps) {
  return <Slide {...props}>{children}</Slide>;
}

const Carousel = Object.assign(forwardRef(CarouselRoot), {
  Slide: CarouselSlide,
});

export default Carousel;

const Root = styled.div`
  position: relative;
  width: 100%;
`;

const Viewport = styled.div`
  overflow: hidden;
  width: 100%;
  touch-action: pan-y;
`;

const Track = styled.div<{
  $activeIndex: number;
  $centeredSlides: boolean;
  $direction: 'horizontal' | 'vertical';
  $spaceBetween: number;
  $speed: number;
}>`
  display: flex;
  flex-direction: ${({ $direction }) => ($direction === 'vertical' ? 'column' : 'row')};
  gap: ${({ $spaceBetween }) => $spaceBetween}px;
  transition: transform ${({ $speed }) => $speed}ms ease;
  transform: ${({ $activeIndex, $direction, $spaceBetween }) =>
    $direction === 'vertical'
      ? `translate3d(0, calc(-1 * ${$activeIndex} * (100% + ${$spaceBetween}px)), 0)`
      : `translate3d(calc(-1 * ${$activeIndex} * (var(--carousel-slide-size) + ${$spaceBetween}px)), 0, 0)`};
  align-items: ${({ $centeredSlides }) => ($centeredSlides ? 'center' : 'stretch')};
`;

const Slide = styled.div`
  flex: 0 0 var(--carousel-slide-size);
  min-width: 0;
`;

const NavigationButton = styled.button<{ $side: 'prev' | 'next' }>`
  position: absolute;
  top: 50%;
  ${({ $side }) => $side}: ${({ theme }) => theme.spacing.sm};
  transform: translateY(-50%);
  border: 0;
  border-radius: ${({ theme }) => theme.radius.full};
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  background: ${({ theme }) => theme.colors.background.button.default};
  color: ${({ theme }) => theme.colors.text.inverse};
  cursor: pointer;

  &:disabled {
    cursor: default;
    opacity: 0.35;
  }
`;

const Pagination = styled.div<{ $type: PaginationOptions['type'] }>`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing.sm};
  margin-top: ${({ theme, $type }) => ($type === 'progressbar' ? theme.spacing.sm : theme.spacing.md)};
`;

const Bullet = styled.button`
  width: 8px;
  height: 8px;
  border: 0;
  border-radius: ${({ theme }) => theme.radius.full};
  padding: 0;
  background: ${({ theme }) => theme.colors.border.divider.default};
  cursor: pointer;

  &[aria-current='true'] {
    width: 18px;
    background: ${({ theme }) => theme.colors.background.button.accent};
  }

  &:disabled {
    cursor: default;
  }
`;

const Fraction = styled.span`
  ${({ theme }) => theme.typography.scale.sm};
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const ProgressBar = styled.div`
  width: 100%;
  height: 3px;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radius.full};
  background: ${({ theme }) => theme.colors.border.divider.default};
`;

const Progress = styled.div<{ $percent: number }>`
  width: ${({ $percent }) => $percent}%;
  height: 100%;
  background: ${({ theme }) => theme.colors.background.button.accent};
  transition: width 200ms ease;
`;
