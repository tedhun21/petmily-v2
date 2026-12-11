import type { FC } from 'react';
import { styleHookSingleton } from './hook';

type Props = {
  styles: string;
  dynamic?: boolean;
};

export function styleSingleton() {
  const useStyle = styleHookSingleton();

  const Sheet: FC<Props> = ({ styles, dynamic }) => {
    useStyle(styles, dynamic);

    return null;
  };

  return Sheet;
}
