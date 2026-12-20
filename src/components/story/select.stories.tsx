import { useState, type ComponentProps } from 'react';
import type { StoryObj } from '@storybook/react-vite';
import { Select } from '../ui';
import { css } from '@emotion/react';
import styled from '@emotion/styled';
import Box from '../ui/Box';
import Flex from '../ui/Flex';
import Text from '../ui/atoms/Text/Text';
import Button from '../ui/atoms/Button/Button';
import { ChevronDown, ChevronUp, Check } from 'lucide-react';

const meta = {
  title: 'Overlay/Select',
  component: Select.Root,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<ComponentProps<typeof Select.Root>>;

// --- 공통 스타일 정의 ---
const SelectTriggerStyle = styled(Select.Trigger)`
  display: inline-flex;
  justify-content: space-between;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
  min-width: 180px;
  padding: ${({ theme }) => `${theme.spacing.md} ${theme.spacing.lg}`};
  border-radius: ${({ theme }) => theme.radius.md};
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  background-color: ${({ theme }) => theme.colors.background.layer1};
  color: ${({ theme }) => theme.colors.text.accent};
  font-size: 14px;
  cursor: pointer;
  outline: none;

  &:hover {
    background-color: ${({ theme }) => theme.colors.background.layer1};
  }

  &:focus-visible {
    border-color: ${({ theme }) => theme.colors.border.default};
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const SelectContentStyle = styled(Select.Content)`
  overflow: hidden;
  min-width: 180px;
  background-color: ${({ theme }) => theme.colors.background.layer1};
  border-radius: ${({ theme }) => theme.radius.md};
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  box-shadow: 0px 4px 12px rgba(0, 0, 0, 0.1);
  padding: 4px;
  z-index: 50;
`;

const SelectItemStyle = styled(Select.Item)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  border-radius: ${({ theme }) => theme.radius.sm};
  font-size: 14px;
  color: ${({ theme }) => theme.colors.text.accent};
  cursor: pointer;
  outline: none;
  user-select: none;

  &[data-highlighted] {
    background-color: ${({ theme }) => theme.colors.background.button.accent};
    color: white;
  }

  &[data-disabled] {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

const SelectLabelStyle = styled(Select.Label)`
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.md}`};
  font-size: 12px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const SelectSeparatorStyle = styled(Select.Separator)`
  height: 1px;
  background-color: ${({ theme }) => theme.colors.border.divider.default};
  margin: 4px 0;
`;

const ScrollButtonStyle = css`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 24px;
  cursor: default;
  color: #888;
`;

// --- 스토리 구현 ---

/**
 * 1. Default (기본 Uncontrolled)
 */
export const Default: Story = {
  decorators: [
    (Story) => (
      <Box $w="100%" $h="240px">
        <Flex $justify="center" $align="center" style={{ height: '100%' }}>
          {Story()}
        </Flex>
      </Box>
    ),
  ],
  render: () => (
    <Select.Root>
      <SelectTriggerStyle>
        <Select.Value placeholder="옵션을 선택해주세요" />
        <Select.Icon>
          <ChevronDown size={16} />
        </Select.Icon>
      </SelectTriggerStyle>

      <Select.Portal>
        <SelectContentStyle>
          <Select.ScrollUpButton css={ScrollButtonStyle}>
            <ChevronUp size={16} />
          </Select.ScrollUpButton>
          <Select.Viewport>
            <SelectItemStyle value="apple">
              <Select.ItemText>사과</Select.ItemText>
              <Select.ItemIndicator>
                <Check size={14} />
              </Select.ItemIndicator>
            </SelectItemStyle>
            <SelectItemStyle value="banana">
              <Select.ItemText>바나나</Select.ItemText>
              <Select.ItemIndicator>
                <Check size={14} />
              </Select.ItemIndicator>
            </SelectItemStyle>
            <SelectItemStyle value="orange">
              <Select.ItemText>오렌지</Select.ItemText>
              <Select.ItemIndicator>
                <Check size={14} />
              </Select.ItemIndicator>
            </SelectItemStyle>
          </Select.Viewport>
          <Select.ScrollDownButton css={ScrollButtonStyle}>
            <ChevronDown size={16} />
          </Select.ScrollDownButton>
        </SelectContentStyle>
      </Select.Portal>
    </Select.Root>
  ),
};

/**
 * 2. Uncontrolled With DefaultValue (기본값 설정)
 */
export const UncontrolledWithDefaultValue: Story = {
  decorators: [
    (Story) => (
      <Box $w="100%" $h="240px">
        <Flex $justify="center" $align="center" style={{ height: '100%' }}>
          {Story()}
        </Flex>
      </Box>
    ),
  ],
  render: () => (
    <Select.Root defaultValue="banana">
      <SelectTriggerStyle>
        <Select.Value />
        <Select.Icon>
          <ChevronDown size={16} />
        </Select.Icon>
      </SelectTriggerStyle>

      <Select.Portal>
        <SelectContentStyle>
          <Select.Viewport>
            <SelectItemStyle value="apple">
              <Select.ItemText>사과</Select.ItemText>
              <Select.ItemIndicator>
                <Check size={14} />
              </Select.ItemIndicator>
            </SelectItemStyle>
            <SelectItemStyle value="banana">
              <Select.ItemText>바나나 (기본값)</Select.ItemText>
              <Select.ItemIndicator>
                <Check size={14} />
              </Select.ItemIndicator>
            </SelectItemStyle>
            <SelectItemStyle value="orange">
              <Select.ItemText>오렌지</Select.ItemText>
              <Select.ItemIndicator>
                <Check size={14} />
              </Select.ItemIndicator>
            </SelectItemStyle>
          </Select.Viewport>
        </SelectContentStyle>
      </Select.Portal>
    </Select.Root>
  ),
};

/**
 * 3. Controlled (외부 상태 동기화)
 */
export const Controlled: Story = {
  render: () => {
    const [value, setValue] = useState('Pending');

    return (
      <Flex $dir="col" $align="center" $gap="md" style={{ padding: '20px' }}>
        <Text $size="sm">
          현재 선택 상태: <strong>{value}</strong>
        </Text>
        <Flex $gap="sm">
          <Button size="sm" variant="outline" onClick={() => setValue('Pending')}>
            Pending으로 변경
          </Button>
          <Button size="sm" variant="outline" onClick={() => setValue('Completed')}>
            Completed로 변경
          </Button>
        </Flex>

        <Select.Root value={value} onValueChange={setValue}>
          <SelectTriggerStyle>
            <Select.Value />
            <Select.Icon>
              <ChevronDown size={16} />
            </Select.Icon>
          </SelectTriggerStyle>

          <Select.Portal>
            <SelectContentStyle>
              <Select.Viewport>
                <SelectItemStyle value="Pending">
                  <Select.ItemText>Pending</Select.ItemText>
                  <Select.ItemIndicator>
                    <Check size={14} />
                  </Select.ItemIndicator>
                </SelectItemStyle>
                <SelectItemStyle value="Accepted">
                  <Select.ItemText>Accepted</Select.ItemText>
                  <Select.ItemIndicator>
                    <Check size={14} />
                  </Select.ItemIndicator>
                </SelectItemStyle>
                <SelectItemStyle value="Completed">
                  <Select.ItemText>Completed</Select.ItemText>
                  <Select.ItemIndicator>
                    <Check size={14} />
                  </Select.ItemIndicator>
                </SelectItemStyle>
              </Select.Viewport>
            </SelectContentStyle>
          </Select.Portal>
        </Select.Root>
      </Flex>
    );
  },
};

/**
 * 4. With Groups & Labels (그룹화 및 구분선)
 */
export const WithGroupsAndLabels: Story = {
  decorators: [
    (Story) => (
      <Box $w="100%" $h="320px">
        <Flex $justify="center" $align="center" style={{ height: '100%' }}>
          {Story()}
        </Flex>
      </Box>
    ),
  ],
  render: () => (
    <Select.Root>
      <SelectTriggerStyle>
        <Select.Value placeholder="음식을 선택하세요" />
        <Select.Icon>
          <ChevronDown size={16} />
        </Select.Icon>
      </SelectTriggerStyle>

      <Select.Portal>
        <SelectContentStyle>
          <Select.Viewport>
            <Select.Group>
              <SelectLabelStyle>과일</SelectLabelStyle>
              <SelectItemStyle value="apple">
                <Select.ItemText>사과</Select.ItemText>
                <Select.ItemIndicator>
                  <Check size={14} />
                </Select.ItemIndicator>
              </SelectItemStyle>
              <SelectItemStyle value="banana">
                <Select.ItemText>바나나</Select.ItemText>
                <Select.ItemIndicator>
                  <Check size={14} />
                </Select.ItemIndicator>
              </SelectItemStyle>
            </Select.Group>

            <SelectSeparatorStyle />

            <Select.Group>
              <SelectLabelStyle>채소</SelectLabelStyle>
              <SelectItemStyle value="carrot">
                <Select.ItemText>당근</Select.ItemText>
                <Select.ItemIndicator>
                  <Check size={14} />
                </Select.ItemIndicator>
              </SelectItemStyle>
              <SelectItemStyle value="broccoli">
                <Select.ItemText>브로콜리</Select.ItemText>
                <Select.ItemIndicator>
                  <Check size={14} />
                </Select.ItemIndicator>
              </SelectItemStyle>
            </Select.Group>
          </Select.Viewport>
        </SelectContentStyle>
      </Select.Portal>
    </Select.Root>
  ),
};

/**
 * 5. Disabled State (비활성화 상태)
 */
export const DisabledState: Story = {
  render: () => (
    <Flex $dir="col" $align="center" $gap="lg" style={{ padding: '20px' }}>
      <Flex $dir="col" $align="center" $gap="xs">
        <Text $size="xs" $color="secondary">
          전체 Select 비활성화
        </Text>
        <Select.Root disabled>
          <SelectTriggerStyle>
            <Select.Value placeholder="선택할 수 없습니다" />
            <Select.Icon>
              <ChevronDown size={16} />
            </Select.Icon>
          </SelectTriggerStyle>
        </Select.Root>
      </Flex>

      <Flex $dir="col" $align="center" $gap="xs">
        <Text $size="xs" $color="secondary">
          일부 아이템 비활성화 (오렌지 비활성화)
        </Text>
        <Select.Root>
          <SelectTriggerStyle>
            <Select.Value placeholder="옵션 선택" />
            <Select.Icon>
              <ChevronDown size={16} />
            </Select.Icon>
          </SelectTriggerStyle>
          <Select.Portal>
            <SelectContentStyle>
              <Select.Viewport>
                <SelectItemStyle value="apple">
                  <Select.ItemText>사과</Select.ItemText>
                </SelectItemStyle>
                <SelectItemStyle value="banana">
                  <Select.ItemText>바나나</Select.ItemText>
                </SelectItemStyle>
                <SelectItemStyle value="orange" disabled>
                  <Select.ItemText>오렌지 (품절)</Select.ItemText>
                </SelectItemStyle>
              </Select.Viewport>
            </SelectContentStyle>
          </Select.Portal>
        </Select.Root>
      </Flex>
    </Flex>
  ),
};

/**
 * 6. Form Integration (폼 제출 연동)
 */
export const FormIntegration: Story = {
  render: () => {
    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const formData = new FormData(e.currentTarget);
      alert(`제출된 값: ${formData.get('favoriteFruit')}`);
    };

    return (
      <form
        onSubmit={handleSubmit}
        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}
      >
        <Select.Root name="favoriteFruit" required>
          <SelectTriggerStyle>
            <Select.Value placeholder="좋아하는 과일 (필수)" />
            <Select.Icon>
              <ChevronDown size={16} />
            </Select.Icon>
          </SelectTriggerStyle>

          <Select.Portal>
            <SelectContentStyle>
              <Select.Viewport>
                <SelectItemStyle value="apple">
                  <Select.ItemText>사과</Select.ItemText>
                </SelectItemStyle>
                <SelectItemStyle value="banana">
                  <Select.ItemText>바나나</Select.ItemText>
                </SelectItemStyle>
                <SelectItemStyle value="mango">
                  <Select.ItemText>망고</Select.ItemText>
                </SelectItemStyle>
              </Select.Viewport>
            </SelectContentStyle>
          </Select.Portal>
        </Select.Root>

        <Button type="submit" size="sm">
          폼 제출
        </Button>
      </form>
    );
  },
};

/**
 * 7. Position: Aligned vs Popper
 */
export const PositionComparison: Story = {
  decorators: [
    (Story) => (
      <Box $w="100%" $h="400px">
        <Flex $justify="center" $align="center" style={{ height: '100%', gap: '48px' }}>
          {Story()}
        </Flex>
      </Box>
    ),
  ],
  render: () => (
    <>
      <Flex $dir="col" $align="center" $gap="sm">
        <Text $size="sm" $color="secondary">
          Item-Aligned (기본값)
        </Text>
        <Select.Root defaultValue="apple">
          <SelectTriggerStyle>
            <Select.Value />
            <Select.Icon>
              <ChevronDown size={16} />
            </Select.Icon>
          </SelectTriggerStyle>
          <Select.Portal>
            <SelectContentStyle position="item-aligned">
              <Select.Viewport>
                <SelectItemStyle value="apple">
                  <Select.ItemText>사과</Select.ItemText>
                </SelectItemStyle>
                <SelectItemStyle value="banana">
                  <Select.ItemText>바나나</Select.ItemText>
                </SelectItemStyle>
                <SelectItemStyle value="orange">
                  <Select.ItemText>오렌지</Select.ItemText>
                </SelectItemStyle>
              </Select.Viewport>
            </SelectContentStyle>
          </Select.Portal>
        </Select.Root>
      </Flex>

      <Flex $dir="col" $align="center" $gap="sm">
        <Text $size="sm" $color="secondary">
          Popper (위치 고정/이동)
        </Text>
        <Select.Root defaultValue="apple">
          <SelectTriggerStyle>
            <Select.Value />
            <Select.Icon>
              <ChevronDown size={16} />
            </Select.Icon>
          </SelectTriggerStyle>
          <Select.Portal>
            <SelectContentStyle position="popper" side="bottom" sideOffset={4}>
              <Select.Viewport>
                <SelectItemStyle value="apple">
                  <Select.ItemText>사과</Select.ItemText>
                </SelectItemStyle>
                <SelectItemStyle value="banana">
                  <Select.ItemText>바나나</Select.ItemText>
                </SelectItemStyle>
                <SelectItemStyle value="orange">
                  <Select.ItemText>오렌지</Select.ItemText>
                </SelectItemStyle>
              </Select.Viewport>
            </SelectContentStyle>
          </Select.Portal>
        </Select.Root>
      </Flex>
    </>
  ),
};
