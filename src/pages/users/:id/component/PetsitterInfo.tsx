import styled from '@emotion/styled';
import { Cat, Dog } from 'lucide-react';
import { timeRange, weekdays } from '@/utils/date';
import Badge from '@/components/ui/atoms/Badge/Badge';
import Flex from '@/components/ui/Flex';
import type { Petsitter } from '@/types/user.type';
import Spinner from '@/components/Spinner';
import { PetSpecies } from '@/types/pet.type';

interface IProps {
  petsitter: Petsitter;
}

export default function PetsitterInfo({ petsitter }: IProps) {
  if (!petsitter) {
    return <Spinner />;
  }

  return (
    <Wrapper>
      {/* 가능 펫 */}
      {petsitter.possiblePetSpecies && (
        <Card>
          <span>가능 펫</span>
          <Flex $gap="sm">
            {petsitter.possiblePetSpecies.map((species: PetSpecies, index: number) => (
              <Badge key={index}>
                {species === PetSpecies.DOG ? <Dog /> : species === PetSpecies.CAT ? <Cat /> : null}
              </Badge>
            ))}
          </Flex>
        </Card>
      )}
      {/* 가능 요일 */}
      {petsitter.possibleDays && (
        <Card>
          <span>가능 요일</span>
          <Flex $gap="sm">
            {petsitter.possibleDays.map((day, index) => {
              const matchedDay = weekdays.find((weekday) => weekday.value === day);
              return <Badge key={index}>{matchedDay?.label}</Badge>;
            })}
          </Flex>
        </Card>
      )}
      {/* 가능 시간 */}
      {petsitter.possibleStartTime && petsitter.possibleEndTime && (
        <Card>
          <span>가능 시간</span>
          <span>{timeRange(petsitter.possibleStartTime, petsitter.possibleEndTime)}</span>
        </Card>
      )}
      {/* 가능 지역 */}
      {petsitter.possibleLocations && (
        <Card>
          <span>가능 지역</span>
          <Flex $gap="sm">
            {petsitter.possibleLocations.map((location, index) => (
              <Badge key={index}>{location}</Badge>
            ))}
          </Flex>
        </Card>
      )}
    </Wrapper>
  );
}

const Wrapper = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.xs};
`;

const Card = styled.li`
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: ${({ theme }) => theme.spacing.md};
  border: 2px solid ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radius.lg};
  gap: ${({ theme }) => theme.spacing.sm};
`;
