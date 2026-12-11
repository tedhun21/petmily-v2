import type { Meta, StoryObj } from '@storybook/react-vite';
import Badge, { type BadgeVariant, type BadgeSize } from './Badge';
import Flex from '../../Flex';

const meta: Meta<typeof Badge> = {
  title: 'Atom/Badge',
  component: Badge,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'secondary', 'outline', 'transparent', 'error'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    rounded: {
      control: 'radio',
      options: ['sm', 'md', 'lg', 'full'],
    },
    children: {
      control: 'text',
    },
  },
  args: {
    children: 'Label',
    variant: 'default',
    size: 'sm',
    rounded: 'lg',
  },

  decorators: [(Story) => <div style={{ padding: '1rem', height: '100%' }}>{Story()}</div>],
};

export default meta;
type Story = StoryObj<typeof Badge>;

export const Default: Story = {};

const variants: BadgeVariant[] = ['default', 'secondary', 'outline', 'transparent', 'error'];
const sizes: BadgeSize[] = ['sm', 'md', 'lg'];

/**
 * 모든 사이즈 한눈에 보기
 */
export const AllSizes: Story = {
  render: (args) => (
    <Flex $dir="col" $gap="lg">
      {sizes.map((size) => (
        <Flex key={size} $align="center" $gap="md">
          <span style={{ width: '50px', fontSize: '12px', color: '#888' }}>{size}</span>
          <Badge {...args} size={size}>
            Badge {size.toUpperCase()}
          </Badge>
        </Flex>
      ))}
    </Flex>
  ),
};

export const AllVariants: Story = {
  render: (args) => (
    <Flex $gap="sm" $wrap="wrap">
      {variants.map((variant) => (
        <Flex key={variant}>
          <Badge {...args} variant={variant}>
            {variant}
          </Badge>
        </Flex>
      ))}
    </Flex>
  ),
};

/**
 * 아이콘과 함께 (With Icon)
 */
const CheckIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const InfoIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="16" x2="12" y2="12" />
    <line x1="12" y1="8" x2="12.01" y2="8" />
  </svg>
);

export const WithIcon: Story = {
  render: (args) => (
    <Flex $align="center" $gap="md" $wrap="wrap">
      <Badge {...args} size="sm" variant="secondary">
        <CheckIcon data-icon="inline-start" />
        Verified
      </Badge>
      <Badge {...args} size="md" variant="outline">
        Info
        <InfoIcon data-icon="inline-end" />
      </Badge>
      <Badge {...args} size="lg" variant="error">
        <svg
          data-icon="inline-start"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
        Warning
      </Badge>
    </Flex>
  ),
};
