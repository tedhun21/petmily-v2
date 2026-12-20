import { Link } from 'react-router-dom';
import styled from '@emotion/styled';
import { Mars, Venus } from 'lucide-react';

import { PetSpecies, type Pet, PetGender } from '@/types/pet.type';
import { ImageCentered } from '@/styles/commonStyle';
import Text from '@/components/ui/atoms/Text/Text';
import Flex from '@/components/ui/Flex';
import Box from '@/components/ui/Box';
import Badge from '@/components/ui/atoms/Badge/Badge';

interface IProps {
  pet: Pet;
}

export default function PetmilyCard({ pet }: IProps) {
  return (
    <Link to={`/me/pets/${pet?.id}/edit`}>
      <CardBox $p="md" $br="md">
        <Flex $dir="col" $gap="lg">
          <PetImage>
            <ImageCentered
              src={
                pet?.photo
                  ? pet.photo
                  : pet.species === PetSpecies.DOG
                    ? '/imgs/dog-profile.webp'
                    : pet.species === PetSpecies.CAT
                      ? '/imgs/cat-profile.webp'
                      : undefined
              }
            />
          </PetImage>

          <Flex $align="end" $gap="lg">
            <Text $size="2xl">{pet?.name}</Text>
            <Text $size="sm">{pet?.breed}</Text>
          </Flex>

          <Flex $gap="xs">
            <Badge>
              {pet?.gender === PetGender.MALE ? <Mars /> : pet?.gender === PetGender.FEMALE ? <Venus /> : null}
            </Badge>

            <Badge>
              <span>{pet.age}살</span>
            </Badge>
            <Badge>
              <span>{pet.weight}kg</span>
            </Badge>
          </Flex>
        </Flex>
      </CardBox>
    </Link>
  );
}

const CardBox = styled(Box)`
  border: 2px solid ${({ theme }) => theme.colors.border.default};
  transition: all 0.2s ease-in-out;
  &:hover {
    transform: scale(1.02);
  }
`;

const PetImage = styled.div`
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  border-radius: 12px;
  overflow: hidden;
`;
