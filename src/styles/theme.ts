import { colors } from './colors';

export type Theme = {
  mode: 'light' | 'dark';

  typeScale: {
    xs: string;
    sm: string;
    base: string;
    lg: string;
    xl: string;
    ['2xl']: string;
  };

  fontWeight: {
    regular: number;
    medium: number;
    bold: number;
  };

  radius: {
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
    ['2xl']: string;
    full: string;
  };

  space: {
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
    ['2xl']: string;
    ['3xl']: string;
    ['4xl']: string;
    ['5xl']: string;
    ['6xl']: string;
  };

  zIndex: {
    header: number;
    bottomCTA: number;
    popover: number;
    dropdownMenu: number;
    toast: number;
    dialog: number;
  };

  colors: {
    text: {
      default: string;
      subtle: string;
      accent: string;
      inverse: string;
      success: string;
      error: string;
      warning: string;
      disabled: string;
      white: string;
      black: string;
    };
    line: {
      input: {
        default: string;
        error: string;
      };
      box: string;
      divider: {
        default: string;
        accent: string;
      };
    };
    background: {
      white: string;
      black: string;

      layer0: string;
      layer1: string;
      layer2: string;

      accent: string;
      error: string;

      button: {
        default: string;
        accent: string;
        outline: string;
        secondary: string;
        transparent: string;
        error: string;
        link: string;
      };

      badge: {
        default: string;
        secondary: string;
        outline: string;
        transparent: string;
        error: string;
        accent: string;
      };

      box: {
        default: string;
        accent: string;
      };
      input: {
        default: string;
        disabled: string;
      };
    };
  };

  shadow: {
    onlyBottom: string;
    dp01: string;
    dp02: string;
    dp03: string;
    dp04: string;
    inset: string;
  };
};

// Base Theme
const baseTheme = {
  typeScale: {
    xs: 'font-size: 0.75rem; line-height: 1rem;',
    sm: 'font-size: 0.8rem; line-height: 1rem;',
    base: 'font-size: 0.875rem; line-height: 1.25rem;',
    lg: 'font-size: 1rem; line-height: 1.5rem;',
    xl: 'font-size: 1.125rem; line-height: 1.75rem;',
    ['2xl']: 'font-size: 1.25rem; line-height: 2rem;',
  },

  fontWeight: {
    regular: 400,
    medium: 500,
    bold: 700,
  },

  radius: {
    xs: '0.25rem', // 4px
    sm: '0.375rem', // 6px
    md: '0.625rem', // 10px
    lg: '1rem', // 16px
    xl: '1.5rem', // 24px
    ['2xl']: '2rem', // 32px
    full: '9999px',
  },

  space: {
    xs: '0.25rem', // 4px
    sm: '0.5rem', // 8px
    md: '0.75rem', // 12px
    lg: '1rem', // 16px
    xl: '1.5rem', // 24px
    ['2xl']: '2rem', // 32px
    ['3xl']: '3rem', // 48px
    ['4xl']: '4rem', // 64px
    ['5xl']: '6rem', // 96px
    ['6xl']: '8rem', // 128px
  },

  zIndex: {
    header: 10,
    bottomCTA: 20,
    popover: 30,
    dropdownMenu: 40,
    toast: 50,
    dialog: 60,
  },
};

// Light Theme
export const lightTheme: Theme = {
  mode: 'light',
  ...baseTheme,
  colors: {
    text: {
      default: colors.black,
      subtle: colors.grey600,
      accent: colors.blue400,
      inverse: colors.white,
      success: colors.blue600,
      error: colors.red500,
      warning: colors.orange500,
      disabled: colors.grey400,
      white: colors.white,
      black: colors.black,
    },
    line: {
      input: {
        default: colors.grey300,
        error: colors.red500,
      },
      box: colors.grey300,
      divider: {
        default: colors.grey200,
        accent: colors.blue600,
      },
    },
    background: {
      white: colors.white,
      black: colors.black,
      layer0: colors.white,
      layer1: colors.bgLight,
      layer2: colors.grey50,
      accent: colors.blue400,
      error: colors.red400,
      button: {
        default: colors.grey900,
        accent: colors.blue400,
        outline: colors.white,
        secondary: colors.grey200,
        transparent: 'transparent',
        error: colors.red50,
        link: 'transparent',
      },

      badge: {
        default: colors.grey900,
        secondary: colors.grey50,
        outline: colors.grey50,
        transparent: 'transparent',
        error: colors.red50,
        accent: colors.blue400,
      },

      box: {
        default: colors.grey50,
        accent: colors.blue400,
      },

      input: {
        default: colors.grey50,
        disabled: colors.grey200,
      },
    },
  },
  shadow: {
    onlyBottom: '0px 4px 4px rgba(0, 0, 0, 0.06)',
    dp01: '0px 10px 34px rgba(0, 0, 0, 0.1)',
    dp02: '0px 4px 12px rgba(0, 0, 0, 0.15)',
    dp03: '0px 12px 60px rgba(0, 0, 0, 0.2)',
    dp04: '0px 35px 64px rgba(0, 0, 0, 0.25)',
    inset: 'inset 0px 4px 4px rgba(0, 0, 0, 0.25)',
  },
};

// Dark Theme
export const darkTheme: Theme = {
  mode: 'dark',
  ...baseTheme,
  colors: {
    text: {
      default: colors.grey50,
      subtle: colors.grey400,
      accent: colors.blue500,
      inverse: colors.black,
      success: colors.blue400,
      error: colors.red300,
      warning: colors.orange400,
      disabled: colors.grey600,
      white: colors.white,
      black: colors.black,
    },

    line: {
      input: {
        default: colors.grey800,
        error: colors.red600,
      },
      box: colors.grey700,
      divider: {
        default: colors.grey400,
        accent: colors.blue600,
      },
    },

    background: {
      white: colors.white,
      black: colors.black,
      layer0: colors.bgDark,
      layer1: colors.black,
      layer2: colors.grey900,
      accent: colors.blue500,
      error: colors.red400,
      button: {
        default: colors.grey50,
        accent: colors.blue500,
        outline: colors.grey900,
        secondary: colors.grey700,
        transparent: 'transparent',
        error: colors.red900,
        link: 'transparent',
      },

      badge: {
        default: colors.grey50,
        secondary: colors.grey800,
        outline: colors.grey50,
        transparent: 'transparent',
        error: colors.red800,
        accent: colors.blue500,
      },

      box: {
        default: colors.grey900,
        accent: colors.blue600,
      },
      input: {
        default: colors.grey900,
        disabled: colors.grey200,
      },
    },
  },
  shadow: {
    onlyBottom: '0px 4px 4px rgba(0, 0, 0, 0.4)',
    dp01: '0px 10px 34px rgba(0, 0, 0, 0.6)',
    dp02: '0px 4px 12px rgba(0, 0, 0, 0.5)',
    dp03: '0px 12px 60px rgba(0, 0, 0, 0.7)',
    dp04: '0px 35px 64px rgba(0, 0, 0, 0.75)',
    inset: 'inset 0px 2px 6px rgba(255, 255, 255, 0.1)',
  },
};
