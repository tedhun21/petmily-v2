import { useEffect } from 'react';
import { stylesheetSingleton } from './singleton';

type StyleSingletonHook = (styles: string, isDynamic?: boolean) => void;

export function styleHookSingleton(): StyleSingletonHook {
  const sheet = stylesheetSingleton();

  return (styles, isDynamic) => {
    useEffect(() => {
      sheet.add(styles);

      return () => {
        sheet.remove();
      };
    }, [styles && isDynamic]);
  };
}
