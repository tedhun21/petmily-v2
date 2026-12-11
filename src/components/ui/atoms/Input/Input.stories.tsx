import type { Meta, StoryObj } from '@storybook/react-vite';
import { Input } from './Input';
import Flex from '../../Flex';

const meta: Meta<typeof Input> = {
  title: 'Atom/Input',
  component: Input,
  tags: ['autodocs'],
  argTypes: {
    $variant: {
      control: 'radio',
      options: ['default', 'search'],
      description: '인풋의 스타일 변형',
    },
    $size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: '인풋의 크기',
    },
    $error: {
      control: 'boolean',
      description: '에러 상태 여부',
    },
    $fullWidth: {
      control: 'boolean',
      description: '너비 100% 여부',
    },
    $rounded: {
      control: 'select',
      options: ['sm', 'md', 'lg', 'circle'],
      description: '테두리 둥글기',
    },
    disabled: {
      control: 'boolean',
      description: '비활성화 여부',
    },
  },
  args: {
    placeholder: '텍스트를 입력해주세요',
    $variant: 'default',
    $size: 'md',
    $error: false,
    $fullWidth: false,
    $rounded: 'md',
    disabled: false,
  },
  decorators: [(Story) => <div style={{ padding: '1rem', height: '100%' }}>{Story()}</div>],
};

export default meta;
type Story = StoryObj<typeof Input>;

export const Default: Story = {};

export const Variants: Story = {
  render: (args) => (
    <Flex $dir="col" $gap="md" $align="start">
      <Input {...args} $variant="default" placeholder="Default variant" />
      <Input {...args} $variant="search" placeholder="Search variant" />
    </Flex>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <Flex $dir="col" $gap="md" $align="start">
      <Input {...args} $size="sm" placeholder="Small size" />
      <Input {...args} $size="md" placeholder="Medium size" />
      <Input {...args} $size="lg" placeholder="Large size" />
    </Flex>
  ),
};

export const States: Story = {
  render: (args) => (
    <Flex $dir="col" $gap="md" $align="start">
      <Input {...args} placeholder="Normal state" />
      <Input {...args} $error placeholder="Error state" />
      <Input {...args} disabled placeholder="Disabled state" />
      <Input {...args} defaultValue="Value typed in" />
    </Flex>
  ),
};

export const Rounded: Story = {
  render: (args) => (
    <Flex $dir="col" $gap="md" $align="start">
      <Input {...args} $rounded="sm" placeholder="Rounded SM" />
      <Input {...args} $rounded="md" placeholder="Rounded MD" />
      <Input {...args} $rounded="lg" placeholder="Rounded LG" />
      <Input {...args} $rounded="circle" placeholder="Rounded Circle" />
    </Flex>
  ),
};

export const FullWidth: Story = {
  args: {
    $fullWidth: true,
    placeholder: 'Full width input',
  },
};
