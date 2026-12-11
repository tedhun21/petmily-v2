import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { type FieldErrors, FormProvider, useForm, useWatch } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import useSWR from 'swr';
import dayjs from 'dayjs';
import { css } from '@emotion/react';
import styled from '@emotion/styled';
import { fetcher, patcher, poster } from '@/api';
import Text from '@/components/ui/atoms/Text/Text';
import Header from '@/components/headers/Header';
import { BackButton } from '@/components/ui/atoms/Button/Buttons';
import { useAuthSWR, useAuthSWRMutation } from '@/hooks/authSWR';
import Flex from '@/components/ui/Flex';
import { toast } from '@/components/toast/toast';
import { Accordion, Dialog } from '@/components/ui';
import Box from '@/components/ui/Box';
import { Input } from '@/components/ui/atoms/Input/Input';
import Button from '@/components/ui/atoms/Button/Button';
import SelectPets from './component/SelectPets';
import SelectTimes from './component/SelectTimes';
import BottomCTA from '@/components/ui/layout/BottomCTA/BottomCTA';
import { ChevronDown } from 'lucide-react';
import { keyframes } from '@emotion/react';
import CustomDaumPostcode, { type PostcodeData } from '@/components/CustomDaumPostcode';
import SelectDatePopover from './component/SelectDatePopover';

const schema = yup.object().shape({
  petIds: yup
    .array()
    .of(yup.number().required())
    .min(1, '적어도 한 마리의 펫을 선택해야 합니다.')
    .required()
    .default([]),
  term: yup
    .object()
    .shape({
      from: yup.date().required('시작일을 선택해주세요.').typeError('유효한 시작일을 선택해주세요.'),
      to: yup
        .date()
        .required('종료일을 선택해주세요.')
        .typeError('유요한 종료일을 선택해주세요.')
        .min(yup.ref('from'), '종료일은 시작일 이후여야 합니다.'),
    })
    .required('날짜 범위를 선택해주세요.'),
  startTime: yup.string().required('시작 시간을 선택해주세요.').default(''),
  endTime: yup.string().required('종료 시간을 선택해주세요.').default(''),
  zipcode: yup.string().required().default(''),
  address: yup.string().trim().required('주소를 입력해 주세요.').default(''),
  detailAddress: yup.string().trim().required('상세 주소를 입력해주세요.').default(''),
  body: yup.string().trim().nullable().notRequired().default(null).max(200, '200자 이내로 입력해주세요.'),
});

export type FormValues = yup.InferType<typeof schema>;

export default function BookPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const hasShownDraftToast = useRef(false);
  const [section, setSection] = useState('pets');
  const [postcodeOpen, setPostcodeOpen] = useState(false);

  const methods = useForm<FormValues>({
    resolver: yupResolver(schema),
    mode: 'onChange',
    defaultValues: {
      petIds: [],
      term: { from: undefined, to: undefined },
      startTime: '',
      endTime: '',
      zipcode: '',
      address: '',
      detailAddress: '',
      body: null,
    },
  });

  const petIds = useWatch({ control: methods.control, name: 'petIds' });
  const term = useWatch({ control: methods.control, name: 'term' });
  const startTime = useWatch({ control: methods.control, name: 'startTime' });
  const endTime = useWatch({ control: methods.control, name: 'endTime' });
  const address = useWatch({ control: methods.control, name: 'address' });
  const detailAddress = useWatch({ control: methods.control, name: 'detailAddress' });
  const body = useWatch({ control: methods.control, name: 'body' });

  const petSummary = petIds?.length > 0 ? `${petIds.length}마리 선택` : '';
  const datetimeSummary = (() => {
    if (!term?.from || !term?.to || !startTime || !endTime) return '';
    const isSameDay = dayjs(term.from).isSame(term.to, 'day');
    const dateStr = isSameDay
      ? dayjs(term.from).format('M.D(ddd)')
      : `${dayjs(term.from).format('M.D')}~${dayjs(term.to).format('M.D')}`;
    return `${dateStr} · ${startTime}~${endTime}`;
  })();

  const addressSummary = address ? address.split(' ').slice(0, 3).join(' ') : '';

  const bodySummary = body ? (body.length > 12 ? `${body.slice(0, 12)}...` : body) : '';

  const isRequiredComplete = Boolean(
    petIds?.length && term?.from && term?.to && startTime && endTime && address && detailAddress,
  );

  const { data: petsitter } = useSWR(id ? `/users/${id}` : null, fetcher);

  const { data: me } = useAuthSWR('/users/me', fetcher);

  const { trigger } = useAuthSWRMutation('/reservations', poster, {
    onSuccess: (data) => {
      navigate(`/users/${petsitter.id}/book/${data.id}/confirm`);
    },
    onError: () => {
      toast.error('예약에 실패했습니다. 다시 시도해주세요');
    },
  });

  const getKey = (petsitterId: string | undefined, term: FormValues['term']) => {
    if (!petsitterId || !term?.from || !term?.to) return null;

    const startDate = dayjs(term.from).format('YYYY-MM-DD');
    const endDate = dayjs(term.to).format('YYYY-MM-DD');

    const params = new URLSearchParams({ petsitterId, startDate, endDate });
    return `/reservations/reserved-slots?${params}`;
  };

  const { data: reservedSlots } = useSWR(getKey(id, term), fetcher);

  // 펫시터와 작성중(DRAFT)인 예약이 있는지
  const { data: draftReservation } = useAuthSWR(
    petsitter?.id ? `/reservations?status=draft&petsitterId=${petsitter.id}` : null,
    fetcher,
  );

  useEffect(() => {
    if (hasShownDraftToast.current || !draftReservation) return;

    const draftList = Array.isArray(draftReservation)
      ? draftReservation
      : draftReservation.results
        ? draftReservation.results
        : [draftReservation];

    const latestDraft = draftList.sort(
      (a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )[0];

    if (!latestDraft) return;

    hasShownDraftToast.current = true;

    toast.info('작성 중이던 예약 내용이 있습니다.', {
      description: '이전에 작성하던 예약을 이어서 진행하시겠습니까?',
      duration: 10000,
      action: {
        label: '이어서 작성하기',
        onClick: () => {
          // 이미 서버에 저장된 DRAFT 예약의 확인 페이지로 즉시 이동
          navigate(`/users/${petsitter.id}/book/${latestDraft.id}/confirm`);
        },
      },
    });
  }, [draftReservation, methods]);

  const handleComplete = (data: PostcodeData) => {
    if (data) {
      methods.clearErrors('address');
    }

    const { address, zonecode } = data;

    methods.setValue('address', address);
    methods.setValue('zipcode', zonecode);

    setPostcodeOpen(false);
  };

  // 필드 → 아코디언 섹션 매핑
  const fieldToSection: Record<string, string> = {
    petIds: 'pets',
    term: 'datetime',
    startTime: 'datetime',
    endTime: 'datetime',
    address: 'address',
    zipcode: 'address',
    detailAddress: 'address',
    body: 'request',
  };

  // 섹션 우선순위 (위에서부터)
  const sectionOrder = ['pets', 'datetime', 'address', 'request'];

  const onError = (errors: FieldErrors<FormValues>) => {
    const errorFields = Object.keys(errors);
    const firstSection = sectionOrder.find((section) => errorFields.some((field) => fieldToSection[field] === section));
    if (firstSection) {
      setSection(firstSection);
    }
  };

  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (data: FormValues) => {
    if (isSubmitting) return;

    const { petIds, term, startTime, endTime, zipcode, address, detailAddress, body } = data;

    const startDate = dayjs(term.from).format('YYYY-MM-DD');
    const endDate = dayjs(term.to).format('YYYY-MM-DD');

    const payload = {
      petIds,
      startDate,
      endDate,
      startTime,
      endTime,
      zipcode,
      address,
      detailAddress,
      body,
      petsitterId: petsitter.id,
    };

    try {
      setIsSubmitting(true);

      // 이미 서버에 존재하는 DRAFT 예약이 있는지 확인
      const draftList = Array.isArray(draftReservation)
        ? draftReservation
        : draftReservation?.results
          ? draftReservation.results
          : draftReservation
            ? [draftReservation]
            : [];

      const latestDraft = draftList.sort(
        (a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )[0];

      let reservationId: number;

      if (latestDraft?.id) {
        // 기존 DRAFT가 있으면 새로 만들지 않고 PATCH로 업데이트 (409 conflict 방지)
        await patcher(`/reservations/${latestDraft.id}`, { arg: payload });
        reservationId = latestDraft.id;
      } else {
        // 기존 DRAFT가 없으면 새로 생성 (POST)
        const res = await trigger(payload);
        reservationId = res.id;
      }

      navigate(`/users/${petsitter.id}/book/${reservationId}/confirm`);
    } catch (error) {
      console.error(error);
      toast.error('예약 진행 중 오류가 발생했습니다. 다시 시도해 주세요.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Header>
        <Header.Left>
          <BackButton />
        </Header.Left>
        <Header.Center>
          <Text $size="lg">예약</Text>
        </Header.Center>
      </Header>

      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit, onError)}>
          <Accordion.Root type="single" collapsible value={section} onValueChange={setSection}>
            <Box $p="lg">
              <Flex $dir="col" $gap="lg">
                {/* 1. 펫 */}
                <StyledAccordionItem value="pets">
                  <Accordion.Header>
                    <StyledAccordionTrigger>
                      <Flex $gap="sm">
                        <Text $size="lg">1. 맡기실 펫을 선택해주세요</Text>
                        <Text $color="error" $size="base" $weight="bold">
                          *
                        </Text>
                      </Flex>

                      <Flex $align="center" $gap="sm">
                        {section !== 'pets' && petSummary && (
                          <Text $size="sm" $color="accent">
                            {petSummary}
                          </Text>
                        )}
                        <AccordionChevron />
                      </Flex>
                    </StyledAccordionTrigger>
                  </Accordion.Header>
                  <StyledAccordionContent>
                    <Flex $dir="col">
                      <SelectPets />

                      {methods.formState.errors.petIds && (
                        <Text $color="error" $size="xs" css={{ marginTop: '8px' }}>
                          {methods.formState.errors.petIds.message}
                        </Text>
                      )}

                      {petIds?.length > 0 && (
                        <Button
                          type="button"
                          onClick={() => setSection('datetime')}
                          variant="accent"
                          css={{ alignSelf: 'flex-end' }}
                        >
                          다음
                        </Button>
                      )}
                    </Flex>
                  </StyledAccordionContent>
                </StyledAccordionItem>

                {/* 2. 날짜/시간 */}
                <StyledAccordionItem value="datetime">
                  <Accordion.Header>
                    <StyledAccordionTrigger>
                      <Flex $gap="sm">
                        <Text $size="lg">2. 언제 방문할까요?</Text>
                        <Text $color="error" $size="base" $weight="bold">
                          *
                        </Text>
                      </Flex>

                      <Flex $align="center" $gap="sm">
                        {section !== 'term' && datetimeSummary && (
                          <Text $size="sm" $color="accent">
                            {datetimeSummary}
                          </Text>
                        )}
                        <AccordionChevron />
                      </Flex>
                    </StyledAccordionTrigger>
                  </Accordion.Header>
                  <StyledAccordionContent>
                    <Flex $dir="col" $gap="xl">
                      <Flex $dir="col" $align="start" $gap="lg">
                        <Flex $align="end" $gap="lg">
                          <Text $weight="bold" $size="base">
                            방문 날짜
                          </Text>
                          <Text $size="xs" $color="subtle">
                            예약 가능한 날짜만 표시됩니다
                          </Text>
                        </Flex>

                        {petsitter && <SelectDatePopover possibleDays={petsitter?.petsitter?.possibleDays} />}
                      </Flex>

                      <Flex $dir="col" $align="start" $gap="lg">
                        <Flex $align="end" $gap="lg">
                          <Text $weight="bold" $size="base">
                            방문 시간
                          </Text>
                          <Text $size="xs" $color="accent">
                            최소 이용 2시간
                          </Text>
                        </Flex>

                        <SelectTimes
                          possibleStartTime={petsitter?.petsitter?.possibleStartTime}
                          possibleEndTime={petsitter?.petsitter?.possibleEndTime}
                          reservedSlots={reservedSlots ?? []}
                        />
                      </Flex>

                      {(methods.formState.errors.term?.from ||
                        methods.formState.errors.startTime ||
                        methods.formState.errors.endTime) && (
                        <Text $color="error" $size="xs">
                          {methods.formState.errors.term?.from?.message ||
                            methods.formState.errors.startTime?.message ||
                            methods.formState.errors.endTime?.message}
                        </Text>
                      )}

                      <Button
                        type="button"
                        onClick={() => setSection('address')}
                        variant="accent"
                        css={{ alignSelf: 'flex-end' }}
                      >
                        다음
                      </Button>
                    </Flex>
                  </StyledAccordionContent>
                </StyledAccordionItem>

                {/* 3. 방문주소 */}
                <StyledAccordionItem value="address">
                  <Accordion.Header>
                    <StyledAccordionTrigger>
                      <Flex $gap="sm">
                        <Text $size="lg">3. 어디로 방문할까요?</Text>
                        <Text $color="error" $size="base" $weight="bold">
                          *
                        </Text>
                      </Flex>
                      <AccordionChevron />
                    </StyledAccordionTrigger>
                  </Accordion.Header>
                  <StyledAccordionContent>
                    <Flex $dir="col" $gap="md">
                      <Flex $align="center" $gap="md" css={{ width: '100%' }}>
                        <Flex
                          css={(theme) => css`
                            flex: 1;
                            gap: ${theme.space.md};
                          `}
                        >
                          <Input
                            type="text"
                            placeholder="주소를 입력해주세요"
                            readOnly
                            {...methods.register('address', { required: true })}
                            autoComplete="off"
                            $error={methods.formState.errors.address ? true : undefined}
                            $fullWidth
                          />
                          <Input placeholder="우편번호" {...methods.register('zipcode')} readOnly />
                        </Flex>
                        <Dialog.Root open={postcodeOpen} onOpenChange={setPostcodeOpen}>
                          <Dialog.Trigger asChild>
                            <Button css={{ flexShrink: 0, whiteSpace: 'nowrap' }}>주소 찾기</Button>
                          </Dialog.Trigger>
                          <Dialog.Portal>
                            <Dialog.Overlay
                              css={css`
                                position: fixed;
                                inset: 0;
                                background: rgba(15, 23, 42, 0.48);
                                opacity: 0;
                                animation: ${fadeIn} 160ms ease-out forwards;

                                &[data-state='closed'] {
                                  animation: ${fadeOut} 120ms ease-in forwards;
                                }
                              `}
                            />
                            <Dialog.Content
                              css={(theme) => css`
                                position: fixed;
                                top: 50%;
                                left: 50%;
                                transform: translate(-50%, -50%);
                                width: 360px;
                                max-width: calc(100vw -32px);
                                border-radius: ${theme.radius.lg};
                              `}
                            >
                              <CustomDaumPostcode onComplete={handleComplete} />
                            </Dialog.Content>
                          </Dialog.Portal>
                        </Dialog.Root>
                      </Flex>
                      <Input {...methods.register('detailAddress')} placeholder="상세주소를 입력해주세요" />

                      {(methods.formState.errors.address || methods.formState.errors.detailAddress) && (
                        <Text $color="error" $size="xs">
                          {methods.formState.errors.address?.message || methods.formState.errors.detailAddress?.message}
                        </Text>
                      )}

                      {address && detailAddress && (
                        <Button
                          type="button"
                          onClick={() => setSection('request')}
                          variant="accent"
                          css={{ alignSelf: 'flex-end' }}
                        >
                          다음
                        </Button>
                      )}
                    </Flex>
                  </StyledAccordionContent>
                </StyledAccordionItem>

                <StyledAccordionItem value="request">
                  <Accordion.Header>
                    <StyledAccordionTrigger>
                      <div>
                        <Text $size="lg">4. 요청사항</Text>
                        <Text>(선택)</Text>
                      </div>
                      <AccordionChevron />
                    </StyledAccordionTrigger>
                  </Accordion.Header>
                  <StyledAccordionContent>
                    <Input
                      {...methods.register('body')}
                      placeholder="예) 산책중에 아무거나 잘 삼켜서 주의해주셔야 해요."
                      $fullWidth
                    />
                  </StyledAccordionContent>
                </StyledAccordionItem>
              </Flex>
            </Box>
          </Accordion.Root>

          <BottomCTA>
            <Button
              type="submit"
              size="xl"
              fullWidth
              variant={isRequiredComplete ? 'accent' : 'default'}
              disabled={!isRequiredComplete || isSubmitting}
            >
              {isSubmitting ? '진행 중...' : '예약하기'}
            </Button>
          </BottomCTA>
        </form>
      </FormProvider>
    </>
  );
}

const StyledAccordionItem = styled(Accordion.Item)`
  padding: ${({ theme }) => theme.space.lg};
  border-radius: ${({ theme }) => theme.radius.lg};
  box-shadow: ${({ theme }) => theme.shadow.dp03};
`;

const AccordionChevron = styled(ChevronDown)`
  transition: transform 300ms;
`;

const StyledAccordionTrigger = styled(Accordion.Trigger)`
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;

  &[data-state='open'] {
    > ${AccordionChevron} {
      transform: rotate(180deg) !important;
    }
  }
`;

const slideDown = keyframes`
  from {
    opacity: 0;
    height: 0;
  }
  to {
    opacity: 1;
    height: var(--accordion-content-height);
  }
`;

const slideUp = keyframes`
  from {
    opacity: 1;
    height: var(--accordion-content-height);
  }
  to {
    opacity: 0;
    height: 0;
  }
`;

const StyledAccordionContent = styled(Accordion.Content)`
  overflow: hidden;
  padding: ${({ theme }) => theme.space.md};

  &[data-state='open'] {
    animation: ${slideDown} 300ms ease-out;
  }

  &[data-state='closed'] {
    animation: ${slideUp} 300ms ease-in;
  }
`;

const fadeIn = keyframes`
  from { 
    opacity: 0;
  }
  to { 
    opacity: 1;
  }
`;

const fadeOut = keyframes`
  from {
    opacity: 1;
  }
  to {
    opacity: 0;
  }
`;
