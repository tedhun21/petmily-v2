import type { Meta, StoryObj } from '@storybook/react-vite';
import Button from '../ui/atoms/Button/Button';
import { useState, type ComponentProps } from 'react';
import Flex from '../ui/Flex';
import Text from '../ui/atoms/Text/Text';
import { Popover } from '../ui';

/**
 * `Popover` 컴포넌트는 특정 요소를 기준으로 나타나는 부유형 컨텐츠입니다.
 * 주로 마우스 클릭 시 상세 정보나 메뉴 등을 보여줄 때 사용합니다.
 */
const meta: Meta<typeof Popover.Root> = {
  title: 'Overlay/Popover',
  component: Popover.Root,
  tags: ['autodocs'],
  decorators: [
    (Story) => {
      // 스토리북 환경에서 portal-root가 없으면 생성
      if (typeof document !== 'undefined' && !document.getElementById('portal-root')) {
        const portalRoot = document.createElement('div');
        portalRoot.setAttribute('id', 'portal-root');
        document.body.appendChild(portalRoot);
      }
      return <Story />;
    },
  ],
};

export default meta;
type Story = StoryObj<ComponentProps<typeof Popover.Root>>;

/**
 * ### 1. 비제어 방식 (Uncontrolled)
 * 별도의 상태 관리 없이 `Popover.Trigger`를 통해 동작합니다.
 * 외부 영역 클릭 시 자동으로 닫힙니다.
 */
export const Uncontrolled: Story = {
  decorators: [(Story) => <div style={{ height: '100%' }}>{Story()}</div>],
  render: () => (
    <Popover.Root>
      <Popover.Trigger asChild>
        <Button variant="secondary">비제어 팝오버 열기</Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="bottom"
          align="center"
          sideOffset={8}
          style={{
            backgroundColor: 'white',
            padding: '16px',
            borderRadius: '12px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
            border: '1px solid #eee',
            width: '240px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          <Popover.Title>Uncontrolled</Popover.Title>
          <Popover.Description>별도의 상태 관리 없이 트리거 클릭만으로 동작하는 팝오버입니다.</Popover.Description>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  ),
};

/**
 * ### 2. 제어 방식 (Controlled)
 * `open`과 `onOpenChange`를 통해 외부에서 상태를 직접 제어합니다.
 */
export const Controlled: Story = {
  render: () => {
    const [isOpen, setIsOpen] = useState(false);

    return (
      <Flex $dir="col" $gap="md" $align="center">
        <Text $color="secondary">상태: {isOpen ? '열림' : '닫힘'}</Text>
        {/* test */}
        <button id="outside">outside</button>
        <Popover.Root open={isOpen} onOpenChange={setIsOpen}>
          <Popover.Trigger asChild>
            <Button onClick={() => setIsOpen(true)}>제어형 팝오버 열기</Button>
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content
              sideOffset={8}
              style={{
                backgroundColor: 'white',
                padding: '16px',
                borderRadius: '12px',
                boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                border: '1px solid #eee',
                width: '240px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <Popover.Title>Controlled</Popover.Title>
              <Popover.Description>외부 상태를 통해 열고 닫기를 제어하고 있습니다.</Popover.Description>
              <Popover.Close asChild>
                <Button onClick={() => setIsOpen(false)}>Close</Button>
              </Popover.Close>
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
      </Flex>
    );
  },
};

/**
 * ### 3. 배치 설정 (Placements)
 * `side`와 `align` 속성을 통해 다양한 위치에 팝오버를 띄울 수 있습니다.
 */
export const Placements: Story = {
  render: () => (
    <Flex style={{ height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px' }}>
        {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
          <Popover.Root key={side}>
            <Popover.Trigger asChild>
              <Button size="sm" style={{ width: '120px' }}>
                {side}
              </Button>
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Content side={side} align="center" sideOffset={8}>
                <div
                  style={{
                    padding: '8px 12px',
                    background: '#333',
                    color: 'white',
                    borderRadius: '6px',
                    fontSize: '12px',
                    whiteSpace: 'nowrap',
                  }}
                >
                  side: {side}
                </div>
                <Popover.Arrow fill="#333" width={12} height={6} />
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
        ))}
      </div>
    </Flex>
  ),
};

/**
 * ### 4. 커스텀 앵커 (Custom Anchor)
 * 트리거가 아닌 다른 요소를 기준으로 팝오버를 배치할 수 있습니다.
 */
export const CustomAnchor: Story = {
  render: () => {
    const [open, setOpen] = useState(false);

    return (
      <Flex $dir="col" $gap="xl" $align="center">
        <Popover.Root open={open} onOpenChange={setOpen}>
          {/* 트리거 버튼과 별개인 요소를 앵커로 지정합니다. */}
          <Popover.Anchor asChild>
            <div
              style={{
                width: '200px',
                height: '100px',
                backgroundColor: '#f8f9fa',
                border: '2px dashed #dee2e6',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text $color="disabled">기준 요소 (Anchor)</Text>
            </div>
          </Popover.Anchor>

          <Popover.Trigger asChild>
            <Button variant="default" onClick={() => setOpen(true)}>
              팝오버 열기
            </Button>
          </Popover.Trigger>

          <Popover.Portal>
            <Popover.Content side="top" sideOffset={8}>
              <Popover.Description>위의 점선 박스를 기준으로 나타납니다.</Popover.Description>
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
      </Flex>
    );
  },
};
