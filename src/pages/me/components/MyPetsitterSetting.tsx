import styled from '@emotion/styled';
import { Cat, Dog } from 'lucide-react';
import { PetSpecies } from '@/types/pet.type';
import type { Petsitter } from '@/types/user.type';
import { timeRange, weekdays } from '@/utils/date';
import Box from '@/components/ui/Box';
import Flex from '@/components/ui/Flex';
import Badge from '@/components/ui/atoms/Badge/Badge';

export default function MyPetsitterSettings({ petsitter }: { petsitter: Petsitter }) {
  return (
    <InfoList>
      {petsitter?.possiblePetSpecies && (
        <Box $p="md" $br="lg" $bg="default">
          <Flex $dir="col" $gap="md">
            <span>케어 가능 동물</span>
            <ItemWrapper>
              {petsitter.possiblePetSpecies.map((species: PetSpecies) => (
                <Badge key={species} variant="default">
                  {species === PetSpecies.DOG ? (
                    <>
                      <Dog /> 강아지
                    </>
                  ) : species === PetSpecies.CAT ? (
                    <>
                      <Cat /> 고양이
                    </>
                  ) : null}
                </Badge>
              ))}
            </ItemWrapper>
          </Flex>
        </Box>
      )}
      {petsitter?.possibleLocations && (
        <Box $p="md" $br="lg" $bg="default">
          <Flex $dir="col" $gap="md">
            <span>케어 가능 지역</span>
            <ItemWrapper>
              {petsitter.possibleLocations.map((location: string) => (
                <Badge key={location}>{location}</Badge>
              ))}
            </ItemWrapper>
          </Flex>
        </Box>
      )}
      {petsitter?.possibleDays && (
        <Box $p="md" $br="lg" $bg="default">
          <Flex $dir="col" $gap="md">
            <span>케어 가능 요일</span>
            <ItemWrapper>
              {petsitter.possibleDays.map((day: string) => {
                const matchedDay = weekdays.find((weekday) => weekday.value === day);
                return (
                  <Badge key={day} variant="default">
                    {matchedDay?.label}
                  </Badge>
                );
              })}
            </ItemWrapper>
          </Flex>
        </Box>
      )}
      {petsitter?.possibleStartTime && petsitter?.possibleEndTime && (
        <Box $p="md" $br="lg" $bg="default">
          <Flex $dir="col" $gap="md">
            <span>케어 가능 시간</span>
            <Badge variant="default">
              <span>{timeRange(petsitter?.possibleStartTime, petsitter?.possibleEndTime)}</span>
            </Badge>
          </Flex>
        </Box>
      )}
    </InfoList>
  );
}

const InfoList = styled.ul`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: ${({ theme }) => theme.spacing.sm};
`;

const ItemWrapper = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.sm};
`;
