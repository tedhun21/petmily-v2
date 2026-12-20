import styled from '@emotion/styled';
import { CheckCircle, Info, TriangleAlert, X, XCircle } from 'lucide-react';
import { useEffect, useState, type ReactElement } from 'react';
import { Toast } from '@/components/ui';
import { subscribeToast, type ToastItem, type ToastType } from './toast';
import { keyframes } from '@emotion/react';

interface ManagedToast extends ToastItem {
  open: boolean;
}

export function Toaster() {
  const [toasts, setToasts] = useState<ManagedToast[]>([]);

  useEffect(() => {
    return subscribeToast((toast) => {
      setToasts((prev) => [...prev.filter((item) => item.id !== toast.id), { ...toast, open: true }]);
    });
  }, []);

  const handleOpenChange = (id: string, open: boolean) => {
    if (!open) {
      // open을 false로 전환 → data-state='closed' → SlideOut 애니메이션 시작
      setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, open: false } : t)));
    }
  };

  const handleAnimationEnd = (id: string, e: React.AnimationEvent) => {
    // SlideOut 또는 SwipeOut 애니메이션이 끝나면 리스트에서 제거
    const target = e.currentTarget as HTMLElement;
    if (target.getAttribute('data-state') === 'closed') {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }
  };

  return (
    <Toast.Provider>
      {toasts.map((toast) => (
        <StyledToastRoot
          key={toast.id}
          $type={toast.type}
          open={toast.open}
          duration={toast.duration}
          onOpenChange={(open) => handleOpenChange(toast.id, open)}
          onAnimationEnd={(e) => handleAnimationEnd(toast.id, e)}
        >
          <IconBox $type={toast.type}>{TOAST_ICON[toast.type]}</IconBox>

          <Content>
            {toast.title && <ToastTitle>{toast.title}</ToastTitle>}
            {toast.description && <ToastDescription>{toast.description}</ToastDescription>}
          </Content>

          {toast.action && (
            <ToastAction
              altText={toast.action.altText || (typeof toast.action.label === 'string' ? toast.action.label : '실행')}
              onClick={toast.action.onClick}
            >
              {toast.action.label}
            </ToastAction>
          )}

          <ToastClose aria-label="닫기">
            <X size={16} />
          </ToastClose>
        </StyledToastRoot>
      ))}

      <ToastViewport />
    </Toast.Provider>
  );
}

const TOAST_ICON: Record<ToastType, ReactElement> = {
  default: <Info size={20} />,
  success: <CheckCircle size={20} />,
  error: <XCircle size={20} />,
  info: <Info size={20} />,
  warning: <TriangleAlert size={20} />,
};

const TOAST_COLOR: Record<ToastType, string> = {
  default: '#475569',
  success: '#16a34a',
  error: '#dc2626',
  info: '#2563eb',
  warning: '#d97706',
};

const ToastViewport = styled(Toast.Viewport)`
  position: fixed;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);

  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;

  width: max-content;
  max-width: calc(100vw - 32px);
  max-height: calc(100vh - 48px);

  padding: 0;
  margin: 0;
  list-style: none;
  z-index: 9999;
`;

const SlideIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const SlideOut = keyframes`
  from {
    opacity: 1;
    transform: translateY(0);
  }
  to {
    opacity: 0;
    transform: translateY(20px);
  }
`;

const SwipeOut = keyframes`
  from {
    opacity: 1;
  }
  to {
    opacity: 0;
    transform: translateX(100%);
  }
`;

const StyledToastRoot = styled(Toast.Root, {
  shouldForwardProp: (prop) => prop !== '$type',
})<{ $type: ToastType }>`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto auto;
  gap: 12px;
  align-items: center;
  width: 100%;
  min-height: 56px;
  padding: ${({ theme }) => theme.spacing.lg};
  border: 1px solid ${({ $type }) => TOAST_COLOR[$type]};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.background.box.default};
  box-shadow: ${({ theme }) => theme.shadow.md};
  color: ${({ theme }) => theme.colors.text.primary};

  &:hover > button,
  &:focus-within > button {
    opacity: 1;
    pointer-events: auto;
  }

  transform: translateX(var(--toast-swipe-move-x, 0));

  &[data-state='open'] {
    animation: ${SlideIn} 200ms ease-out;
  }

  /* 스와이프로 닫힐 때: x축 방향으로 밀려나가며 사라짐 */
  &[data-state='closed'][data-swipe='end'] {
    animation: ${SwipeOut} 150ms ease-in forwards;
  }

  /* 타이머/닫기 버튼으로 닫힐 때: 아래로 내려가며 사라짐 */
  &[data-state='closed']:not([data-swipe='end']) {
    animation: ${SlideOut} 200ms ease-in forwards;
  }

  &[data-swipe='move'] {
    transition: none;
  }

  &[data-swipe='end'] {
    transform: translateX(var(--toast-swipe-end-x));
  }
`;

const IconBox = styled.div<{ $type: ToastType }>`
  display: flex;
  color: ${({ $type }) => TOAST_COLOR[$type]};
`;

const Content = styled.div`
  min-width: 0;
`;

const ToastTitle = styled(Toast.Title)`
  font-size: 14px;
  font-weight: 700;
  line-height: 1.4;
  word-break: keep-all;
  overflow-wrap: anywhere;
  ${({ theme }) => theme.typography.scale.base};
`;

const ToastDescription = styled(Toast.Description)`
  margin-top: 4px;
  font-size: 13px;
  line-height: 1.45;
  color: ${({ theme }) => theme.colors.text.secondary};
  white-space: pre-line;
  word-break: keep-all;
  overflow-wrap: anywhere;
`;

const ToastClose = styled(Toast.Close)`
  display: inline-flex;

  align-items: center;
  justify-content: center;
  padding: 4px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: ${({ theme }) => theme.colors.text.secondary};
  cursor: pointer;
  opacity: 0;
  pointer-events: none;
  transition:
    opacity 150ms ease-in-out,
    background-color 150ms ease-in-out;

  &:focus-visible {
    opacity: 1;
    pointer-events: auto;
  }

  &:hover {
    background: ${({ theme }) => theme.colors.background.box.accent};
    color: ${({ theme }) => theme.colors.text.primary};
  }
`;

const ToastAction = styled(Toast.Action)`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 6px 12px;
  font-size: 13px;
  font-weight: 600;
  border-radius: 6px;
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  background: ${({ theme }) => theme.colors.background.box.default};
  color: ${({ theme }) => theme.colors.text.primary};
  cursor: pointer;
  white-space: nowrap;
  transition:
    background-color 150ms ease-in-out,
    border-color 150ms ease-in-out;

  &:hover {
    background: ${({ theme }) => theme.colors.background.box.accent};
    border-color: ${({ theme }) => theme.colors.border.input.default};
  }
`;
