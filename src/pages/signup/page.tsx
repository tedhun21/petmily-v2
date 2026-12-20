import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import useSWRMutation from 'swr/mutation';
import styled from '@emotion/styled';
import { toast } from '@/components/toast/toast';
import { isAxiosError } from 'axios';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';

import CustomDaumPostcode, { type PostcodeData } from '@/components/CustomDaumPostcode';
import Button from '@/components/ui/atoms/Button/Button';
import { Input } from '@/components/ui/atoms/Input/Input';
import Text from '@/components/ui/atoms/Text/Text';
import { Divider } from '@/styles/commonStyle';
import { poster } from '@/api';
import Spinner from '@/components/Spinner';
import Header from '@/components/headers/Header';
import Flex from '@/components/ui/Flex';
import Box from '@/components/ui/Box';
import { BackButton, OAuthGoogleLoginButton } from '@/components/ui/atoms/Button/Buttons';
import { Dialog } from '@/components/ui';
import { css, keyframes } from '@emotion/react';

const schema = yup.object().shape({
  username: yup
    .string()
    .min(2, '이름은 2자 이상이어야 합니다.')
    .matches(/[가-힣]+/, '한글만 가능합니다.')
    .required('이름은 필수입니다.'),
  phone: yup
    .string()
    .matches(/^010[0-9]{8}$/, "010으로 시작해야 하며 '-'를 제외한 총 11자리 숫자여야 합니다.")
    .required('전화번호는 필수입니다.'),
  address: yup.string().required('주소는 필수입니다.'),
  detailAddress: yup.string().required('상세주소는 필수입니다.'),
  zipcode: yup.string().required('우편번호는 필수입니다.'),
  email: yup.string().email('이메일 형식을 지켜주세요.').required('Email은 필수입니다.'),
  nickname: yup
    .string()
    .min(2, '닉네임은 2자 이상부터 가능합니다.')
    .matches(/^[^!@#$%^&*()_+{}[\]:;<>,.?~|]+$/, '특수문자가 없어야 합니다.')
    .required('닉네임은 필수입니다.'),
  password: yup
    .string()
    .min(8, '비밀번호는 8자리 이상이어야 합니다.')
    .matches(/^(?=.*[A-Za-z])(?=.*\d)/, '최소 1개의 영문자와 1개의 숫자를 반드시 포함해야 합니다. ')
    .required('비밀번호는 필수입니다.'),
  passwordConfirm: yup
    .string()
    .required('비밀번호 확인은 필수입니다.')
    .oneOf([yup.ref('password')], '비밀번호가 서로 다릅니다.'),
  isPetsitter: yup.boolean().default(false),
});
type IFormSignupInputs = yup.InferType<typeof schema>;

export default function SignupPage() {
  const navigate = useNavigate();

  const [postcodeOpen, setPostcodeOpen] = useState(false);

  const {
    register,
    getValues,
    setValue,
    handleSubmit,
    setError,
    clearErrors,
    watch,
    formState: { errors },
  } = useForm<IFormSignupInputs>({
    resolver: yupResolver(schema),
    defaultValues: {
      username: '',
      phone: '',
      address: '',
      detailAddress: '',
      zipcode: '',
      email: '',
      nickname: '',
      password: '',
      passwordConfirm: '',
      isPetsitter: false,
    },
  });

  const isPetsitter = watch('isPetsitter');

  const { trigger, isMutating } = useSWRMutation('/users', poster, {
    onSuccess: () => {
      navigate('/login');
      toast.success('회원 가입을 완료했어요. 로그인 해주세요');
    },
    onError: () => {
      toast.error('회원 가입에 실패 했어요. 다시 시도해주세요.');
    },
  });

  const handleComplete = (data: PostcodeData) => {
    if (data) {
      clearErrors('address');
    }

    const { address, zonecode } = data;

    setValue('address', address);
    setValue('zipcode', zonecode);

    setPostcodeOpen(false);
  };

  const onSubmit = async (data: IFormSignupInputs) => {
    const { isPetsitter } = data;

    const createData = {
      ...data,
      zipcode: getValues('zipcode'),
      role: isPetsitter ? 'petsitter' : 'client',
      provider: 'local',
      verified: false,
    };

    try {
      await trigger(createData);
    } catch (e) {
      if (isAxiosError(e)) {
        const response = e.response;

        if (response) {
          const { statusCode, message, field } = response.data;

          if (statusCode === 409) {
            if (field === 'email' || field === 'nickname') {
              setError(field, {
                type: 'manual',
                message: message,
              });
            }
          }
        }
      }
    }
  };

  return (
    <>
      <Header>
        <Header.Left>
          <BackButton />
        </Header.Left>
      </Header>

      <main>
        <Flex $dir="col" $align="center" $gap="xl">
          <Text $size="xl" $weight="bold">
            반가워요!
          </Text>

          <form onSubmit={handleSubmit(onSubmit)} style={{ maxWidth: '360px', width: '100%' }}>
            <Flex $dir="col" $gap="2xl">
              {/* 역할 선택 카드 섹션 */}
              <Flex $gap="md" $justify="center">
                <Flex $dir="col" $align="center" $gap="md">
                  <RoleCard active={!isPetsitter} onClick={() => setValue('isPetsitter', false)}>
                    <RoleImage src="/imgs/Signupforclient.png" alt="일반 회원" />
                  </RoleCard>
                  <Text $weight={!isPetsitter ? 'bold' : 'medium'} $color={!isPetsitter ? 'accent' : 'subtle'}>
                    일반 회원
                  </Text>
                </Flex>
                <Flex $dir="col" $align="center" $gap="md">
                  <RoleCard active={isPetsitter} onClick={() => setValue('isPetsitter', true)}>
                    <RoleImage src="/imgs/Signupforpetsitter.png" alt="펫시터 회원" />
                  </RoleCard>
                  <Text $weight={isPetsitter ? 'bold' : 'medium'} $color={isPetsitter ? 'accent' : 'subtle'}>
                    펫시터 회원
                  </Text>
                </Flex>
              </Flex>

              <Flex $dir="col" $gap="xs">
                <InputWrapper>
                  <Input
                    type="text"
                    placeholder="이름"
                    {...register('username', { required: true })}
                    $error={errors.username ? true : undefined}
                    $fullWidth
                  />
                  <div>
                    {errors.username?.message && (
                      <Text $size="xs" $color="error">
                        {errors.username?.message}
                      </Text>
                    )}
                  </div>
                </InputWrapper>
                <InputWrapper>
                  <Input
                    placeholder="연락처"
                    {...register('phone', { required: true })}
                    $error={errors.phone ? true : undefined}
                    $fullWidth
                  />
                  <div>
                    {errors.phone?.message && (
                      <Text $size="xs" $color="error">
                        {errors.phone?.message}
                      </Text>
                    )}
                  </div>
                </InputWrapper>
                <InputWrapper>
                  <Dialog.Root open={postcodeOpen} onOpenChange={() => setPostcodeOpen(true)}>
                    <Dialog.Trigger css={{ width: '100%' }} asChild>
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
                        css={(theme) => css`
                          position: fixed;
                          top: 50%;
                          left: 50%;
                          transform: translate(-50%, -50%);
                          width: 360px;
                          max-width: calc(100vw - 32px);
                          border-radius: ${theme.radius.lg};
                        `}
                      >
                        <CustomDaumPostcode onComplete={handleComplete} />
                      </Dialog.Content>
                    </Dialog.Portal>
                  </Dialog.Root>
                  <div>
                    {errors.address?.message && (
                      <Text $size="xs" $color="error">
                        {errors.address?.message}
                      </Text>
                    )}
                  </div>
                </InputWrapper>
                <InputWrapper>
                  <Input
                    type="text"
                    placeholder="상세주소"
                    {...register('detailAddress', { required: true })}
                    $error={errors.detailAddress ? true : undefined}
                    $fullWidth
                  />
                  <div>
                    {errors.detailAddress?.message && (
                      <Text $size="xs" $color="error">
                        {errors.detailAddress?.message}
                      </Text>
                    )}
                  </div>
                </InputWrapper>
                <InputWrapper>
                  <Input
                    type="email"
                    placeholder="이메일"
                    {...register('email', { required: true })}
                    $error={errors.email ? true : undefined}
                    $fullWidth
                  />
                  <div>
                    {errors.email?.message && (
                      <Text $size="xs" $color="error">
                        {errors.email?.message}
                      </Text>
                    )}
                  </div>
                </InputWrapper>
                <InputWrapper>
                  <Input
                    placeholder="닉네임"
                    {...register('nickname', { required: true })}
                    $error={errors.nickname ? true : undefined}
                    $fullWidth
                  />
                  <div>
                    {errors.nickname?.message && (
                      <Text $size="xs" $color="error">
                        {errors.nickname?.message}
                      </Text>
                    )}
                  </div>
                </InputWrapper>
                <InputWrapper>
                  <Input
                    placeholder="비밀번호"
                    type="password"
                    {...register('password', { required: true })}
                    $error={errors.password ? true : undefined}
                    $fullWidth
                  />
                  <div>
                    {errors.password?.message && (
                      <Text $size="xs" $color="error">
                        {errors.password?.message}
                      </Text>
                    )}
                  </div>
                </InputWrapper>
                <InputWrapper>
                  <Input
                    type="password"
                    placeholder="비밀번호 확인"
                    {...register('passwordConfirm', { required: true })}
                    $error={errors.passwordConfirm ? true : undefined}
                    $fullWidth
                  />
                  <div>
                    {errors.passwordConfirm?.message && (
                      <Text $size="xs" $color="error">
                        {errors.passwordConfirm?.message}
                      </Text>
                    )}
                  </div>
                </InputWrapper>
              </Flex>

              <Flex $dir="col" $gap="md">
                <Button type="submit" disabled={isMutating} variant="accent" size="lg">
                  {isMutating ? <Spinner /> : '펫밀리 등록'}
                </Button>

                <Flex $align="center" $gap="sm">
                  <Divider />
                  <span>OR</span>
                  <Divider />
                </Flex>

                <OAuthGoogleLoginButton />
              </Flex>
            </Flex>
          </form>
        </Flex>
      </main>
    </>
  );
}

const InputWrapper = styled(Box)`
  > div {
    min-height: 18px;
  }
`;

const RoleCard = styled(Box)<{ active: boolean }>`
  flex: 1;
  border: 2px solid ${({ theme, active }) => (active ? theme.colors.background.accent : theme.colors.border.default)};
  border-radius: ${({ theme }) => theme.radius.md};
  cursor: pointer;
  transition: all 0.2s ease;
  background-color: ${({ theme, active }) =>
    active ? `color-mix(in oklab, ${theme.colors.background.accent}, transparent 95%)` : 'transparent'};

  &:hover {
    border-color: ${({ theme }) => theme.colors.background.accent};
    transform: translateY(-2px);
  }
`;

const RoleImage = styled.img`
  width: 100%;
  height: auto;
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
