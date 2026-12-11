import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { API_URL } from '@/config';
import Button from './Button';

function BackButton() {
  const navigate = useNavigate();
  return (
    <Button type="button" onClick={() => navigate(-1)} variant="transparent" size="icon-lg">
      <ArrowLeft />
    </Button>
  );
}

function OAuthGoogleLoginButton() {
  const handleGoogleOAuth = () => window.location.assign(`${API_URL}/auth/google`);

  return (
    <Button type="button" onClick={handleGoogleOAuth} variant="outline" size="lg">
      <img src="/imgs/GoogleLogo.svg" data-icon="inline-start" alt="Google" />
      Google 계정으로 로그인
    </Button>
  );
}

export { BackButton, OAuthGoogleLoginButton };
