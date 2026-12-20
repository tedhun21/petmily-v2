import type { Meta, StoryObj } from '@storybook/react-vite';
import BottomCTA from './BottomCTA';
import Button from '../../atoms/Button/Button';
import Box from '../../Box';
import Text from '../../atoms/Text/Text';

const meta: Meta<typeof BottomCTA> = {
  title: 'Layout/BottomCTA',
  component: BottomCTA,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
  },
};

export default meta;
type Story = StoryObj<typeof BottomCTA>;

export const Default: Story = {
  render: () => (
    /* 부모를 Flex로 설정하고 전체 높이를 부여 */
    <div style={{ display: 'flex', flexDirection: 'column', height: '400px', border: '1px solid #ddd' }}>
      {/* 컨텐츠 영역: flex: 1과 overflow: auto를 주어 여기서만 스크롤이 발생하게 함 */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
        <Text $size="xl" $weight="bold">
          스크롤되는 컨텐츠 영역
        </Text>
        {Array.from({ length: 20 }).map((_, i) => (
          <Box key={i} $p="sm" $my="sm" css={{ backgroundColor: '#f0f0f0' }}>
            컨텐츠 아이템 {i + 1}
          </Box>
        ))}
        <Text $color="secondary">맨 아래까지 내려보세요.</Text>
      </div>

      {/* BottomCTA: 하단에 고정된 것처럼 보이지만, 실제로는 Flex의 마지막 자식임 */}
      <BottomCTA>
        <Button size="lg" fullWidth>
          고정된 하단 버튼
        </Button>
      </BottomCTA>
    </div>
  ),
};

export const CustomPadding: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '200px', border: '1px solid #ddd' }}>
      <div style={{ flex: 1, padding: '20px' }}>
        <Text>패딩이 넓은 버전입니다.</Text>
      </div>
      <BottomCTA padding="32px">
        <Button variant="accent" fullWidth>
          넓은 패딩 버튼
        </Button>
      </BottomCTA>
    </div>
  ),
};
