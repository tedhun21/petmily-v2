import type { ReactNode } from 'react';

export type ToastType = 'default' | 'success' | 'error' | 'info' | 'warning';

export type ToastAction = {
  label: ReactNode;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  altText?: string;
};

export type ToastOptions = {
  id?: string;
  title?: ReactNode;
  description?: ReactNode;
  duration?: number;
  action?: ToastAction;
};

export type ToastItem = Required<Pick<ToastOptions, 'id'>> &
  Omit<ToastOptions, 'id'> & {
    type: ToastType;
  };

type ToastInput = ReactNode | ToastOptions;
type ToastListener = (toast: ToastItem) => void;

const listeners = new Set<ToastListener>();

function createToast(type: ToastType, input: ToastInput, options?: Omit<ToastOptions, 'title'>) {
  const payload = normalizeInput(input, options);
  const item: ToastItem = {
    id: payload.id ?? createToastId(),
    type,
    title: payload.title,
    description: payload.description,
    duration: payload.duration,
    action: payload.action,
  };

  listeners.forEach((listener) => listener(item));

  return item.id;
}

function normalizeInput(input: ToastInput, options?: Omit<ToastOptions, 'title'>): ToastOptions {
  if (isToastOptions(input)) {
    return {
      ...input,
      ...options,
    };
  }

  return {
    ...options,
    title: input,
  };
}

function isToastOptions(input: ToastInput): input is ToastOptions {
  return (
    typeof input === 'object' &&
    input !== null &&
    !('$$typeof' in input) &&
    ('title' in input || 'description' in input || 'action' in input)
  );
}

function createToastId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function subscribeToast(listener: ToastListener) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export const toast = {
  default(input: ToastInput, options?: Omit<ToastOptions, 'title'>) {
    return createToast('default', input, options);
  },
  success(input: ToastInput, options?: Omit<ToastOptions, 'title'>) {
    return createToast('success', input, options);
  },
  error(input: ToastInput, options?: Omit<ToastOptions, 'title'>) {
    return createToast('error', input, options);
  },
  info(input: ToastInput, options?: Omit<ToastOptions, 'title'>) {
    return createToast('info', input, options);
  },
  warning(input: ToastInput, options?: Omit<ToastOptions, 'title'>) {
    return createToast('warning', input, options);
  },
};
