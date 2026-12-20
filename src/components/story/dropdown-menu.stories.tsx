import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties } from 'react';
import { css, keyframes } from '@emotion/react';
import Button from '../ui/atoms/Button/Button';
import Flex from '../ui/Flex';
import Text from '../ui/atoms/Text/Text';
import type { Theme } from '@/styles/theme';
import Box from '../ui/Box';
import styled from '@emotion/styled';
import { DropdownMenu } from '../ui';

const itemStyle: CSSProperties = {
  width: '100%',
  border: 0,
  background: 'transparent',
  borderRadius: '8px',
  padding: '10px 12px',
  textAlign: 'left',
  cursor: 'pointer',
};

const meta: Meta<typeof DropdownMenu.Root> = {
  title: 'Overlay/DropdownMenu',
  component: DropdownMenu.Root,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof DropdownMenu.Root>;

export const Default: Story = {
  decorators: [
    (Story) => (
      <Box $w="100%" $h="100%">
        <Flex $justify="center" $align="center" style={{ height: '100%' }}>
          {Story()}
        </Flex>
      </Box>
    ),
  ],

  render: () => (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger>메뉴 열기</DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content arrowPadding={8} css={(theme) => dropdownContentStyle(theme)}>
          <button style={itemStyle}>프로필 설정</button>

          <button style={itemStyle}>계정 설정</button>

          <div style={{ height: 1, margin: '6px 0', background: '#eee' }} />

          <button style={{ ...itemStyle, color: '#d9480f' }}>로그아웃</button>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  ),
};

/**
 * `side` / `align` 조합으로 위치를 바꿔볼 수 있습니다.
 */
export const Placement: Story = {
  decorators: [
    (Story) => (
      <div
        style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 24, width: 'min(720px, 100%)' }}
      >
        {Story()}
      </div>
    ),
  ],
  render: () => (
    <>
      {(
        [
          ['bottom-start', 'bottom', 'start'],
          ['bottom-end', 'bottom', 'end'],
          ['top-start', 'top', 'start'],
          ['top-end', 'top', 'end'],
        ] as const
      ).map(([label, side, align]) => (
        <div
          key={label}
          css={(theme) => ({
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: theme.spacing['3xl'],
            padding: theme.spacing['4xl'],
            borderRadius: theme.radius.lg,
            background: theme.colors.background.layer1,
          })}
        >
          <Text $size="sm" $color="secondary">
            {label}
          </Text>
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <Button size="sm" variant="outline">
                열기
              </Button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                side={side}
                align={align}
                sideOffset={0}
                alignOffset={0}
                css={(theme) => dropdownContentStyle(theme)}
              >
                <button style={itemStyle}>항목 1</button>

                <button style={itemStyle}>항목 2</button>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </div>
      ))}
    </>
  ),
};

/**
 * `sideOffset` / `alignOffset`으로 메뉴 간격을 조절할 수 있습니다.
 */
export const Offsets: Story = {
  decorators: [
    (Story) => (
      <Box $w="100%" $h="100%">
        <Flex $justify="center" $align="center" style={{ height: '100%' }}>
          {Story()}
        </Flex>
      </Box>
    ),
  ],
  render: () => (
    <Flex $gap="xl" $wrap="wrap">
      {[
        ['0px', 0],
        ['8px', 8],
        ['20px', 20],
      ].map(([label, sideOffset]) => (
        <DropdownMenu.Root key={label}>
          <DropdownMenu.Trigger asChild>
            <Button variant="outline">{label}</Button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              sideOffset={sideOffset as number}
              alignOffset={0}
              css={(theme) => dropdownContentStyle(theme)}
            >
              <button style={itemStyle}>항목 1</button>

              <button style={itemStyle}>항목 2</button>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      ))}
    </Flex>
  ),
};

export const Item: Story = {
  render: () => (
    <Flex $justify="center" $align="center" css={{ height: '100%' }}>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <Button>열기</Button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content css={(theme) => dropdownContentStyle(theme)}>
            <DropdownMenu.Group>
              <DropdownMenuItemStyle>
                <span>New Tap</span>
                <span>⌘+T</span>
              </DropdownMenuItemStyle>
              <DropdownMenuItemStyle css={{ padding: '4px' }}>New Window</DropdownMenuItemStyle>
            </DropdownMenu.Group>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    </Flex>
  ),
};

export const Arrow: Story = {
  render: () => (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <Button variant="default">화살표</Button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content side="bottom" align="start" css={(theme) => dropdownContentStyle(theme)}>
          <DropdownMenu.Arrow
            css={(theme) => css`
              fill: ${theme.colors.background.accent};
              filter: drop-shadow(0px 4px 10px rgba(0, 0, 0, 0.15));
            `}
          />
          <button style={itemStyle}>hi</button>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  ),
};

export const Sub: Story = {
  render: () => (
    <Flex $justify="center" $align="center" css={{ height: '100%' }}>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <Button>열기</Button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content css={(theme) => dropdownContentStyle(theme)}>
            <DropdownMenuItemStyle>hi</DropdownMenuItemStyle>

            <DropdownMenu.Sub>
              <DropdownMenuSubTriggerStyle>hello</DropdownMenuSubTriggerStyle>
              <DropdownMenu.Portal>
                <DropdownMenuSubContentStyle>
                  <DropdownMenuItemStyle>안녕하세요</DropdownMenuItemStyle>
                  <DropdownMenuItemStyle>반갑습니다</DropdownMenuItemStyle>
                </DropdownMenuSubContentStyle>
              </DropdownMenu.Portal>
            </DropdownMenu.Sub>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    </Flex>
  ),
};

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const fadeOut = keyframes`
  from { opacity: 1; }
  to { opacity: 0; }
`;

const dropdownContentStyle = (theme: Theme) => css`
  min-width: 180px;
  padding: 8px;
  border-radius: ${theme.radius.lg};
  background-color: ${theme.colors.background.surface};
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.12);
  transform-origin: var(--popper-transform-origin);

  animation: ${fadeIn} 160ms ease-out;

  &:focus {
    outline: none;
  }

  &[data-state='closed'] {
    animation: ${fadeOut} 120ms ease-in;
  }
`;

const DropdownMenuItemStyle = styled(DropdownMenu.Item)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  border: 0;
  border-radius: 8px;
  padding: 10px 12px;
  color: ${({ theme }) => theme.colors.text.primary};
  text-align: left;
  cursor: pointer;
  &:focus {
    outline: none;
  }

  &[data-highlighted] {
    background-color: ${({ theme }) => theme.colors.background.accent};
    color: ${({ theme }) => theme.colors.text.inverse};
  }

  &[data-disabled] {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const DropdownMenuSubTriggerStyle = styled(DropdownMenu.SubTrigger)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  border: 0;
  border-radius: 8px;
  padding: 10px 12px;
  color: ${({ theme }) => theme.colors.text.primary};
  text-align: left;
  cursor: pointer;
  &:focus {
    outline: none;
  }

  &[data-highlighted] {
    background-color: ${({ theme }) => theme.colors.background.accent};
    color: ${({ theme }) => theme.colors.text.inverse};
  }

  &[data-state='open'] {
    background-color: color-mix(in oklab, ${({ theme }) => theme.colors.background.accent}, black 5%);
    color
  }
`;

const DropdownMenuSubContentStyle = styled(DropdownMenu.SubContent)`
  min-width: 180px;
  margin-left: 6px;
  padding: 8px;
  border-radius: 12px;
  background-color: #fff;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.12);

  &:focus {
    outline: none;
  }
`;
