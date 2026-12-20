import { useMemo, useRef, type ChangeEvent, type MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from '@emotion/styled';
import { useForm, useWatch } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import useSWRMutation from 'swr/mutation';
import { toast } from '@/components/toast/toast';
import { Cat, Dog, Mars, Venus, X } from 'lucide-react';

import { PetGender, PetSpecies } from '@/types/pet.type';
import { poster } from '@/api';
import Button from '@/components/ui/atoms/Button/Button';
import { Input } from '@/components/ui/atoms/Input/Input';
import { ImageCentered } from '@/styles/commonStyle';
import Text from '@/components/ui/atoms/Text/Text';
import Header from '@/components/headers/Header';
import BottomCTA from '@/components/ui/layout/BottomCTA/BottomCTA';
import Box from '@/components/ui/Box';
import Flex from '@/components/ui/Flex';
import { BackButton } from '@/components/ui/atoms/Button/Buttons';

const schema = yup.object().shape({
  species: yup.string().oneOf(['dog', 'cat'], '강아지인가요 고양이인가요?').required('이 항목은 필수입니다.'),
  name: yup.string().max(50, '이름은 최대 50자를 초과할 수 없습니다.').required('이 항목은 필수입니다.'),
  age: yup
    .number()
    .required('이 항목은 필수입니다.')
    .typeError('이 항목은 필수입니다.(정수만 가능)')
    .integer('나이는 정수로 입력해 주세요')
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
  photo: yup.mixed<File>().nullable(),
});

export default function CreatePetPage() {
  const navigate = useNavigate();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    control,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      species: PetSpecies.DOG,
    },
  });

  const species = useWatch({ control, name: 'species', defaultValue: PetSpecies.DOG });
  const neutering = useWatch({ control, name: 'neutering', defaultValue: false });
  const photo = useWatch({ control, name: 'photo', defaultValue: null });

  const previewURL = useMemo(() => {
    if (photo instanceof File) {
      return URL.createObjectURL(photo);
    }

    return typeof photo === 'string' ? photo : null;
  }, [photo]);

  const { trigger, isMutating } = useSWRMutation('/pets', poster, {
    onSuccess: () => {
      navigate('/me');
      toast.success('펫밀리 등록을 완료했어요');
    },
    onError: () => {
      toast.error('펫밀리 등록을 실패했어요\n다시 시도해주세요.');
    },
  });

  const handleUploadButtonClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (file) {
      setValue('photo', file);
    }
  };

  const handleDeletePhoto = () => {
    const currentPhoto = getValues('photo');

    if (currentPhoto) {
      setValue('photo', null);
    }
  };

  const handlePetSpecies = (e: MouseEvent<HTMLInputElement>) => {
    const value = (e.target as HTMLInputElement).value as PetSpecies;
    setValue('species', value);
  };

  const onSubmit = (data: any) => {
    const { photo, ...rest } = data;
    const formData = new FormData();

    formData.append('data', JSON.stringify(rest));

    if (photo && photo instanceof File) {
      formData.append('file', photo);
    }

    trigger(formData);
  };

  return (
    <>
      <Header>
        <Header.Left>
          <BackButton />
        </Header.Left>
        <Header.Center>
          <Text $size="lg">나의 펫밀리 등록</Text>
        </Header.Center>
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
                  <Button type="button" onClick={handleDeletePhoto} variant="error" rounded="full">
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
                {errors.age && <Text $color="error">{errors.age.message}</Text>}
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
                {errors.weight && <Text $color="error">{errors.weight.message}</Text>}
              </InputError>
            </InputWrapper>

            {/* 소개 */}
            <InputWrapper>
              <InputLabel htmlFor="body">소개</InputLabel>
              <PetTextarea rows={5} {...register('body')} />
            </InputWrapper>
          </Flex>
        </Box>

        <BottomCTA>
          <Button type="submit" loading={isMutating} disabled={isMutating} variant="accent" size="lg" fullWidth>
            펫 등록하기
          </Button>
        </BottomCTA>
      </form>
    </>
  );
}

export const PetImageWrapper = styled.div`
  position: relative;
  width: 200px;
  height: 200px;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radius.md};
`;

export const Absolute = styled.div`
  position: absolute;
  top: -12px;
  right: -12px;
`;

export const InputWrapper = styled.div`
  display: flex;
  align-items: center;
  width: 100%;

  & > label {
    width: 20%;
  }

  & > label + * {
    // <label> 태그 바로 다음에 오는 직계 자식 *어떤* 태그든
    width: 80%;
  }
`;

export const InputLabel = styled.label``;

export const InputError = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

export const TypeRadioLabel = styled.label<{ $isSelected?: boolean }>`
  display: flex;
  flex: 1;
  justify-content: center;
  align-items: center;
  padding: ${({ theme }) => theme.spacing.sm};
  background-color: ${({ theme, $isSelected }) =>
    $isSelected ? theme.colors.background.box.accent : theme.colors.background.box.default};
  color: ${({ theme, $isSelected }) => ($isSelected ? theme.colors.text.inverse : theme.colors.text.primary)};
  transition: 0.3s ease-in-out;
  cursor: pointer;

  ${({ theme, $isSelected }) =>
    !$isSelected &&
    `
    &:hover {
      background-color: color-mix(
        in oklab,
        ${theme.colors.background.box.default},
        ${theme.mode === 'dark' ? 'white 10%' : 'black 5%'}
      );
    }
  `}
`;

export const GenderRadioLabel = styled.label`
  ${({ theme }) => theme.typography.scale.sm};
`;

export const NeuteringButton = styled.label<{ $isSelected: boolean }>`
  background-color: ${({ theme, $isSelected }) =>
    $isSelected ? theme.colors.background.box.accent : theme.colors.background.box.default};
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.lg}`};
  border-radius: ${({ theme }) => theme.radius.sm};
  color: ${({ theme, $isSelected }) => ($isSelected ? theme.colors.text.inverse : theme.colors.text.primary)};
  cursor: pointer;
  transition: background-color 0.2s ease-in-out;
  ${({ theme, $isSelected }) =>
    `background-color:${$isSelected ? theme.colors.background.badge.accent : theme.colors.background.badge.secondary}`}

  ${({ theme }) =>
    `
    &:hover {
      background-color: color-mix(
        in oklab,
        ${theme.colors.background.box.default},
        ${theme.mode === 'dark' ? 'white 10%' : 'black 5%'}
      );
    }
  `}
`;

export const PetTextarea = styled.textarea`
  flex: auto;
  width: 100%;
  padding: ${({ theme }) => theme.spacing.sm};
  background-color: ${({ theme }) => theme.colors.background.input.default};
  border: 1px solid ${({ theme }) => theme.colors.border.input.default};
  border-color: ${({ theme }) => theme.colors.border.input.default};
  border-radius: ${({ theme }) => theme.radius.md};
  color: inherit;
  &:focus {
    outline: none;
  }

  &:hover:not(:disabled) {
    background-color: color-mix(
      in oklab,
      ${({ theme }) => theme.colors.background.input.default},
      ${({ theme }) => (theme.mode === 'light' ? 'black' : 'white')} 5%
    );
  }

  &:focus {
    border-color: color-mix(
      in oklab,
      ${({ theme }) => theme.colors.border.input.default},
      ${({ theme }) => (theme.mode === 'light' ? 'black' : 'white')} 30%
    );
  }
`;
