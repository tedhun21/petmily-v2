import MyPetsitterSettings from './MyPetsitterSetting';
import MySchedule from './MySchedule';
import type { Petsitter } from '@/types/user.type';
import Text from '@/components/ui/atoms/Text/Text';

interface MyPetsitterProfileProps {
  petsitter: Petsitter;
}

export default function MyPetsitterProfile({ petsitter }: MyPetsitterProfileProps) {
  return (
    <>
      <article>
        <Text $size="lg">나의 설정</Text>
        <MyPetsitterSettings petsitter={petsitter} />
      </article>

      <article>
        <Text $size="lg">나의 스케쥴</Text>
        <MySchedule />
      </article>
    </>
  );
}
