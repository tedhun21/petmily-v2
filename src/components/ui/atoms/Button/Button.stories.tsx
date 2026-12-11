import type { Meta, StoryObj } from '@storybook/react-vite';
import Button from './Button';
import Flex from '../../Flex';

const meta: Meta<typeof Button> = {
  title: 'Atom/Button',
  component: Button,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'outline', 'secondary', 'transparent', 'highlight', 'link'],
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl', '2xl', 'icon', 'icon-sm', 'icon-lg'],
    },
    rounded: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl', '2xl', 'circle'],
    },
    fullWidth: { control: 'boolean' },
    loading: { control: 'boolean' },
    disabled: { control: 'boolean' },
    children: { control: 'text' },
  },
  args: {
    children: 'Button',
    variant: 'default',
    size: 'md',
    rounded: 'md',
    fullWidth: false,
    loading: false,
    disabled: false,
  },
  decorators: [(Story) => <div style={{ padding: '1rem', height: '100%' }}>{Story()}</div>],
};

export default meta;
type Story = StoryObj<typeof Button>;

/**
 * 1. 기본 스토리 (Playground)
 */
export const Default: Story = {};

/**
 * 2. 스타일별 (Variants)
 */
const buttonVariants = ['default', 'outline', 'secondary', 'transparent', 'error', 'accent', 'link'] as const;
const buttonSizes = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const;

export const Variants: Story = {
  render: (args) => (
    <Flex $gap="md" $wrap="wrap">
      {buttonVariants.map((variant) => (
        <Flex key={variant} $dir="col" $align="center" $gap="xs">
          <Button {...args} variant={variant}>
            {variant}
          </Button>
          <span style={{ color: '#888', fontSize: '11px' }}>{variant}</span>
        </Flex>
      ))}
    </Flex>
  ),
};

/**
 * 3. 사이즈별 (Sizes)
 */
export const Sizes: Story = {
  render: (args) => (
    <Flex $dir="col" $align="start" $gap="md">
      {buttonSizes.map((size) => (
        <Flex key={size} $align="center" $gap="md">
          <span style={{ width: '40px', fontSize: '12px', color: '#888' }}>{size}</span>
          <Button {...args} size={size} variant="outline" />
        </Flex>
      ))}
    </Flex>
  ),
};

/**
 * 4. 곡률별 (Rounded)
 */
export const Rounded: Story = {
  render: (args) => (
    <Flex $dir="col" $gap="lg">
      {(['xs', 'sm', 'md', 'lg', 'xl', '2xl', 'full'] as const).map((rounded) => (
        <Flex key={rounded} $align="center" $gap="md">
          <span style={{ width: '60px', fontSize: '12px', color: '#888' }}>{rounded}</span>
          {rounded === 'full' ? (
            <Button {...args} size="icon" rounded="full">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Button>
          ) : (
            <Button {...args} rounded={rounded}>
              Rounded {rounded}
            </Button>
          )}
        </Flex>
      ))}
    </Flex>
  ),
};

/**
 * 5. 아이콘 버튼 (Icon)
 */
export const Icon: Story = {
  render: (args) => (
    <Flex $gap="md" $align="center">
      {(['icon-sm', 'icon', 'icon-lg'] as const).map((size) => (
        <Flex key={size} $dir="col" $align="center" $gap="xs">
          <Button {...args} size={size} variant="outline">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Button>
          <span style={{ fontSize: '11px', color: '#888' }}>{size}</span>
        </Flex>
      ))}
    </Flex>
  ),
};

/**
 * 6. 상태별 (States)
 */
export const States: Story = {
  render: (args) => (
    <Flex $gap="md">
      <Button {...args}>Normal</Button>
      <Button {...args} loading>
        Loading
      </Button>
      <Button {...args} disabled>
        Disabled
      </Button>
    </Flex>
  ),
};

/**
 * 7. 아이콘과 함께 (With Icon)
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

const ArrowRightIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

export const WithIcon: Story = {
  render: (args) => (
    <Flex $gap="md" $wrap="wrap">
      <Button {...args} variant="secondary">
        <CheckIcon data-icon="inline-start" />
        Verified
      </Button>
      <Button {...args} variant="outline">
        Next Step
        <ArrowRightIcon data-icon="inline-end" />
      </Button>
      <Button {...args} size="lg">
        <CheckIcon data-icon="inline-start" />
        Confirm Changes
      </Button>
      <Button {...args} size="sm" variant="error">
        Delete Item
        <svg
          data-icon="inline-end"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="3 6 5 6 21 6" />
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
        </svg>
      </Button>
    </Flex>
  ),
};

/**
 * 이미지 아이콘과 함께 (With Image)
 */
export const ImageButton: Story = {
  render: (args) => (
    <Flex $gap="md" $dir="col" $align="start">
      <Button {...args} variant="outline" style={{ borderColor: '#ddd' }}>
        <img src="/imgs/GoogleLogo.svg" data-icon="inline-start" alt="Google" />
        Google 계정으로 로그인
      </Button>
      <Button {...args} variant="secondary" style={{ backgroundColor: '#fee500', color: '#000', border: 'none' }}>
        <svg viewBox="0 0 24 24" fill="currentColor" data-icon="inline-start" style={{ width: '18px', height: '18px' }}>
          <path d="M12 3c-4.97 0-9 3.134-9 7 0 2.455 1.63 4.609 4.093 5.864L6 19l4.136-2.757c.607.1 1.233.157 1.864.157 4.97 0 9-3.134 9-7s-4.03-7-9-7z" />
        </svg>
        카카오 로그인
      </Button>
    </Flex>
  ),
};
