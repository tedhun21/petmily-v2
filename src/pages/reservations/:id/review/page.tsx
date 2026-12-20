import { useEffect, type ChangeEvent } from 'react';
import styled from '@emotion/styled';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuthSWR, useAuthSWRMutation } from '@/hooks/authSWR';
import { toast } from '@/components/toast/toast';
import Spinner from '@/components/Spinner';
import { deleter, fetcher, patcher, poster } from '@/api';
import Button from '@/components/ui/atoms/Button/Button';
import Text from '@/components/ui/atoms/Text/Text';
import BottomCTA from '@/components/ui/layout/BottomCTA/BottomCTA';
import Header from '@/components/headers/Header';
import Flex from '@/components/ui/Flex';
import ProgressIcon from '@/components/ProgressIcon';
import { BackButton } from '@/components/ui/atoms/Button/Buttons';
import { Divider, ImageCentered, ImageWrapper } from '@/styles/commonStyle';
import { css } from '@emotion/react';
import { CalendarDays, Clock, ImagePlus, Star, X } from 'lucide-react';
import dayjs from 'dayjs';
import { PetSpecies, type Pet } from '@/types/pet.type';
import Box from '@/components/ui/Box';

const reviewSchema = yup.object({
  star: yup
    .number()
    .typeError('별점을 선택해주세요.')
    .required('별점을 선택해주세요.')
    .min(0.5, '별점은 1점 이상 선택해주세요.'),
  body: yup.string().default(''),
  newFiles: yup.array().of(yup.mixed<File>().required()).default([]),
  existingPhotos: yup.array().of(yup.string().required()).default([]),
  deletePhotos: yup.array().of(yup.string().required()).default([]),
});

type ReviewFormValues = yup.InferType<typeof reviewSchema>;

const getStarMessage = (value: number) => {
  const messages: Record<number, string> = {
    0: '별점을 선택해주세요',
    1: '아쉬워요',
    2: '그저 그래요',
    3: '괜찮아요',
    4: '정말 좋아요',
    5: '최고예요!',
  };

  return messages[value] ?? '';
};

export default function ReviewPage() {
  const { id: reservationId } = useParams();
  const navigate = useNavigate();
  const { register, setValue, getValues, handleSubmit, control, formState } = useForm<ReviewFormValues>({
    resolver: yupResolver(reviewSchema),
    defaultValues: {
      star: 0,
      body: '',
      newFiles: [],
      existingPhotos: [],
      deletePhotos: [], // 삭제 요청할 파일URL
    },
  });
  const { dirtyFields } = formState;

  const star = useWatch({ control, name: 'star' });
  // 선택한 사진
  const newFiles = useWatch({ control, name: 'newFiles', defaultValue: [] });

  // 서버에서 가져온 사진
  const existingPhotos = useWatch({
    control,
    name: 'existingPhotos',
    defaultValue: [],
  });

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files ? Array.from(event.target.files) : [];
    if (newFiles.length + selected.length <= 5) {
      setValue('newFiles', [...newFiles, ...selected], { shouldDirty: true, shouldValidate: true });
    }
    event.target.value = '';
  };

  const { data: reservation } = useAuthSWR(`/reservations/${reservationId}`, fetcher);

  const startDate = reservation?.startDate ? dayjs(reservation.startDate) : null;
  const endDate = reservation?.endDate ? dayjs(reservation.endDate) : null;
  const currentYear = dayjs().year();
  const weekdays = ['일', '월', '화', '수', '목', '금', '토'];

  const formatDisplayDate = (date: dayjs.Dayjs) =>
    `${date.year() !== currentYear ? `${date.format('YYYY')}년 ` : ''}${date.format('M월 D일')} (${weekdays[date.day()]})`;

  const displayDate =
    startDate && endDate
      ? startDate.isSame(endDate, 'day')
        ? formatDisplayDate(startDate)
        : `${formatDisplayDate(startDate)} ~ ${formatDisplayDate(endDate)}`
      : startDate
        ? formatDisplayDate(startDate)
        : '';

  const startTime = reservation?.startTime ? dayjs(`2000-01-01T${reservation.startTime}`) : null;
  const endTime = reservation?.endTime ? dayjs(`2000-01-01T${reservation.endTime}`) : null;
  const displayTime =
    startTime && endTime
      ? (() => {
          const adjustedEndTime = endTime.isBefore(startTime) ? endTime.add(1, 'day') : endTime;
          const durationInMinutes = adjustedEndTime.diff(startTime, 'minute');
          const hours = Math.floor(durationInMinutes / 60);
          const minutes = durationInMinutes % 60;
          const duration = minutes ? `${hours}시간 ${minutes}분` : `${hours}시간`;

          return `${startTime.format('HH:mm')} ~ ${endTime.format('HH:mm')} (${duration})`;
        })()
      : '';

  // 리뷰 등록
  const { trigger: createTrigger, isMutating: isCreateMutating } = useAuthSWRMutation('/reviews', poster, {
    onSuccess: () => {
      toast.success('리뷰 작성했어요');
      navigate(`/reservations/${reservationId}`);
    },
    onError: () => {
      toast.error('리뷰 작성에 실패했어요. 다시 시도해 주세요.');
    },
  });

  // 리뷰 수정
  const { trigger: updateTrigger, isMutating: isUpdateMutating } = useAuthSWRMutation(
    reservation?.review ? `/reviews/${reservation?.review?.id}` : null,
    patcher,
    {
      onSuccess: () => {
        toast.success('리뷰 수정하였습니다');
        navigate(`/reservations/${reservationId}`);
      },
      onError: () => {
        toast.error('리뷰 수정에 실패했습니다. 다시 시도해 주세요');
      },
    },
  );

  // 리뷰 삭제
  const { trigger: deleteTrigger, isMutating: isDeleteMutating } = useAuthSWRMutation(
    `/reviews/${reservation?.review?.id}`,
    deleter,
    {
      onSuccess: () => {
        toast.success('리뷰를 삭제했어요');
        navigate(`/reservations/${reservationId}`);
      },
      onError: () => {
        toast.error('리뷰 삭제 실패했어요');
      },
    },
  );

  const handleDelete = () => {
    if (window.confirm('리뷰를 삭제하시겠습니까?')) {
      deleteTrigger();
    }
  };

  // 선택한 이미지 제거
  const handleRemoveInputImage = (indexToRemove: number) => {
    setValue(
      'newFiles',
      newFiles.filter((_: unknown, index: number) => index !== indexToRemove),
      { shouldDirty: true, shouldValidate: true },
    );
  };

  // 서버에 저장된 이미지 remove
  const handleRemoveReviewImage = (indexToRemove: number) => {
    // 제거할 url
    const removedImageUrl = existingPhotos[indexToRemove];

    // 서버에서 온 이미지 url 업데이트(프리뷰)
    setValue(
      'existingPhotos',
      existingPhotos.filter((_: unknown, index: number) => index !== indexToRemove),
      { shouldDirty: true, shouldValidate: true },
    );

    // 💡 수정된 부분: watch 대신 getValues 사용
    // getValues로 deletePhotos의 현재 값을 가져옵니다.
    const currentDeletePhotos = getValues('deletePhotos') ?? [];

    // 삭제할 이미지 url 업데이트
    setValue('deletePhotos', [...currentDeletePhotos, removedImageUrl], { shouldDirty: true });
  };

  const onSubmit = (data: ReviewFormValues) => {
    if (!reservation) return;
    const { star, body, newFiles, deletePhotos } = data;

    if (reservation.review) {
      if (Object.keys(dirtyFields).length === 0) {
        toast.info('변경된 내용이 없습니다.');
        return;
      }

      const formData = new FormData();
      const updateData = {
        reservationId: Number(reservationId),
        star,
        body,
        deletePhotos,
      };

      formData.append('data', JSON.stringify(updateData));

      if (newFiles.length > 0) {
        newFiles.forEach((file: File) => formData.append('files', file));
      }

      // 리뷰 수정
      updateTrigger(formData);
    } else {
      const formData = new FormData();

      const createData = {
        reservationId: Number(reservationId),
        star,
        body,
      };

      formData.append('data', JSON.stringify(createData));

      if (newFiles.length > 0) {
        newFiles.forEach((file: File) => formData.append('files', file));
      }
      // 리뷰 등록
      createTrigger(formData);
    }
  };

  useEffect(() => {
    if (reservation?.review) {
      setValue('star', reservation.review.star);
      setValue('body', reservation.review.body);
      setValue('existingPhotos', reservation.review?.photos ?? []);
    }
  }, [reservation?.review, setValue]);

  return (
    <>
      <Header>
        <Header.Left>
          <BackButton />
        </Header.Left>
        <Header.Center>{reservation?.review ? '리뷰 수정' : '리뷰 작성'}</Header.Center>
      </Header>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Flex $dir="col" $gap="xl">
          <Flex $dir="col" $gap="xs">
            <Text $size="2xl">돌봄은 어떠셨나요?</Text>
            <Text $size="xs" $weight="regular" $color="secondary">
              소중한 경험을 다른 보호자들과 나눠주세요.
            </Text>
          </Flex>

          <Box
            $p="md"
            $br="md"
            css={(theme) => css`
              border: 1px solid ${theme.colors.border.default};
              background-color: ${theme.colors.background.box.default};
            `}
          >
            <Flex $dir="col" $gap="md">
              <Text $size="xs" $color="secondary">
                리뷰 대상
              </Text>
              <Flex $gap="md">
                <PetImageWrapper>
                  <ImageCentered
                    src={reservation?.petsitter?.user?.photo ?? '/imgs/user-profile.webp'}
                    alt="user_photo"
                  />
                </PetImageWrapper>

                <Flex $dir="col">
                  <Text>{`${reservation?.petsitter?.user?.nickname} 펫시터`}</Text>
                  <Flex $align="center" $gap="xs">
                    <Star
                      size={16}
                      fill="currentColor"
                      css={(theme) => css`
                        color: ${theme.colors.background.accent};
                      `}
                    />
                    <Text>
                      {reservation?.petsitter?.user?.star != null ? reservation.petsitter.user.star.toFixed(1) : '-'}
                    </Text>
                    <Text $size="xs">{`(리뷰 ${reservation?.petsitter?.user?.reviewCount ?? '-'}개)`}</Text>
                  </Flex>
                </Flex>
              </Flex>
            </Flex>
          </Box>

          <Box
            $p="md"
            $br="md"
            css={(theme) => css`
              border: 1px solid ${theme.colors.border.default};
              background-color: ${theme.colors.background.box.default};
            `}
          >
            <Flex $dir="col" $gap="md">
              <Flex $dir="col" $gap="md">
                <Text $size="xs" $color="secondary">
                  돌봄 정보
                </Text>

                <Flex $align="center" $gap="sm">
                  <CalendarDays size={16} />
                  <Text>{displayDate}</Text>
                </Flex>

                <Flex $align="center" $gap="sm">
                  <Clock size={16} />
                  <Text>{displayTime}</Text>
                </Flex>
              </Flex>

              <Divider />

              <Flex $dir="col" $gap="md">
                <Text>{`반려동물 · ${reservation?.pets?.length}마리`}</Text>
                <Flex $wrap="wrap" $gap="sm">
                  {reservation?.pets?.map((pet: Pet) => (
                    <div key={pet.id}>
                      <Flex $dir="col" $align="center" $gap="xs">
                        <PetsitterImageWrapper>
                          <ImageCentered
                            src={
                              pet?.photo
                                ? pet.photo
                                : pet?.species === PetSpecies.DOG
                                  ? '/imgs/dog-profile.webp'
                                  : pet?.species === PetSpecies.CAT
                                    ? '/imgs/cat-profile.webp'
                                    : undefined
                            }
                          />
                        </PetsitterImageWrapper>
                        <Text $size="xs">{pet.name}</Text>
                      </Flex>
                    </div>
                  ))}
                </Flex>
              </Flex>
            </Flex>
          </Box>

          <Flex $dir="col" $align="center" $gap="md">
            <Text $size="base">펫시터의 돌봄은 어떠셨나요?</Text>

            <Controller
              control={control}
              name="star"
              render={({ field }) => (
                <ProgressIcon
                  emptyIcon={Star}
                  filledIcon={
                    <Star
                      fill="currentColor"
                      css={(theme) => css`
                        color: ${theme.colors.background.accent};
                      `}
                    />
                  }
                  value={field.value}
                  onChange={field.onChange}
                  max={5}
                  size={32}
                />
              )}
            />

            <Flex $align="end" $gap="sm">
              <Text $size="xl" css={{ lineHeight: 1 }}>
                {star.toFixed(1)}
              </Text>
              <Text $size="sm" $color="secondary" css={{ lineHeight: 1 }}>
                / 5.0
              </Text>
            </Flex>
            <Text $size="sm" $color="secondary">
              {getStarMessage(star)}
            </Text>
          </Flex>

          <Flex $dir="col" $gap="sm">
            <Text>돌봄 경험을 들려주세요</Text>
            <Text $size="xs" $color="secondary">
              펫시터와 함께한 소중한 경험을 자유롭게 남겨주세요.
            </Text>
            <TextArea placeholder="펫시터의 돌봄 서비스에 대한 경험을 자유롭게 작성해주세요." {...register('body')} />
          </Flex>

          <Flex $dir="col" $gap="lg">
            <Flex $justify="between">
              <Text $size="base">사진 첨부</Text>

              <Flex $align="center" $gap="xs">
                <Text $size="xs" $color="secondary">
                  선택 · 최대 5장
                </Text>
              </Flex>
            </Flex>

            <Flex $wrap="wrap" $gap="md">
              <div>
                <label
                  htmlFor="file-upload"
                  css={(theme) => css`
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    border: 1px dashed gray;
                    width: 88px;
                    height: 88px;
                    border-radius: ${theme.radius.md};
                    cursor: pointer;
                  `}
                >
                  <Flex $dir="col" $align="center" $gap="sm">
                    <ImagePlus />
                    <Text $size="xs">사진 추가</Text>
                  </Flex>
                </label>
                <input
                  id="file-upload"
                  type="file"
                  accept="image/png, image/jpeg"
                  multiple
                  hidden
                  onChange={handleFileChange}
                />
              </div>

              {newFiles?.length > 0 &&
                newFiles.map((file: File, index: number) => (
                  <div
                    key={index}
                    css={css`
                      position: relative;
                    `}
                  >
                    <ImagePreviewWrapper key={index}>
                      <ImageCentered src={URL.createObjectURL(file)} alt={`selected_${index}`} />
                    </ImagePreviewWrapper>

                    <Button
                      type="button"
                      onClick={() => handleRemoveInputImage(index)}
                      size="icon-sm"
                      variant="error"
                      css={css`
                        position: absolute;
                        top: -8px;
                        right: -8px;
                      `}
                    >
                      <X size={12} />
                    </Button>
                  </div>
                ))}

              {existingPhotos?.length > 0 &&
                existingPhotos.map((url: string, index: number) => (
                  <div
                    key={index}
                    css={css`
                      position: relative;
                    `}
                  >
                    <ImagePreviewWrapper>
                      <ImageCentered src={`${url}`} alt={`review_server_image_${index}`} />
                    </ImagePreviewWrapper>
                    <Button
                      type="button"
                      onClick={() => handleRemoveReviewImage(index)}
                      size="icon-sm"
                      variant="error"
                      css={css`
                        position: absolute;
                        top: -8px;
                        right: -8px;
                      `}
                    >
                      <X size={12} />
                    </Button>
                  </div>
                ))}
            </Flex>
          </Flex>
        </Flex>

        <BottomCTA>
          {reservation?.review ? (
            <Flex $gap="lg">
              <Button type="submit" disabled={isUpdateMutating} variant="accent" size="xl" fullWidth>
                {isUpdateMutating ? (
                  <Flex $justify="center" $align="center">
                    <Spinner />
                  </Flex>
                ) : (
                  <span>리뷰 수정</span>
                )}
              </Button>
              <Button
                type="button"
                onClick={handleDelete}
                disabled={isDeleteMutating}
                variant="error"
                size="xl"
                fullWidth
              >
                {isDeleteMutating ? (
                  <Flex $justify="center" $align="center">
                    <Spinner />
                  </Flex>
                ) : (
                  <span>리뷰 삭제</span>
                )}
              </Button>
            </Flex>
          ) : (
            <Button type="submit" disabled={isCreateMutating} variant="accent" size="xl" fullWidth>
              {isCreateMutating ? (
                <Flex $justify="center" $align="center">
                  <Spinner />
                </Flex>
              ) : (
                <span>리뷰 등록</span>
              )}
            </Button>
          )}
        </BottomCTA>
      </form>
    </>
  );
}

const PetsitterImageWrapper = styled(ImageWrapper)`
  width: 40px;
  height: 40px;
  border-radius: ${({ theme }) => theme.radius.md};
`;

const PetImageWrapper = styled(ImageWrapper)`
  width: 32px;
  height: 32px;
  border-radius: ${({ theme }) => theme.radius.md};
`;

const TextArea = styled.textarea`
  width: 100%;
  height: 100px;
  padding: ${({ theme }) => theme.spacing.sm};
  background-color: ${({ theme }) => theme.colors.background.input.default};
  border-radius: ${({ theme }) => theme.radius.md};
  color: ${({ theme }) => theme.colors.text.primary};
  ${({ theme }) => theme.typography.scale.sm};

  &:hover {
    background-color: color-mix(
      in oklab,
      ${({ theme }) => theme.colors.background.input.default},
      ${({ theme }) => (theme.mode === 'light' ? 'black' : 'white')} 5%
    );
  }

  &:focus {
    outline: none;
  }
`;

const ImagePreviewWrapper = styled(ImageWrapper)`
  width: 88px;
  height: 88px;
  border-radius: ${({ theme }) => theme.radius.md};
`;
