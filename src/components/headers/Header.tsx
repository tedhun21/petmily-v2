import type { ReactNode, HTMLAttributes } from 'react';
import styled from '@emotion/styled';

interface SectionProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

const Left = ({ children, ...props }: SectionProps) => <LeftSection {...props}>{children}</LeftSection>;

const Center = ({ children, ...props }: SectionProps) => <CenterSection {...props}>{children}</CenterSection>;

const Right = ({ children, ...props }: SectionProps) => <RightSection {...props}>{children}</RightSection>;

interface HeaderProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
}

export default function Header({ children, ...props }: HeaderProps) {
  return <HeaderWrapper {...props}>{children}</HeaderWrapper>;
}

Header.Left = Left;
Header.Center = Center;
Header.Right = Right;

const HeaderWrapper = styled.header`
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: ${({ theme }) => theme?.spacing?.md};

  width: 100%;
  min-height: 3.5rem;
  padding: 0 ${({ theme }) => theme.spacing.md};
  background-color: ${({ theme }) => theme?.colors?.background?.layer0};
`;

const Section = styled.div`
  display: flex;
  align-items: center;
  height: 100%;
`;

const LeftSection = styled(Section)`
  grid-column: 1;
  justify-content: flex-start;
`;

const CenterSection = styled(Section)`
  grid-column: 2;
  justify-content: center;
  text-align: center;
  min-width: 0;

  & > * {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

const RightSection = styled(Section)`
  grid-column: 3;
  justify-content: flex-end;
`;
