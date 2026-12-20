import { colors } from './colors';

export type Theme = {
  mode: 'light' | 'dark';

  typography: {
    scale: {
      xs: { fontSize: string; lineHeight: string };
      sm: { fontSize: string; lineHeight: string };
      base: { fontSize: string; lineHeight: string };
      lg: { fontSize: string; lineHeight: string };
      xl: { fontSize: string; lineHeight: string };
      ['2xl']: { fontSize: string; lineHeight: string };
    };
    fontWeight: {
      regular: number;
      medium: number;
      bold: number;
    };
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

  spacing: {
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
      primary: string;
      secondary: string;
      accent: string;
      inverse: string;
      disabled: string;
      success: string;
      error: string;
      warning: string;
    };

    border: {
      default: string;
      button: {
        default: string;
      };
      input: {
        default: string;
        error: string;
      };
      divider: {
        default: string;
        accent: string;
      };
    };

    background: {
      surface: string;
      canvas: string;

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
    bottom: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
    inset: string;
  };
};

const baseTheme = {
  typography: {
    scale: {
      xs: { fontSize: '0.75rem', lineHeight: '1rem' },
      sm: { fontSize: '0.8rem', lineHeight: '1rem' },
      base: { fontSize: '0.875rem', lineHeight: '1.25rem' },
      lg: { fontSize: '1rem', lineHeight: '1.5rem' },
      xl: { fontSize: '1.125rem', lineHeight: '1.75rem' },
      ['2xl']: { fontSize: '1.25rem', lineHeight: '2rem' },
    },
    fontWeight: {
      regular: 400,
      medium: 500,
      bold: 700,
    },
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

  spacing: {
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

export const lightTheme: Theme = {
  mode: 'light',
  ...baseTheme,
  colors: {
    text: {
      primary: colors.black,
      secondary: colors.grey600,
      accent: colors.blue400,
      inverse: colors.white,
      success: colors.blue600,
      error: colors.red500,
      warning: colors.orange500,
      disabled: colors.grey400,
    },
    border: {
      default: colors.grey300,
      button: {
        default: colors.grey200,
      },
      input: {
        default: colors.grey300,
        error: colors.red500,
      },
      divider: {
        default: colors.grey200,
        accent: colors.blue600,
      },
    },
    background: {
      surface: colors.white,
      canvas: colors.bgLight,
      accent: colors.blue400,
      error: colors.red400,
      button: {
        default: colors.grey900,
        accent: colors.blue400,
        outline: colors.white,
        secondary: colors.grey50,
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
    bottom: '0px 4px 4px rgba(0, 0, 0, 0.06)',
    sm: '0px 2px 8px rgba(0, 0, 0, 0.06)',
    md: '0px 4px 12px rgba(0, 0, 0, 0.08)',
    lg: '0px 8px 20px rgba(0, 0, 0, 0.10)',
    xl: '0px 12px 28px rgba(0, 0, 0, 0.12)',
    inset: 'inset 0px 4px 4px rgba(0, 0, 0, 0.25)',
  },
};

export const darkTheme: Theme = {
  mode: 'dark',
  ...baseTheme,
  colors: {
    text: {
      primary: colors.grey50,
      secondary: colors.grey400,
      accent: colors.blue500,
      inverse: colors.black,
      success: colors.blue400,
      error: colors.red300,
      warning: colors.orange400,
      disabled: colors.grey600,
    },

    border: {
      default: colors.grey700,
      button: {
        default: colors.grey600,
      },
      input: {
        default: colors.grey800,
        error: colors.red600,
      },
      divider: {
        default: colors.grey400,
        accent: colors.blue600,
      },
    },

    background: {
      surface: colors.bgDark,
      canvas: colors.black,
      accent: colors.blue500,
      error: colors.red400,

      button: {
        default: colors.grey50,
        accent: colors.blue500,
        outline: colors.grey800,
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
    bottom: '0px 4px 4px rgba(0, 0, 0, 0.24)',
    sm: '0px 2px 8px rgba(0, 0, 0, 0.24)',
    md: '0px 4px 12px rgba(0, 0, 0, 0.28)',
    lg: '0px 8px 20px rgba(0, 0, 0, 0.32)',
    xl: '0px 12px 28px rgba(0, 0, 0, 0.36)',
    inset: 'inset 0px 2px 6px rgba(255, 255, 255, 0.1)',
  },
};
