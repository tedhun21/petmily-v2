import { css, type Theme } from '@emotion/react';
import emotionReset from 'emotion-reset';

import NotoSansKRVariable from '/fonts/NotoSansKR-VariableFont_wght.ttf';

export const globalStyles = (theme: Theme) => css`
  ${emotionReset};

  @font-face {
    font-family: 'Noto Sans KR';
    src: url(${NotoSansKRVariable}) format('truetype');
  }

  * {
    box-sizing: border-box;
  }

  body {
    font-family: 'Noto Sans KR', Roboto, sans-serif;
    font-weight: ${theme.typography.fontWeight.regular};
    background-color: ${theme.colors.background.layer1};
    color: ${theme.colors.text.primary};
  }

  a {
    text-decoration: none;
    color: inherit;
  }

  button {
    border: none;
    color: inherit;
    cursor: pointer;
    padding: 0;
    background-color: transparent;
  }

  li {
    list-style-type: none;
  }

  input {
    outline: none;
    border: none;
    color: inherit;
    background-color: transparent;
  }
`;
