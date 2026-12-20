import { useState, type ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import styled from '@emotion/styled';
import Button from '../ui/atoms/Button/Button';
import Flex from '../ui/Flex';
import Text from '../ui/atoms/Text/Text';
import { css, keyframes } from '@emotion/react';
import { Dialog } from '../ui';

const meta: Meta<typeof Dialog.Root> = {
  title: 'Overlay/Dialog',
  component: Dialog.Root,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => {
      if (typeof document !== 'undefined' && !document.getElementById('portal-root')) {
        const portalRoot = document.createElement('div');
        portalRoot.setAttribute('id', 'portal-root');
        document.body.appendChild(portalRoot);
      }

      return (
        <Flex $justify="center" $align="center" style={{ minHeight: '100vh' }}>
          <Story />
        </Flex>
      );
    },
  ],
};

export default meta;
type Story = StoryObj<ComponentProps<typeof Dialog.Root>>;

export const Uncontrolled: Story = {
  render: () => (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Button>Open Dialog</Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <OverlayStyle />
        <ContentStyle style={{ backgroundColor: 'white', padding: 8, borderRadius: 12 }}>
          <Dialog.Title>Uncontrolled</Dialog.Title>
          <Dialog.Description>내부의 열림 닫힘으로 제어됩니다.</Dialog.Description>
          <Dialog.Close asChild>
            <Button>Close</Button>
          </Dialog.Close>
        </ContentStyle>
      </Dialog.Portal>
    </Dialog.Root>
  ),
};

export const Controlled: Story = {
  render: () => {
    const [open, setOpen] = useState(false);

    return (
      <>
        <span>{`상태:${open ? '열림' : '닫힘'}`}</span>
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger asChild>
            <Button>Open Dialog</Button>
          </Dialog.Trigger>
          <Dialog.Portal>
            <OverlayStyle />
            <ContentStyle style={{ backgroundColor: 'white', padding: 8, borderRadius: 12 }}>
              <Dialog.Title>Controlled Modal</Dialog.Title>
              <Dialog.Description>외부 상태로 열림과 닫힘을 직접 제어합니다.</Dialog.Description>
              <Dialog.Close asChild>
                <Button>Close</Button>
              </Dialog.Close>
            </ContentStyle>
          </Dialog.Portal>
        </Dialog.Root>
      </>
    );
  },
};

export const NonModal: Story = {
  render: () => (
    <Dialog.Root modal={false}>
      <Dialog.Trigger asChild>
        <Button variant="outline">Open Non-Modal</Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <ContentStyle style={{ backgroundColor: 'white', padding: 8, borderRadius: 12, border: '1px solid gray' }}>
          modal 설정이 없습니다.
        </ContentStyle>
      </Dialog.Portal>
    </Dialog.Root>
  ),
};

export const SlidePreview: Story = {
  render: () => {
    return (
      <Flex $dir="col" $gap="sm" $align="center">
        {['left', 'right', 'top', 'bottom'].map((side) => (
          <Dialog.Root key={side} modal>
            <Dialog.Trigger asChild>
              <Button>{side}로 열기</Button>
            </Dialog.Trigger>
            <Dialog.Portal>
              <SlideOverlayStyle />
              <ContentSlideStyle $side={side as 'left' | 'right' | 'top' | 'bottom'}>
                <Text>{side}로 열린 Dialog입니다</Text>
                <Dialog.Close asChild>
                  <Button>닫기</Button>
                </Dialog.Close>
              </ContentSlideStyle>
            </Dialog.Portal>
          </Dialog.Root>
        ))}
      </Flex>
    );
  },
};

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const fadeOut = keyframes`
  from { opacity: 1; }
  to { opacity: 0; }
`;

const OverlayStyle = styled(Dialog.Overlay)`
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.48);
  opacity: 0;
  animation: ${fadeIn} 160ms ease-out forwards;

  &[data-state='closed'] {
    animation: ${fadeOut} 120ms ease-in forwards;
  }
`;

const ContentStyle = styled(Dialog.Content)`
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
`;

const SlideOverlayStyle = styled(Dialog.Overlay)`
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.48);
  opacity: 0;
  animation: ${fadeIn} 160ms ease-out forwards;

  &[data-state='closed'] {
    animation: ${fadeOut} 120ms ease-in forwards;
  }
`;

const slideLeftIn = keyframes`
  from {
    transform: translateX(-100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
`;

const slideLeftOut = keyframes`
  from {
    transform: translateX(0);
    opacity: 1;
  }
  to {
    transform: translateX(-100%);
    opacity: 0;
  }
`;

const slideRightIn = keyframes`
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
`;

const slideRightOut = keyframes`
  from {
    transform: translateX(0);
    opacity: 1;
  }
  to {
    transform: translateX(100%);
    opacity: 0;
  }
`;

const slideTopIn = keyframes`
  from {
    transform: translateY(-100%);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
`;

const slideTopOut = keyframes`
  from {
    transform: translateY(0);
      opacity: 1;
  }
  to {
    transform: translateY(-100%);
    opacity: 0;
  }
`;

const slideBottomIn = keyframes`
  from {
    transform: translateY(100%);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
`;

const slideBottomOut = keyframes`
  from {
    transform: translateY(0);
    opacity: 1;
  }
  to {
    transform: translateY(100%);
    opacity: 0;
  }
`;

const ContentSlideStyle = styled(Dialog.Content, {
  shouldForwardProp: (prop) => !prop.startsWith('$'),
})<{
  $side: 'left' | 'right' | 'top' | 'bottom';
}>`
  position: fixed;
  background: #fff;
  z-index: 1000;
  will-change: transform, opacity;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px;
  box-sizing: border-box;

  ${({ $side }) =>
    $side === 'left' &&
    css`
      top: 0;
      left: 0;
      height: 100vh;
      width: min(420px, calc(100vw - 32px));
      transform: translateX(-100%);
      animation: ${slideLeftIn} 160ms ease-out forwards;
      &[data-state='closed'] {
        animation: ${slideLeftOut} 120ms ease-in forwards;
      }
    `}

  ${({ $side }) =>
    $side === 'right' &&
    css`
      top: 0;
      right: 0;
      height: 100vh;
      width: min(420px, calc(100vw - 32px));
      transform: translateX(100%);
      animation: ${slideRightIn} 160ms ease-out forwards;
      &[data-state='closed'] {
        animation: ${slideRightOut} 120ms ease-in forwards;
      }
    `}

  ${({ $side }) =>
    $side === 'top' &&
    css`
      top: 0;
      left: 0;
      width: 100vw;
      height: min(420px, calc(100vh - 32px));
      transform: translateY(-100%);
      animation: ${slideTopIn} 160ms ease-out forwards;
      &[data-state='closed'] {
        animation: ${slideTopOut} 120ms ease-in forwards;
      }
    `}

  ${({ $side }) =>
    $side === 'bottom' &&
    css`
      left: 0;
      bottom: 0;
      width: 100vw;
      height: min(420px, calc(100vh - 32px));
      transform: translateY(100%);
      animation: ${slideBottomIn} 160ms ease-out forwards;
      &[data-state='closed'] {
        animation: ${slideBottomOut} 120ms ease-in forwards;
      }
    `}
`;
