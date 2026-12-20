import { NavLink } from 'react-router-dom';
import Button from '@/components/ui/atoms/Button/Button';
import Box from '@/components/ui/Box';
import Flex from '@/components/ui/Flex';
import styled from '@emotion/styled';

interface INavItem {
  id: number;
  label: string;
  link: string;
}

const navItem: INavItem[] = [
  { id: 1, label: '홈', link: '/' },
  { id: 2, label: '검색', link: '/search' },
  { id: 3, label: '예약', link: '/reservations' },
  { id: 4, label: '리뷰', link: '/reviews' },
];

export default function NavigationBar() {
  return (
    <Box as="nav" $w="100%" $px="lg" $py="md" $shadow="bottom">
      <Flex as="ul" $justify="between" $gap="xl">
        {navItem.map((item: INavItem) => (
          <Flex key={item.id} as="li" $justify="center" $align="center" css={{ flex: 1 }}>
            <Button variant="link" asChild>
              <StyledLink to={item.link} end={item.link === '/'}>
                {item.label}
              </StyledLink>
            </Button>
          </Flex>
        ))}
      </Flex>
    </Box>
  );
}

const StyledLink = styled(NavLink)`
  color: ${({ theme }) => theme.colors.text.primary};

  &.active {
    color: ${({ theme }) => theme.colors.text.accent};
    font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  }
`;
