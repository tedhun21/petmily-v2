import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import styled from '@emotion/styled';
import { toast } from '@/components/toast/toast';

import { setAccessToken } from '@/store/slices/authSlice';
import { useAuthSWR, useAuthSWRMutation } from '@/hooks/authSWR';
import { fetcher, patcher } from '@/api';
import { UserRole } from '@/types/user.type';
import Spinner from '@/components/Spinner';
import Flex from '@/components/ui/Flex';

export default function RedirectPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();
  const accessToken = searchParams.get('access_token');

  const { data: me } = useAuthSWR(accessToken ? '/users/me' : null, fetcher);

  const { trigger: updateUserRole } = useAuthSWRMutation(me ? `/users/${me.id}` : null, patcher);

  const handleRoleChange = async (role: UserRole) => {
    try {
      const formData = new FormData();
      formData.append('data', JSON.stringify({ role }));

      const result = await updateUserRole(formData);
      if (result && result.access_token) {
        dispatch(setAccessToken(result.access_token));
        navigate('/', { replace: true });
        toast.success('환영해요!');
      }
    } catch (err) {
      console.error(err);
      toast.error('역할 변경 중 오류가 발생했습니다.');
    }
  };

  useEffect(() => {
    if (me && me.role !== UserRole.USER) {
      navigate('/', { replace: true });
      toast.success('환영해요!');
    }
  }, [me, navigate]);

  if (!me) {
    return <Spinner />;
  }

  return (
    <Flex as="main" $justify="center" $align="center" css={{ height: '100%' }}>
      {me && me.role === UserRole.USER ? (
        <Flex $dir="col" $gap="3xl">
          <ImageButton onClick={() => handleRoleChange(UserRole.CLIENT)}>
            <Image src="/imgs/Signupforclient.png" alt="보호자로 가입하기" />
            <Title>보호자로 가입하기</Title>
          </ImageButton>
          <ImageButton onClick={() => handleRoleChange(UserRole.PETSITTER)}>
            <Image src="/imgs/Signupforpetsitter.png" alt="펫시터로 가입하기" />
            <Title>펫시터로 가입하기</Title>
          </ImageButton>
        </Flex>
      ) : null}
    </Flex>
  );
}

const ImageButton = styled.button`
  position: relative;
  background-color: transparent;
  border: none;
  border-radius: ${({ theme }) => theme.radius.md};
  transition: all 0.2s linear;

  &:hover {
    transform: scale(1.01);

    & > div {
      color: ${({ theme }) => theme.colors.text.accent};
      font-family: inherit;
      transition: all 0.2s linear;
      ${({ theme }) => theme.typography.scale.xl};
    }
  }
`;

const Title = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  width: 100%;
  transform: translate(-50%, -50%);
  color: ${({ theme }) => theme.colors.text.primary};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  text-align: center;
  pointer-events: none;

  ${({ theme }) => theme.typography.scale.lg};
`;

const Image = styled.img`
  width: 100%;
  opacity: 0.5;
  transition: all 0.1s linear;

  &:hover {
    opacity: 1;
  }
`;
