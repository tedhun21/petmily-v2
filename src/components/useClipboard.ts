import { useState, useCallback } from 'react';
import { toast } from '@/components/toast/toast';

export function useClipboard() {
  const [isCopied, setIsCopied] = useState(false);

  const copy = useCallback(async (text: string, successMessage = '클립보드에 복사되었습니다.') => {
    if (!text) return false;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-9999px';
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }

      setIsCopied(true);
      if (successMessage) toast.success(successMessage);
      setTimeout(() => setIsCopied(false), 2000);
      return true;
    } catch (error) {
      console.error(error);
      toast.error('복사에 실패했습니다.');
      return false;
    }
  }, []);

  return { copy, isCopied };
}
