import styled from '@emotion/styled';
import { Outlet } from 'react-router-dom';

export function Layout() {
  return (
    <Container>
      <Wrapper>
        <Outlet />
      </Wrapper>
    </Container>
  );
}

export const Container = styled.div`
  display: flex;
  justify-content: center;
  height: 100vh;
  overflow: hidden;
  background-color: ${({ theme }) => theme.colors.background.canvas};
`;

export const Wrapper = styled.div`
  width: 100%;
  min-width: 360px;
  max-width: 600px;
  height: 100%;
  overflow-y: auto;
  background-color: ${({ theme }) => theme.colors.background.surface};
  padding-bottom: var(--bottom-cta-height, 0px);
`;
