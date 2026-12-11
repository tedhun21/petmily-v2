import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { css } from '@emotion/react';
import styled from '@emotion/styled';
import dayjs from 'dayjs';
import { Search, X } from 'lucide-react';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { saveToRecentSearch } from '@/utils/localStorage';
import Flex from '@/components/ui/Flex';
import Text from '@/components/ui/atoms/Text/Text';
import Box from '@/components/ui/Box';
import LocationContent from './LocationContent';
import DateContent from './DateContent';
import TimeContent from './TimeContent';
import Button from '@/components/ui/atoms/Button/Button';
import type { RootState } from '@/store';
import { setSearch } from '@/store/slices/searchSlice';

const schema = yup.object().shape({
  location: yup.string().nullable().default(null),
  term: yup
    .object()
    .shape({
      from: yup.date().nullable().optional(),
      to: yup.date().nullable().optional(),
    })
    .nullable()
    .default(null),
  startTime: yup.string().nullable().default(null),
  endTime: yup.string().nullable().default(null),
});

type FormValues = yup.InferType<typeof schema>;

export const PopoverType = {
  LOCATION: 'location',
  DATE: 'date',
  TIME: 'time',
} as const;

export type PopoverType = (typeof PopoverType)[keyof typeof PopoverType];

const POPOVER_STYLES: Record<number, { left: string; width: string }> = {
  0: { left: '0%', width: '70%' },
  1: { left: '0%', width: '100%' },
  2: { left: '30%', width: '70%' },
};

export default function SearchBox() {
  const dispatch = useDispatch();
  const savedSearch = useSelector((state: RootState) => state.search);

  const lastIndexRef = useRef<number>(0);
  const [activeField, setActiveField] = useState<{ index: number; type: PopoverType } | null>(null);
  const [shouldSlide, setShouldSlide] = useState(false);
  const activeIndex = activeField?.index ?? lastIndexRef.current;
  const popoverStlyle = useMemo(() => POPOVER_STYLES[activeIndex], [activeIndex]);
  const containerRef = useRef<HTMLDivElement>(null);

  const methods = useForm<FormValues>({
    resolver: yupResolver(schema),
    defaultValues: {
      location: savedSearch.location ?? '',
      term: {
        from: savedSearch.startDate ? dayjs(savedSearch.startDate).toDate() : undefined,
        to: savedSearch.endDate ? dayjs(savedSearch.endDate).toDate() : undefined,
      },
      startTime: savedSearch.startTime,
      endTime: savedSearch.endTime,
    },
  });

  const location = useWatch({ control: methods.control, name: 'location' });
  const term = useWatch({ control: methods.control, name: 'term' });
  const startTime = useWatch({ control: methods.control, name: 'startTime' });
  const endTime = useWatch({ control: methods.control, name: 'endTime' });

  const displayDate = term?.from
    ? term.to && !dayjs(term.from).isSame(term.to, 'day')
      ? `${dayjs(term.from).format('MM월 DD일')} - ${dayjs(term.to).format('MM월 DD일')}`
      : dayjs(term.from).format('MM월 DD일')
    : '날짜 추가';

  const displayTime = startTime || endTime ? `${startTime ?? ''} ~ ${endTime ?? ''}` : '시간 추가';

  const handleSetActiveField = useCallback((field: { index: number; type: PopoverType } | null) => {
    setActiveField((prev) => {
      setShouldSlide(prev !== null && field !== null);
      if (field !== null) lastIndexRef.current = field.index;
      return field;
    });
  }, []);

  const moveToNextEmptyField = useCallback(() => {
    const { location, term, startTime, endTime } = methods.getValues();
    const currentType = activeField?.type;

    if (currentType === PopoverType.LOCATION) {
      if (!term?.from || !term?.to) return handleSetActiveField({ index: 1, type: PopoverType.DATE });
      if (!startTime || !endTime) return handleSetActiveField({ index: 2, type: PopoverType.TIME });
    } else if (currentType === PopoverType.DATE) {
      if (!startTime || !endTime) return handleSetActiveField({ index: 2, type: PopoverType.TIME });
      if (!location) return handleSetActiveField({ index: 0, type: PopoverType.LOCATION });
    } else if (currentType === PopoverType.TIME) {
      if (!location) return handleSetActiveField({ index: 0, type: PopoverType.LOCATION });
      if (!term?.from || !term?.to) return handleSetActiveField({ index: 1, type: PopoverType.DATE });
    }

    if (location && term?.from && term?.to && startTime && endTime) {
      setActiveField(null);
    }
  }, [methods, activeField, handleSetActiveField]);

  const handleFieldClear = useCallback(
    (type: PopoverType) => {
      if (type === 'location') {
        methods.setValue('location', null);
      } else if (type === 'date') {
        methods.setValue('term', null);
      } else if (type === 'time') {
        methods.setValue('startTime', null);
        methods.setValue('endTime', null);
      }
    },
    [methods],
  );

  const onSubmit = async (data: FormValues) => {
    if (data.location) saveToRecentSearch('recentSearches', data.location);

    dispatch(
      setSearch({
        location: data.location || undefined,
        startDate: data.term?.from ? dayjs(data.term.from).format('YYYY-MM-DD') : undefined,
        endDate: data.term?.to ? dayjs(data.term.to).format('YYYY-MM-DD') : undefined,
        startTime: data.startTime || undefined,
        endTime: data.endTime || undefined,
      }),
    );

    setActiveField(null);
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setActiveField(null);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)}>
        <div ref={containerRef} css={{ position: 'relative' }}>
          <Box
            $bg="default"
            $br="lg"
            css={(theme) => css`
              position: relative;
              border: 1px solid ${theme.colors.line.input.default};
            `}
          >
            <Flex
              css={css`
                position: relative;
                z-index: 1;
                width: 100%;
                & > fieldset {
                  flex: 1;
                }
              `}
            >
              <FieldSet
                $isSelected={activeField?.type === 'location'}
                onClick={() => handleSetActiveField({ index: 0, type: 'location' })}
              >
                <div>
                  <label htmlFor="location">
                    <Text $size="sm">장소</Text>
                  </label>
                  <BoxInput {...methods.register('location')} placeholder="장소 추가" autoComplete="off" />
                </div>
                {location && activeField?.type === PopoverType.LOCATION && (
                  <Button
                    variant="error"
                    size="icon-sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleFieldClear('location');
                    }}
                  >
                    <X />
                  </Button>
                )}
              </FieldSet>

              <FieldSet
                $isSelected={activeField?.type === 'date'}
                onClick={() => handleSetActiveField({ index: 1, type: 'date' })}
              >
                <div>
                  <label htmlFor="date">
                    <Text $size="sm">날짜</Text>
                  </label>
                  <BoxInput
                    id="date"
                    name="date"
                    value={displayDate}
                    placeholder="날짜 추가"
                    autoComplete="off"
                    readOnly
                  />
                </div>
                {(term?.from || term?.to) && activeField?.type === PopoverType.DATE && (
                  <Button
                    variant="error"
                    size="icon-sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleFieldClear('date');
                    }}
                  >
                    <X />
                  </Button>
                )}
              </FieldSet>

              <FieldSet
                $isSelected={activeField?.type === 'time'}
                onClick={() => handleSetActiveField({ index: 2, type: 'time' })}
              >
                <Flex
                  $justify="between"
                  css={css`
                    width: 100%;
                  `}
                >
                  <Flex $align="center">
                    <div>
                      <label htmlFor="time">
                        <Text $size="sm">시간</Text>
                      </label>
                      <BoxInput id="time" name="time" value={displayTime} placeholder="시간 추가" readOnly />
                    </div>
                    {(startTime || endTime) && activeField?.type === PopoverType.TIME && (
                      <Button
                        variant="error"
                        size="icon-sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleFieldClear('time');
                        }}
                      >
                        <X />
                      </Button>
                    )}
                  </Flex>
                  <Button type="submit" variant="accent" size="icon-lg" onClick={(e) => e.stopPropagation()}>
                    <Search />
                  </Button>
                </Flex>
              </FieldSet>
            </Flex>
            <FloatingHighlight
              $activeIndex={activeField?.index ?? lastIndexRef.current}
              $isVisible={!!activeField}
              $shouldSlide={shouldSlide}
            />
          </Box>

          {activeField && (
            <SearchViewport $left={popoverStlyle.left} $width={popoverStlyle.width}>
              <SearchTrack $activeIndex={activeIndex}>
                <SlideContent>
                  <LocationContent moveToNextEmptyField={moveToNextEmptyField} />
                </SlideContent>
                <SlideContent>
                  <DateContent />
                </SlideContent>
                <SlideContent>
                  <TimeContent />
                </SlideContent>
              </SearchTrack>
            </SearchViewport>
          )}
        </div>
      </form>
    </FormProvider>
  );
}

const FieldSet = styled.fieldset<{ $isSelected: boolean }>`
  display: flex;
  align-items: center;
  padding: ${({ theme }) => theme.space.sm};
  border-radius: ${({ theme }) => theme.space.lg};

  &:hover:not(:has(button:hover)) {
    background-color: ${({ theme, $isSelected }) =>
      !$isSelected
        ? `color-mix(
          in oklab,
          ${theme.colors.background.input.default},
          ${theme.mode === 'light' ? 'black 5%' : 'white 10%'}
        )`
        : 'transparent'};
  }
`;

const FloatingHighlight = styled.div<{ $activeIndex: number; $isVisible: boolean; $shouldSlide: boolean }>`
  position: absolute;
  z-index: 0;
  top: 2px;
  left: 2px;
  bottom: 2px;
  width: calc((100% - 4px) / 3);
  background-color: color-mix(
    in oklab,
    ${({ theme }) => theme.colors.background.input.default},
    ${({ theme }) => (theme.mode === 'light' ? 'black 10%' : 'white 50%')}
  );
  border-radius: 12px;
  box-shadow: ${({ theme, $isVisible }) => ($isVisible ? theme.shadow.dp02 : 'none')};

  opacity: ${({ $isVisible }) => ($isVisible ? 1 : 0)};
  visibility: ${({ $isVisible }) => ($isVisible ? 'visible' : 'hidden')};

  transform: translateX(${({ $activeIndex }) => $activeIndex * 100}%);

  transition: ${({ $isVisible, $shouldSlide }) => {
    if (!$isVisible) return 'opacity 0.2s, visibility 0.2s';
    if ($shouldSlide) return 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.2s';
    return 'opacity 0.2s';
  }};
`;

const SearchViewport = styled.div<{ $left: string; $width: string }>`
  position: absolute;
  top: calc(100% + 8px);
  left: ${({ $left }) => $left};
  width: ${({ $width }) => $width};
  z-index: 10;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.space.md};
  box-shadow: ${({ theme }) => theme.shadow.dp01};
  transition:
    left 0.3s cubic-bezier(0.4, 0, 0.2, 1),
    width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
`;

const SearchTrack = styled.div<{ $activeIndex: number }>`
  display: flex;
  width: 300%;

  transform: translateX(${({ $activeIndex }) => -$activeIndex * 33.3333}%);
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
`;

const SlideContent = styled.div`
  flex: 0 0 33.3333%;

  background-color: ${({ theme }) => theme.colors.background.box.default};
  border-radius: ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.md};
`;

const BoxInput = styled.input`
  border: none;
  background: transparent;
  ${({ theme }) => theme.typeScale.sm};
  outline: none;
  width: 100%;

  &::placeholder {
    color: ${({ theme }) => theme.colors.text.default};
  }
`;
