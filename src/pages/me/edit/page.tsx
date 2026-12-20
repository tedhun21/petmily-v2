import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { css, keyframes } from '@emotion/react';
import styled from '@emotion/styled';
import { useAuthSWR, useAuthSWRMutation } from '@/hooks/authSWR';
import { Controller, useForm, type FieldValues } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { toast } from '@/components/toast/toast';
import { ArrowUp, Cat, Dog, ShieldCheck, Trash, X } from 'lucide-react';
import { TypeRadioLabel } from '../pets/register/page';
import Spinner from '@/components/Spinner';
import { deleter, fetcher, patcher } from '@/api';
import { weekdays } from '@/utils/date';
import CustomDaumPostcode, { type PostcodeData } from '@/components/CustomDaumPostcode';
import { UserRole } from '@/types/user.type';
import { PetSpecies } from '@/types/pet.type';
import Button from '@/components/ui/atoms/Button/Button';
import { Input } from '@/components/ui/atoms/Input/Input';
import Text from '@/components/ui/atoms/Text/Text';
import { ImageCentered, ImageWrapper } from '@/styles/commonStyle';
import Header from '@/components/headers/Header';
import BottomCTA from '@/components/ui/layout/BottomCTA/BottomCTA';
import Box from '@/components/ui/Box';
import Flex from '@/components/ui/Flex';
import { BackButton } from '@/components/ui/atoms/Button/Buttons';
import { Dialog } from '@/components/ui';
import TimePicker from '@/components/TimePicker';
import { useDispatch } from 'react-redux';
import { clearAccessToken } from '@/store/slices/authSlice';

const schema = yup.object({
  nickname: yup
    .string()
    .required('닉네임은 필수입니다.')
    .min(3, '닉네임은 3자 이상이어야 합니다.')
    .matches(/^[a-zA-Z0-9\uac00-\ud7a3\s]+$/, '닉네임에는 한국어, 영어, 숫자, 공백만 허용됩니다.'),
  phone: yup
    .string()
    .required('연락처는 필수입니다.')
    .matches(/^010\d{8}$/, '연락처는 010으로 시작하는 11자리 숫자여야 합니다.'),
  address: yup.string().required('주소는 필수입니다.'),
  detailAddress: yup.string().required('상세 주소는 필수입니다.'),
  zipcode: yup.string().required('우편번호는 필수입니다.'),
  body: yup.string().max(1000, '소개는 최대 1000자를 초과할 수 없습니다.'),
  photo: yup.mixed<File | string>().nullable(),
  deletePhoto: yup.string(),
  petsitter: yup
    .object({
      possiblePetSpecies: yup.array().of(yup.string()).default([]),
      possibleDays: yup.array().of(yup.string()).default([]),
      possibleLocations: yup.array().of(yup.string()).default([]),
      possibleStartTime: yup.string().nullable().optional(),
      possibleEndTime: yup.string().nullable().optional(),
    })
    .nullable()
    .optional(),
});

type FormValues = yup.InferType<typeof schema>;

export default function EditMePage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isPostcodeOpen, setIsPostcodeOpen] = useState(false);
  const [newLocation, setNewLocation] = useState<string>('');

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const {
    register,
    getValues,
    clearErrors,
    setValue,
    handleSubmit,
    watch,
    formState: { dirtyFields, errors },
    control,
    reset,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      nickname: '',
      phone: '',
      address: '',
      detailAddress: '',
      zipcode: '',
      body: '',
      photo: null,
      deletePhoto: undefined,
      petsitter: {
        possiblePetSpecies: [],
        possibleDays: [],
        possibleLocations: [],
        possibleStartTime: null,
        possibleEndTime: null,
      },
    },
  });

  // watch를 통한 실시간 상태 감시
  const possiblePetSpecies = watch('petsitter.possiblePetSpecies') || [];
  const photo = watch('photo');
  const deletePhoto = watch('deletePhoto');

  const { data: meData, isLoading } = useAuthSWR('/users/me', fetcher);

  const { trigger: updateTrigger, isMutating } = useAuthSWRMutation(`/users/${meData?.id}`, patcher, {
    onSuccess: () => {
      toast.success('회원 정보를 수정했어요');
      navigate('/me');
    },
    onError: () => {
      toast.error('회원 정보 수정을 실패했어요');
    },
  });

  const { trigger: deleteTrigger } = useAuthSWRMutation(`/users/${meData?.id}`, deleter, {
    onSuccess: () => {
      toast.success('회원을 삭제했어요');
      dispatch(clearAccessToken());

      navigate('/');
    },
  });

  const previewURL = useMemo(() => {
    if (deletePhoto) {
      return null;
    }

    if (photo instanceof File) {
      return URL.createObjectURL(photo);
    }

    return typeof photo === 'string' ? photo : null;
  }, [photo, deletePhoto]);

  const handleUserDelete = async () => {
    try {
      await deleteTrigger();
    } finally {
      setIsDeleteDialogOpen(false);
    }
  };

  const handleUploadButtonClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (file) {
      setValue('deletePhoto', undefined);
      setValue('photo', file);
    }
  };

  const handleDeletePhoto = () => {
    const currentPhoto = getValues('photo');

    if (typeof currentPhoto === 'string' && currentPhoto) {
      setValue('deletePhoto', currentPhoto);
      setValue('photo', null);
      return;
    }

    if (currentPhoto instanceof File) {
      setValue('photo', meData?.photo ?? null);
    }
  };

  const handleComplete = (data: PostcodeData) => {
    const { address, zonecode } = data;

    if (data) {
      clearErrors('address');
    }

    setValue('address', address);
    setValue('zipcode', zonecode);

    setIsPostcodeOpen(false);
  };

  const onSubmit = async (data: FormValues) => {
    const { photo, ...updateData } = data;

    const patchData = getDirtyValues(dirtyFields, updateData);

    const formData = new FormData();
    formData.append('data', JSON.stringify(patchData));

    if (photo && photo instanceof File) {
      formData.append('file', photo);
    }

    await updateTrigger(formData);
  };

  useEffect(() => {
    if (!meData) return;

    reset({
      nickname: meData.nickname ?? '',
      phone: meData.phone ?? '',
      address: meData.address ?? '',
      detailAddress: meData.detailAddress ?? '',
      zipcode: meData.zipcode ?? '',
      body: meData.body ?? '',
      photo: meData.photoUrl ?? null,
      deletePhoto: undefined,

      petsitter: {
        possiblePetSpecies: meData.petsitter?.possiblePetSpecies ?? [],
        possibleDays: meData.petsitter?.possibleDays ?? [],
        possibleLocations: meData.petsitter?.possibleLocations ?? [],
        possibleStartTime: meData.petsitter?.possibleStartTime ?? null,
        possibleEndTime: meData.petsitter?.possibleEndTime ?? null,
      },
    });
  }, [meData, reset]);

  return (
    <>
      <Header>
        <Header.Left>
          <BackButton />
        </Header.Left>
        <Header.Center>
          <Text $size="lg">회원 정보 수정</Text>
        </Header.Center>
        <Header.Right>
          <Dialog.Root open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
            <Dialog.Trigger asChild>
              <Button type="button" variant="transparent" size="icon-lg">
                <Trash />
              </Button>
            </Dialog.Trigger>

            <Dialog.Portal>
              <Dialog.Overlay
                css={css`
                  position: fixed;
                  inset: 0;
                  background: rgba(15, 23, 42, 0.48);
                  opacity: 0;
                  animation: ${fadeIn} 160ms ease-in forwards;

                  &[data-state='closed'] {
                    animation: ${fadeOut} 120ms ease-out forwards;
                  }
                `}
              />
              <Dialog.Content
                css={(theme) => css`
                  position: fixed;
                  top: 50%;
                  left: 50%;
                  transform: translate(-50%, -50%);
                  z-index: ${theme.zIndex.dialog};
                  background-color: ${theme.colors.background.box.default};
                  padding: ${theme.spacing.lg};
                  border-radius: ${theme.radius.md};
                `}
              >
                <Dialog.Title asChild>
                  <Flex $justify="center">
                    <Text $size="lg">회원 정보 삭제</Text>
                  </Flex>
                </Dialog.Title>
                <Dialog.Description
                  css={(theme) => css`
                    margin-top: ${theme.spacing['xl']};
                  `}
                >
                  정말로 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
                </Dialog.Description>
                <Flex
                  $gap="md"
                  css={(theme) => css`
                    margin-top: ${theme.spacing.lg};
                  `}
                >
                  <Button variant="error" css={{ width: '100%' }} onClick={handleUserDelete}>
                    삭제
                  </Button>
                  <Dialog.Close asChild>
                    <Button variant="default" css={{ width: '100%' }}>
                      취소
                    </Button>
                  </Dialog.Close>
                </Flex>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </Header.Right>
      </Header>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Box $p={40}>
          <Flex $dir="col" $align="center" $gap="lg">
            <div css={{ position: 'relative' }}>
              <UserImageWrapper>
                <ImageCentered src={previewURL || '/imgs/user-profile.webp'} alt="user_photo" />
                <input
                  id="photoInput"
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={handleImageChange}
                  hidden
                />
              </UserImageWrapper>
              {previewURL && (
                <Absolute>
                  <Button type="button" onClick={handleDeletePhoto} variant="error" size="icon" rounded="full">
                    <X />
                  </Button>
                </Absolute>
              )}
            </div>

            <Button type="button" onClick={handleUploadButtonClick}>
              프로필 사진 선택
            </Button>
          </Flex>
        </Box>

        <Box $p="lg">
          <Flex $dir="col" $gap="xl">
            <InputWrapper>
              <label htmlFor="username">이름</label>
              <span id="username">{meData?.username}</span>
            </InputWrapper>
            <InputWrapper>
              <label htmlFor="email">이메일</label>
              <Flex $justify="between" $align="center">
                <span id="email">{meData?.email}</span>

                {meData?.verified ? (
                  <ShieldCheck color="#279EFF" size="20px" />
                ) : (
                  <></>
                  // <EmailCodeModalButton email={meData?.email} />
                )}
              </Flex>
            </InputWrapper>
            <InputWrapper>
              <label htmlFor="nickname">닉네임</label>
              <Flex $dir="col">
                <Input id="nickname" {...register('nickname')} />
                {errors.nickname && (
                  <Text $size="sm" $color="error">
                    {errors.nickname.message}
                  </Text>
                )}
              </Flex>
            </InputWrapper>
            <InputWrapper>
              <label htmlFor="phone">연락처</label>
              <Flex $dir="col">
                <Input id="phone" {...register('phone')} />
                {errors.phone && (
                  <Text $size="sm" $color="error">
                    {errors.phone.message}
                  </Text>
                )}
              </Flex>
            </InputWrapper>
            <InputWrapper>
              <label htmlFor="address">주소</label>
              <Flex $dir="col">
                <Dialog.Root open={isPostcodeOpen} onOpenChange={setIsPostcodeOpen}>
                  <Dialog.Trigger asChild>
                    <Input
                      type="text"
                      placeholder="주소"
                      {...register('address', { required: true })}
                      autoComplete="off"
                      $error={errors.address ? true : undefined}
                      $fullWidth
                    />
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
                      css={css`
                        position: fixed;
                        top: 50%;
                        left: 50%;
                        transform: translate(-50%, -50%);
                      `}
                    >
                      <CustomDaumPostcode onComplete={handleComplete} />
                    </Dialog.Content>
                  </Dialog.Portal>
                </Dialog.Root>
                {errors.address && (
                  <Text $size="sm" $color="error">
                    {errors.address.message}
                  </Text>
                )}
              </Flex>
            </InputWrapper>
            <InputWrapper>
              <label htmlFor="detailAddress">상세 주소</label>
              <Flex $dir="col">
                <Input id="detailAddress" {...register('detailAddress')} />
                {errors.detailAddress && (
                  <Text $size="sm" $color="error">
                    {errors.detailAddress.message}
                  </Text>
                )}
              </Flex>
            </InputWrapper>
            <InputWrapper>
              <label htmlFor="body">나의 소개</label>
              <TextArea id="body" {...register('body')} />
            </InputWrapper>

            {meData?.role === UserRole.PETSITTER && (
              <>
                <InputWrapper>
                  <label htmlFor="petsitter.possiblePetSpecies">케어가능동물</label>
                  <PetSpeciesButtonContainer>
                    <TypeRadioLabel $isSelected={possiblePetSpecies.includes(PetSpecies.DOG)}>
                      <input
                        type="checkbox"
                        value={PetSpecies.DOG}
                        {...register('petsitter.possiblePetSpecies')}
                        hidden
                      />
                      <Dog />
                    </TypeRadioLabel>
                    <TypeRadioLabel $isSelected={possiblePetSpecies.includes(PetSpecies.CAT)}>
                      <input
                        type="checkbox"
                        value={PetSpecies.CAT}
                        {...register('petsitter.possiblePetSpecies')}
                        hidden
                      />
                      <Cat />
                    </TypeRadioLabel>
                  </PetSpeciesButtonContainer>
                </InputWrapper>
                <InputWrapper>
                  <label htmlFor="petsitter.possibleLocations">케어가능지역</label>
                  <Controller
                    control={control}
                    name="petsitter.possibleLocations"
                    render={({ field }) => {
                      const locations = (field.value || []).filter((loc): loc is string => loc !== undefined);

                      const handleAdd = () => {
                        if (newLocation.trim()) {
                          field.onChange([...locations, newLocation.trim()]);
                          setNewLocation('');
                        }
                      };

                      const handleDelete = (locationToDelete: string) => {
                        field.onChange(locations.filter((location) => location !== locationToDelete));
                      };
                      return (
                        <Flex $dir="col" $gap="xs">
                          <Flex $gap="xs">
                            {locations.map((location) => (
                              <Box as="li" key={location} $px="sm" $py="xs" $br="md" $bg="accent">
                                <Flex $align="center" $gap="xs">
                                  <Text $size="sm" $color="inverse">
                                    {location}
                                  </Text>
                                  <Button
                                    type="button"
                                    onClick={() => handleDelete(location)}
                                    variant="error"
                                    size="icon-sm"
                                    rounded="full"
                                  >
                                    <X />
                                  </Button>
                                </Flex>
                              </Box>
                            ))}
                          </Flex>

                          <Flex $justify="between" css={{ position: 'relative' }}>
                            <Input
                              placeholder="예) 서울, 서울 용산구"
                              value={newLocation}
                              onChange={(e) => setNewLocation(e.target.value)}
                              css={{ width: '100%' }}
                            />

                            <Button type="button" onClick={handleAdd} variant="transparent">
                              <ArrowUp />
                            </Button>
                          </Flex>
                        </Flex>
                      );
                    }}
                  />
                </InputWrapper>
                <InputWrapper>
                  <label htmlFor="petsitter.possibleDays">케어가능요일</label>
                  <Controller
                    control={control}
                    name="petsitter.possibleDays"
                    render={({ field }) => (
                      <Flex $justify="between">
                        {weekdays.map((day) => {
                          const isSelected = field.value?.includes(day.value);

                          return (
                            <DayLabel key={day.id} $isSelected={isSelected}>
                              <input
                                hidden
                                type="checkbox"
                                checked={isSelected}
                                onChange={(e) => {
                                  const currentValue = field.value ?? [];

                                  field.onChange(
                                    e.target.checked
                                      ? [...currentValue, day.value]
                                      : currentValue.filter((value) => value !== day.value),
                                  );
                                }}
                              />
                              <span>{day.label}</span>
                            </DayLabel>
                          );
                        })}
                      </Flex>
                    )}
                  />
                </InputWrapper>
                <InputWrapper>
                  <label>케어가능시간</label>
                  <Flex $gap="md">
                    <fieldset
                      css={css`
                        display: flex;
                        flex-direction: column;
                        gap: 4px;
                      `}
                    >
                      <label htmlFor="petsitter.possibleStartTime">
                        <Text $size="sm">시작 시간</Text>
                      </label>
                      {/* <TimeInput type="time" {...register('petsitter.possibleStartTime')} /> */}

                      <Controller
                        control={control}
                        name="petsitter.possibleStartTime"
                        render={({ field }) => <TimePicker value={field.value ?? ''} onValueChange={field.onChange} />}
                      />
                    </fieldset>

                    <fieldset
                      css={css`
                        display: flex;
                        flex-direction: column;
                        gap: 4px;
                      `}
                    >
                      <label htmlFor="petsitter.possibleEndTime">
                        <Text $size="sm">종료 시간</Text>
                      </label>
                      {/* <TimeInput type="time" {...register('petsitter.possibleEndTime')} /> */}

                      <Controller
                        control={control}
                        name="petsitter.possibleEndTime"
                        render={({ field }) => <TimePicker value={field.value ?? ''} onValueChange={field.onChange} />}
                      />
                    </fieldset>
                  </Flex>
                </InputWrapper>
              </>
            )}
          </Flex>
        </Box>

        <BottomCTA>
          <Button disabled={isMutating} type="submit" variant="accent" size="2xl" fullWidth>
            {isLoading ? <Spinner /> : '수정하기'}
          </Button>
        </BottomCTA>
      </form>
    </>
  );
}

function getDirtyValues<T extends FieldValues>(dirtyFields: Record<string, unknown>, values: T): Partial<T> {
  const result: Record<string, unknown> = {};

  for (const key of Object.keys(dirtyFields)) {
    const dirty = dirtyFields[key];
    const value = values[key];

    // 배열은 항목 추가·삭제 여부와 관계없이 변경된 전체 배열을 보낸다.
    // 따라서 모든 항목을 삭제한 []도 유지되어야 한다.
    if (dirty === true || Array.isArray(value)) {
      result[key] = value;
      continue;
    }

    if (dirty && typeof dirty === 'object' && value && typeof value === 'object') {
      const childDirty = getDirtyValues(dirty as Record<string, unknown>, value as FieldValues);

      if (Object.keys(childDirty).length > 0) {
        result[key] = childDirty;
      }
    }
  }

  return result as Partial<T>;
}

const UserImageWrapper = styled(ImageWrapper)`
  width: 200px;
  height: 200px;
  border-radius: ${({ theme }) => theme.radius.md};
`;

const Absolute = styled.div`
  position: absolute;
  top: -12px;
  right: -12px;
`;

export const InputWrapper = styled.div`
  display: flex;
  align-items: center;
  width: 100%;

  > label {
    width: 20%;
  }

  > div {
    width: 80%;
  }
`;

const TextArea = styled.textarea`
  width: 80%;
  padding: ${({ theme }) => theme.spacing.sm};
  background-color: ${({ theme }) => theme.colors.background.input.default};
  border: 1px solid ${({ theme }) => theme.colors.border.input.default};
  border-radius: ${({ theme }) => theme.radius.md};
  color: ${({ theme }) => theme.colors.text.primary};
  ${({ theme }) => theme.typography.scale.base};

  &:hover {
    background-color: color-mix(
      in oklab,
      ${({ theme }) => theme.colors.background.input.default},
      ${({ theme }) => (theme.mode === 'light' ? 'black 5%' : 'white 10%')}
    );
  }
`;

const PetSpeciesButtonContainer = styled.div`
  display: flex;
  overflow: hidden;
  width: 80%;
  border-radius: ${({ theme }) => theme.radius.md};
`;

const DayLabel = styled.label<{ $isSelected?: boolean }>`
  padding: ${({ theme }) => theme.spacing.sm};
  background-color: ${({ theme, $isSelected }) =>
    $isSelected ? theme.colors.background.box.accent : theme.colors.background.box.default};
  border-radius: ${({ theme }) => theme.radius.md};
  color: ${({ theme }) => theme.colors.text.inverse};

  transition:
    background-color 0.3s ease-in-out,
    transform 0.3s ease-in-out;
  cursor: pointer;

  &:hover {
    background-color: ${({ theme }) => theme.colors.background.box.accent};
  }
`;

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const fadeOut = keyframes`
  from { opacity: 1; }
  to { opacity: 0; }
`;
