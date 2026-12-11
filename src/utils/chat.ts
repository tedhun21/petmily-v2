import type { ChatMessage, Message, PendingMessage } from '@/types/chat.type';
import dayjs from 'dayjs';

export const isPendingMessage = (message: ChatMessage): message is PendingMessage => {
  return Boolean(message && 'tempId' in message);
};

/** 발신자 프로필 사진 표시 여부 */
export const shouldShowSenderPhoto = (current: Message, previous?: Message) => {
  if (!previous) return true;

  // 1. 이전 메시지와 같은 '분'이 아닐 때 O
  const isSameMinute = dayjs(current.createdAt).isSame(previous.createdAt, 'minute');
  // 2. 이전 메시지와 같은 유저가 아닐 때 O
  const isSameSender = current.sender?.id === previous.sender?.id;

  return !(isSameMinute && isSameSender);
};

/** 닉네임 표시 여부 */
export const shouldShowNickname = (current: Message, previous?: Message) => {
  // 이전 메세지가 없을 경우
  if (!previous) return true;

  // 1. 이전 메시지와 다른 유저일 때 O
  const isDifferentSender = current.sender?.id !== previous.sender?.id;

  // 2. 요일에 첫번째 일 때 O
  const isFirstOfDay = !dayjs(current.createdAt).isSame(previous.createdAt, 'day');

  // 3. 이전 메시지와 '분'이 다를 때 O
  const isDifferentMinute = !dayjs(current.createdAt).isSame(previous.createdAt, 'minute');

  return isDifferentSender || isFirstOfDay || isDifferentMinute;
};

/** 시간 표시 여부 */
export const shouldShowTime = (current: Message, previous?: Message, next?: Message) => {
  // previous 메시지와 '분' 같으면 O
  const isSameMinutePrev = previous && dayjs(current.createdAt).isSame(previous.createdAt, 'minute');
  // previous 메시지와 '유저' 같으면 X
  const isSameSenderPrev = previous && current.sender?.id === previous.sender?.id;

  // next 메시지와 '분'과 같으면 X
  const isSameMinuteNext = next && dayjs(current.createdAt).isSame(next?.createdAt, 'minute');
  // next 메시지와 유저와 같으면 X
  const isSameSenderNext = next && current.sender?.id === next.sender?.id;

  // 이전 메시지와 분은 같지만, 발신자가 다르면 => 시간 표시
  if (isSameMinutePrev && !isSameSenderPrev) return true;

  // 다음 메시지와 분·발신자가 모두 같으면 => 시간 표시 안 함
  if (isSameMinuteNext && isSameSenderNext) return false;

  // 그 외에는 시간 표시
  return true;
};

/** 날짜 구분선 표시 여부 */
export const shouldShowDateDivider = (current: Message, previous?: Message) => {
  if (!previous) return false;
  return !dayjs(current.createdAt).isSame(previous?.createdAt, 'day');
};
