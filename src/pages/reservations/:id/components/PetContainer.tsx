import { Swiper, SwiperSlide } from 'swiper/react';
import { Mousewheel, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';

import styled from '@emotion/styled';
import { ImageCentered, ImageWrapper } from '@/styles/commonStyle';
import { PetSpecies } from '@/types/pet.type';
import type { Pet } from '@/types/pet.type';
import Box from '@/components/ui/Box';
import Flex from '@/components/ui/Flex';
import Label from '@/components/ui/atoms/Badge/Badge';

interface PetContainerProps {
  pets: Pet[];
}

export default function PetContainer({ pets }: PetContainerProps) {
  return (
    <CustomSwiper
      direction={'horizontal'}
      slidesPerView={1}
      mousewheel={true}
      pagination={{
        clickable: true,
      }}
      modules={[Mousewheel, Pagination]}
    >
      {pets?.map((pet: Pet) => (
        <SwiperSlide key={pet.id}>
          <Box $p="md" $br="lg" $shadow="lg">
            <Flex $dir="col" $gap="md">
              <Flex $align="center" $gap="sm">
                <PetImage>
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
                </PetImage>
                <span>{pet.name}</span>
              </Flex>
              <Flex as="ul" $gap="xs" $wrap="wrap">
                <Label size="sm">{pet.age}살</Label>
                <Label size="sm">{pet.gender}</Label>
                <Label size="sm">{pet.species}</Label>
                <Label size="sm">{pet.breed}</Label>
                <Label size="sm">{pet.weight}kg</Label>
              </Flex>
            </Flex>
          </Box>
        </SwiperSlide>
      ))}
    </CustomSwiper>
  );
}

const CustomSwiper = styled(Swiper)`
  width: 100%;
  padding-bottom: 20px;
  border-radius: ${({ theme }) => theme.radius.lg};
  border: 1px solid ${({ theme }) => theme.colors.border.default};
`;

const PetImage = styled(ImageWrapper)`
  width: 60px;
  height: 60px;
  border-radius: ${({ theme }) => theme.radius.md};
  border: 2px solid ${({ theme }) => theme.colors.border.default};
`;
