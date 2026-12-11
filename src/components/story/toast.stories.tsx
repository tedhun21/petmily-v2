import { useEffect, useRef, useState, type ComponentProps } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';
import Button from '../ui/atoms/Button/Button';
import styled from '@emotion/styled';
import { keyframes } from '@emotion/react';
import { Toast } from '../ui';
import Text from '../ui/atoms/Text/Text';

const meta: Meta<typeof Toast.Root> = {
  title: 'Overlay/Toast',
  component: Toast.Root,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<ComponentProps<typeof Toast.Root>>;

export const Default: Story = {
  decorators: [(Story) => <div style={{ height: '100vh' }}>{Story()}</div>],
  render: () => {
    const [open, setOpen] = useState(false);
    const timerRef = useRef(0);

    useEffect(() => {
      return () => clearTimeout(timerRef.current);
    }, []);

    return (
      <Toast.Provider swipeDirection="right">
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
          <Button
            onClick={() => {
              setOpen(false);
              window.clearTimeout(timerRef.current);
              timerRef.current = window.setTimeout(() => {
                setOpen(true);
              }, 100);
            }}
          >
            Reseve
          </Button>
        </div>

        <ToastRootStyle open={open} onOpenChange={setOpen}>
          <Toast.Title>HI</Toast.Title>
          <Toast.Description>Hello</Toast.Description>
          <Toast.Action asChild altText="cancel the reservation">
            <Button variant="secondary">Undo</Button>
          </Toast.Action>
        </ToastRootStyle>

        <ToastViewportStyle />
      </Toast.Provider>
    );
  },
};

export const Duration: Story = {
  decorators: [(Story) => <div style={{ height: '100vh' }}>{Story()}</div>],
  render: () => {
    const [open, setOpen] = useState(false);
    const timerRef = useRef(0);

    useEffect(() => {
      return () => clearTimeout(timerRef.current);
    }, []);

    return (
      <Toast.Provider swipeDirection="right" duration={5000}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
          <Button
            onClick={() => {
              setOpen(false);
              window.clearTimeout(timerRef.current);
              timerRef.current = window.setTimeout(() => {
                setOpen(true);
              }, 100);
            }}
          >
            Reseve
          </Button>
        </div>

        <ToastRootStyle open={open} onOpenChange={setOpen}>
          <Toast.Title>Duration</Toast.Title>
          <Toast.Description>
            <div>
              <Text>5초뒤에 닫힙니다.</Text>
              <Text>마우스를 올려놓으면 타이머가 멈춥니다.</Text>
            </div>
          </Toast.Description>
          <Toast.Action asChild altText="cancel the reservation">
            <Button variant="secondary">Undo</Button>
          </Toast.Action>
        </ToastRootStyle>
        <ToastViewportStyle />
      </Toast.Provider>
    );
  },
};

const slideIn = keyframes`
  from {
    transform: translate(calc(100% + 25px));
  }
  to {
    transform:translateX(0);
  }
`;

const hide = keyframes`
  from { opacity: 1; }
  to { opacity: 0; }
`;

const ToastRootStyle = styled(Toast.Root)`
  background-color: white;
  border-radius: 6px;
  padding: 12px;
  display: grid;
  column-gap: 12px;
  align-items: center;
  &[data-state='open'] {
    animation: ${slideIn} 150ms cubic-bezier(0.16, 1, 0.3, 1);
  }
  &[data-state='closed'] {
    animation: ${hide} 100ms ease-in;
  }
`;

const ToastViewportStyle = styled(Toast.Viewport)`
  position: fixed;
  bottom: 0;
  right: 0;
  padding: 12px;
  width: 300px;
  maxwidth: 100vw;
  zindex: 1000;
  outline: none;
`;
