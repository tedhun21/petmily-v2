import type { Meta, StoryObj } from '@storybook/react-vite';
import Text from './Text';
import type { lightTheme } from '@/styles/theme';
import Flex from '../../Flex';

const meta: Meta<typeof Text> = {
  title: 'Atom/Text',
  component: Text,
  tags: ['autodocs'],
  argTypes: {
    $size: {
      control: 'select',
      options: ['xs', 'sm', 'base', 'lg', 'xl', '2xl'],
    },
    $weight: {
      control: 'select',
      options: ['regular', 'medium', 'bold'],
    },
    $color: {
      control: 'text',
      description: 'Theme color path (e.g., text.primary) or CSS color',
    },
    children: {
      control: 'text',
    },
  },
  args: {
    children: 'The quick brown fox jumps over the lazy dog',
    $size: 'base',
    $weight: 'medium',
    $color: 'primary',
  },
  decorators: [(Story) => <div style={{ padding: '1rem', height: '100%' }}>{Story()}</div>],
};

export default meta;
type Story = StoryObj<typeof Text>;

export const Default: Story = {};

export const Bold: Story = {
  args: {
    $weight: 'bold',
  },
};

export const Colored: Story = {
  args: {
    $color: 'text.accent.default',
  },
};

const sizes: (keyof typeof lightTheme.typography.scale)[] = ['xs', 'sm', 'base', 'lg', 'xl', '2xl'];

export const AllSizes: Story = {
  render: (args) => (
    <Flex $dir="col" $gap="md">
      {sizes.map((size) => (
        <Flex key={size} $align="center" $gap="md">
          <span style={{ width: '50px', fontSize: '12px', color: '#888' }}>{size}</span>
          <Text {...args} $size={size} />
        </Flex>
      ))}
    </Flex>
  ),
};

const weights: (keyof typeof lightTheme.typography.fontWeight)[] = ['regular', 'medium', 'bold'];

export const AllWeights: Story = {
  render: (args) => (
    <Flex $dir="col" $gap="md">
      {weights.map((weight) => (
        <Flex key={weight} $align="center" $gap="md">
          <span style={{ width: '80px', fontSize: '12px', color: '#888' }}>{weight}</span>
          <Text {...args} $weight={weight} />
        </Flex>
      ))}
    </Flex>
  ),
};
