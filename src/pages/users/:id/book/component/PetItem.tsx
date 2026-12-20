import { useFormContext } from 'react-hook-form';
import styled from '@emotion/styled';

import { ImageCentered, ImageWrapper } from '@/styles/commonStyle';
import { type Pet, PetSpecies } from '@/types/pet.type';
import Flex from '@/components/ui/Flex';
import { Check } from 'lucide-react';

interface PetItemProps {
  pet: Pet;
}

export default function PetItem({ pet }: PetItemProps) {
  const { setValue, watch } = useFormContext();
  const petIds = watch('petIds') || [];

  const isChecked = petIds.includes(pet.id);

  const handleCheckChange = () => {
    if (isChecked) {
      const updatedPetIds = petIds.filter((id: number) => id !== pet.id);
      setValue('petIds', updatedPetIds);
    } else {
      setValue('petIds', [...petIds, pet.id]);
    }
  };

  return (
    <Flex $dir="col" $align="center" $gap="sm">
      <button type="button" onClick={handleCheckChange} css={{ position: 'relative', backgroundColor: 'transparent' }}>
        <PetImageWrapper $isChecked={isChecked}>
          <ImageCentered
            src={
              pet.photo
                ? `${pet.photo}`
                : pet.species === PetSpecies.DOG
                  ? '/imgs/dog-profile.webp'
                  : pet.species === PetSpecies.CAT
                    ? '/imgs/cat-profile.webp'
                    : '/imgs/Pet.svg'
            }
            alt="pet_photo"
          />
        </PetImageWrapper>

        <Checked $isChecked={isChecked}>
          <Check size="16px" />
        </Checked>
      </button>
      <span>{pet.name}</span>
    </Flex>
  );
}

const PetImageWrapper = styled(ImageWrapper)<{ $isChecked: boolean }>`
  width: 80px;
  height: 80px;
  transform: ${({ $isChecked }) => ($isChecked ? 'scale(1.05)' : 'scale(1)')};
  transition: transform 0.2s ease-in-out;
`;

const Checked = styled.div<{ $isChecked: boolean }>`
  position: absolute;
  top: 0;
  right: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  width: ${({ theme }) => theme.spacing['xl']};
  height: ${({ theme }) => theme.spacing['xl']};
  background-color: ${({ theme }) => theme.colors.background.accent};
  border-radius: ${({ theme }) => theme.radius.full};
  transform: ${({ $isChecked }) => ($isChecked ? 'scale(1)' : 'scale(0)')};
  transition: transform 0.2s ease-in-out;
  color: ${({ theme }) => theme.colors.text.inverse};
`;
