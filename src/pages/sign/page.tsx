import { Link, useNavigate } from 'react-router-dom';

import useSWRMutation from 'swr/mutation';
import { toast } from '@/components/toast/toast';
import { isAxiosError } from 'axios';
import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import { poster } from '@/api';
import Spinner from '@/components/Spinner';
import Button from '@/components/ui/atoms/Button/Button';
import Text from '@/components/ui/atoms/Text/Text';
import { Input } from '@/components/ui/atoms/Input/Input';
import { Divider } from '@/styles/commonStyle';
import Box from '@/components/ui/Box';
import Flex from '@/components/ui/Flex';
import { OAuthGoogleLoginButton } from '@/components/ui/atoms/Button/Buttons';
import { useDispatch } from 'react-redux';
import { setAccessToken } from '@/store/slices/authSlice';

const schema = yup.object().shape({
  email: yup.string().email('이메일 형식을 지켜주세요.').required('ID는 필수입니다.'),
  password: yup
    .string()
    .min(8, '비밀번호는 8자리 이상이어야 합니다.')
    .matches(/^(?=.*[A-Za-z])(?=.*\d)/, '최소 1개의 영문자와 1개의 숫자를 반드시 포함해야 합니다. ')
    .required('비밀번호는 필수입니다.'),
});

type IFormLoginInputs = yup.InferType<typeof schema>;

export default function SignPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<IFormLoginInputs>({
    resolver: yupResolver(schema),
  });

  const { trigger, isMutating } = useSWRMutation('/auth/signin', poster, {
    onSuccess: async (data) => {
      if (data.access_token) {
        dispatch(setAccessToken(data.access_token));
        navigate('/');
        toast.success('환영해요!');
      }
    },
    onError: (e) => {
      if (isAxiosError(e)) {
        if (e.response) {
          const data = e.response.data;

          if (data.statusCode === 400) {
            if (data.message.includes('email')) {
              setError('email', { message: data.message });
            } else if (data.message.includes('password')) {
              setError('password', { message: data.message });
            }
          }
        }
      }
      toast.error('로그인에 실패헸어요. 다시 시도해 주세요');
    },
  });

  const onSubmit = (data: IFormLoginInputs) => {
    const { email, password } = data;

    trigger({ email, password });
  };

  return (
    <Box as="main" $pt="5xl">
      <Flex $dir="col" $justify="center" $align="center" $gap="5xl">
        <Link to="/">
          <img src="/imgs/Logo.svg" alt="logo" width="150px" height="48px" />
        </Link>

        <form onSubmit={handleSubmit(onSubmit)} style={{ maxWidth: '360px', width: '100%' }}>
          <Flex $dir="col" $gap="2xl">
            <Flex $dir="col" $gap="sm">
              <div>
                <Input
                  type="email"
                  placeholder="아이디"
                  {...register('email', { required: true })}
                  $size="md"
                  $error={!!errors.email}
                  $fullWidth
                />

                <div style={{ minHeight: 18 }}>
                  {errors?.email && (
                    <Text $size="xs" $color="error">
                      {errors.email?.message}
                    </Text>
                  )}
                </div>
              </div>
              <div>
                <Input
                  type="password"
                  placeholder="비밀번호"
                  {...register('password', { required: true })}
                  $size="md"
                  $fullWidth
                  $error={!!errors.password}
                />

                <div style={{ minHeight: 18 }}>
                  {errors?.password && (
                    <Text $size="xs" $color="error">
                      {errors.password?.message}
                    </Text>
                  )}
                </div>
              </div>
            </Flex>

            <Flex $dir="col" $gap="md">
              <Button type="submit" disabled={isMutating} variant="accent" size="lg" fullWidth>
                {isMutating ? <Spinner /> : '로 그 인'}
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

        <Flex $dir="col" $gap="md">
          <Flex $justify="center" $align="center" $gap="md">
            <span>처음이신가요?</span>
            <Button variant="link" asChild>
              <Link to="/signup">회원가입하기</Link>
            </Button>
          </Flex>
          <Flex $justify="center" $align="center" $gap="md">
            <span>아이디를 잊으셨나요?</span>
            <Button variant="link" asChild>
              <Link to="/login/find-id">아이디 찾기</Link>
            </Button>
          </Flex>
        </Flex>
      </Flex>
    </Box>
  );
}
