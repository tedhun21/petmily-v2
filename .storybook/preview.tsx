import type { Preview } from '@storybook/react';
import { ThemeProvider, Global } from '@emotion/react';
import { lightTheme, darkTheme } from '../src/styles/theme';
import { globalStyles } from '../src/styles/globalStyles';
import { Container, Wrapper } from '../src/components/Layout';

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    backgrounds: { disable: true },
  },
  globalTypes: {
    theme: {
      name: 'Theme',
      description: 'Global theme for components',
      defaultValue: 'light',
      toolbar: {
        icon: 'circlehollow',
        items: [
          { value: 'light', icon: 'circlehollow', title: 'Light' },
          { value: 'dark', icon: 'circle', title: 'Dark' },
        ],
      },
    },
  },
  decorators: [
    (Story, context) => {
      const themeName = context.globals.theme || 'light';
      const selectedTheme = themeName === 'dark' ? darkTheme : lightTheme;

      return (
        <ThemeProvider theme={selectedTheme}>
          <Global styles={globalStyles(selectedTheme)} />
          <Container>
            <Wrapper>
              <Story />
            </Wrapper>
          </Container>
        </ThemeProvider>
      );
    },
  ],
};

export default preview;
