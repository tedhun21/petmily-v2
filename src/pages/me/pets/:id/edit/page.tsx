import { useEffect, useRef, useMemo, useState, type ChangeEvent, type MouseEvent } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import { useForm, useWatch } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { toast } from '@/components/toast/toast';
import { Cat, Dog, Mars, Trash, Venus, X } from 'lucide-react';

import { useAuthSWR, useAuthSWRMutation } from '@/hooks/authSWR';
import {
  Absolute,
  InputError,
  InputLabel,
  InputWrapper,
  NeuteringButton,
  PetImageWrapper,
  PetTextarea,
  TypeRadioLabel,
} from '../../register/page';
import { fetcher, deleter, updater } from '@/api';
import { PetGender, PetSpecies, type PetSpeciesType } from '@/types/pet.type';
import { Input } from '@/components/ui/atoms/Input/Input';
import { ImageCentered } from '@/styles/commonStyle';
import Text from '@/components/ui/atoms/Text/Text';
import Button from '@/components/ui/atoms/Button/Button';
import Header from '@/components/headers/Header';
import Box from '@/components/ui/Box';
import Flex from '@/components/ui/Flex';
import BottomCTA from '@/components/ui/layout/BottomCTA/BottomCTA';
import { BackButton } from '@/components/ui/atoms/Button/Buttons';
import { Dialog } from '@/components/ui';
import { css, keyframes } from '@emotion/react';

const schema = yup.object().shape({
  species: yup.string().oneOf(['dog', 'cat'], '강아지인가요 고양이인가요?').required('이 항목은 필수입니다.'),
  name: yup.string().max(50, '이름은 최대 50자를 초과할 수 없습니다.').required('이 항목은 필수입니다.'),
  age: yup
    .number()
    .required('이 항목은 필수입니다.')
    .typeError('이 항목은 필수입니다.(정수만 가능)')
    .integer('나이는 정수로 입력해 주세요.')
    .min(1, '나이는 1살 이상이어야 합니다.')
    .max(100, '나이는 100살 이하이어야 합니다.'),
  breed: yup.string().max(50, '품종은 최대 50자를 초과할 수 없습니다.').required('이 항목은 필수입니다.'),
  weight: yup
    .number()
    .typeError('몸무게는 숫자만 입력해 주세요.')
    .min(1, '몸무게는 1kg 이상이어야 합니다.')
    .max(100, '몸무게는 100kg 이하이어야 합니다.')
    .required('이 항목은 필수입니다.'),
  gender: yup.string().oneOf(['male', 'female'], '성별을 선택해주세요.').required('이 항목은 필수입니다.'),
  neutering: yup.boolean().required('이 항목은 필수입니다.'),
  body: yup.string().max(1000, '소개는 최대 1000자를 초과할 수 없습니다.'),
  photo: yup.mixed<File | string>().nullable(),
  deletePhoto: yup.string(),
});

export default function EditPetPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const {
    register,
    getValues,
    setValue,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
  });

  const species = useWatch({ control, name: 'species', defaultValue: PetSpecies.DOG });
  const neutering = useWatch({ control, name: 'neutering', defaultValue: false });
  const photo = useWatch({ control, name: 'photo', defaultValue: null });
  const deletePhoto = useWatch({ control, name: 'deletePhoto' });
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const { data: pet } = useAuthSWR(`/pets/${id}`, fetcher);

  const { trigger: updateTrigger, isMutating } = useAuthSWRMutation(`/pets/${id}`, updater, {
    onSuccess: () => {
      navigate('/me');
      toast.success('수정 완료했어요');
    },
    onError: () => {
      toast.error('수정 실패했어요. 다시 시도해 주세요.');
    },
  });

  const { trigger: deleteTrigger } = useAuthSWRMutation(`/pets/${id}`, deleter, {
    onSuccess: () => {
      navigate('/me');
      toast.success('펫 정보를 삭제 했어요');
    },
    onError: () => {
      toast.error('펫 정보 삭제에 실패했어요. 다시 시도해주세요.');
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

  const handleUploadButtonClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (file) {
      setValue('deletePhoto', undefined);
      setValue('photo', file);
    }
  };

  const handleDeletePhoto = () => {
    const currentPhoto = getValues('photo');

    if (currentPhoto) {
      if (typeof currentPhoto === 'string') {
        setValue('deletePhoto', currentPhoto);
      } else if (currentPhoto instanceof File) {
        setValue('photo', null);
      }
    }
  };

  const handlePetSpecies = (e: MouseEvent<HTMLInputElement>) => {
    const value = (e.target as HTMLInputElement).value as PetSpeciesType;
    setValue('species', value);
  };

  const handlePetDelete = async () => {
    try {
      await deleteTrigger();
    } finally {
      setIsDeleteDialogOpen(false);
    }
  };

  const onSubmit = async (data: any) => {
    const { photo, ...rest } = data;

    const formData = new FormData();

    formData.append('data', JSON.stringify(rest));

    if (photo && photo instanceof File) {
      formData.append('file', photo);
    }

    await updateTrigger(formData);
  };

  // 펫 정보 가져와서 input 기본값 설정 (react hook form)
  useEffect(() => {
    if (pet) {
      setValue('species', pet.species);
      setValue('name', pet.name);
      setValue('age', pet.age);
      setValue('neutering', pet.neutering);
      setValue('breed', pet.breed);
      setValue('weight', pet.weight);
      setValue('gender', pet.gender);
      setValue('body', pet.body);
      setValue('photo', pet?.photo);
    }
  }, [pet, setValue]);

  return (
    <>
      <Header>
        <Header.Left>
          <BackButton />
        </Header.Left>
        <Header.Center>
          <Text $size="lg">나의 펫밀리 수정</Text>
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
                  background-color: ${theme.colors.background.box.default};
                  padding: ${theme.space.lg};
                  border-radius: ${theme.space.md};
                `}
              >
                <Flex $justify="center">
                  <Dialog.Title>펫 삭제</Dialog.Title>
                </Flex>
                <Dialog.Description
                  css={(theme) => css`
                    margin-top: ${theme.space.md};
                  `}
                >
                  정말로 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
                </Dialog.Description>

                <Flex
                  $gap="md"
                  css={(theme) => css`
                    margin-top: ${theme.space.lg};
                  `}
                >
                  <Button type="button" variant="error" onClick={handlePetDelete} fullWidth>
                    삭제
                  </Button>
                  <Dialog.Close asChild>
                    <Button variant="default" fullWidth>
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
        {/* 사진 선택 */}
        <Box $p={40}>
          <Flex $dir="col" $align="center" $gap="md">
            <div css={{ position: 'relative' }}>
              <PetImageWrapper>
                <ImageCentered
                  src={
                    previewURL
                      ? previewURL
                      : species === PetSpecies.DOG
                        ? '/imgs/dog-profile.webp'
                        : species === PetSpecies.CAT
                          ? '/imgs/cat-profile.webp'
                          : undefined
                  }
                  alt="pet_photo"
                />
                <input
                  id="photoInput"
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={handleImageChange}
                  hidden
                />
              </PetImageWrapper>
              {previewURL && (
                <Absolute>
                  <Button type="button" onClick={handleDeletePhoto} variant="error">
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
            {/* 펫 타입 */}
            <Box $w="100%" $br="lg" css={{ overflow: 'hidden' }}>
              <Flex>
                <TypeRadioLabel $isSelected={species === PetSpecies.DOG}>
                  <input
                    hidden
                    type="radio"
                    value={PetSpecies.DOG}
                    {...register('species')}
                    onClick={handlePetSpecies}
                  />
                  <Dog />
                </TypeRadioLabel>
                <TypeRadioLabel $isSelected={species === PetSpecies.CAT}>
                  <input
                    hidden
                    type="radio"
                    value={PetSpecies.CAT}
                    {...register('species')}
                    onClick={handlePetSpecies}
                  />
                  <Cat />
                </TypeRadioLabel>
              </Flex>
            </Box>

            {/* 이름 */}
            <InputWrapper>
              <InputLabel htmlFor="name">이름</InputLabel>
              <InputError>
                <Input type="text" placeholder="e.g. 도기" {...register('name')} $fullWidth />
                {errors.name && <Text color="error">{errors.name.message}</Text>}
              </InputError>
            </InputWrapper>

            {/* 품종 */}
            <InputWrapper>
              <InputLabel htmlFor="breed">품종</InputLabel>
              <InputError>
                <Input type="text" placeholder="e.g. 골든 리트리버, 샴" {...register('breed')} $fullWidth />
                {errors.breed && <Text color="error">{errors.breed.message}</Text>}
              </InputError>
            </InputWrapper>

            {/* 성별 */}
            <InputWrapper>
              <InputLabel htmlFor="gender">성별</InputLabel>
              <InputError>
                <Flex $justify="around" $align="center">
                  <Flex $align="center" $gap="sm">
                    <input type="radio" value={PetGender.MALE} {...register('gender')} />
                    <Mars />
                  </Flex>
                  <Flex $align="center" $gap="sm">
                    <input type="radio" value={PetGender.FEMALE} {...register('gender')} />
                    <Venus />
                  </Flex>

                  <NeuteringButton htmlFor="neutering-checkbox" $isSelected={neutering}>
                    <input id="neutering-checkbox" type="checkbox" {...register('neutering')} hidden />
                    {neutering ? '중성화 O' : '중성화 X'}
                  </NeuteringButton>
                </Flex>
                {errors.gender && <Text color="error">{errors.gender.message}</Text>}
                {errors.neutering && <Text color="error">{errors.neutering.message}</Text>}
              </InputError>
            </InputWrapper>

            {/* 나이 */}
            <InputWrapper>
              <InputLabel htmlFor="age">나이</InputLabel>
              <InputError>
                <Flex $align="center" $gap="md">
                  <Input id="age" type="number" {...register('age')} $fullWidth css={{ textAlign: 'right' }} />
                  <span>살</span>
                </Flex>
                {errors.age && <Text color="error">{errors.age.message}</Text>}
              </InputError>
            </InputWrapper>

            {/* 몸무게 */}
            <InputWrapper>
              <InputLabel htmlFor="weight">몸무게</InputLabel>
              <InputError>
                <Flex $align="center" $gap="sm">
                  <Input id="weight" type="number" {...register('weight')} $fullWidth css={{ textAlign: 'right' }} />
                  <span>kg</span>
                </Flex>
                {errors.weight && <Text color="error">{errors.weight.message}</Text>}
              </InputError>
            </InputWrapper>

            {/* 펫소개 */}
            <InputWrapper>
              <InputLabel htmlFor="body">소개</InputLabel>
              <PetTextarea rows={5} {...register('body')} />
            </InputWrapper>
          </Flex>
        </Box>

        <BottomCTA>
          <Button type="submit" loading={isMutating} disabled={isMutating} variant="accent" size="lg" fullWidth>
            펫 수정하기
          </Button>
        </BottomCTA>
      </form>
    </>
  );
}

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const fadeOut = keyframes`
  from { opacity: 1; }
  to { opacity: 0; }
`;
