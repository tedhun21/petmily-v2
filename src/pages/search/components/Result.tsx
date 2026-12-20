import styled from '@emotion/styled';
import { Cat, Dog, SquarePen, Star } from 'lucide-react';
import { ImageCentered, ImageWrapper } from '@/styles/commonStyle';
import { Link } from 'react-router-dom';
import type { User } from '@/types/user.type';
import { PetSpecies } from '@/types/pet.type';
import Flex from '@/components/ui/Flex';
import { css } from '@emotion/react';

interface ResultProps {
  user: User;
}

export default function Result({ user }: ResultProps) {
  return (
    <Card to={`/users/${user.id}`}>
      <PetsitterImageWrapper>
        <ImageCentered src={user?.photo ?? '/imgs/user-profile.webp'} alt="petsitter_photo" />
      </PetsitterImageWrapper>

      <Flex $dir="col" $gap="sm">
        <span>{user.nickname}</span>

        <Flex $gap="lg">
          <Flex $align="center" $gap="xs">
            <Star
              size={20}
              fill="currentColor"
              css={(theme) => css`
                color: ${theme.colors.background.accent};
              `}
            />
            <span>{user.petsitterProfile?.star != null ? user.petsitterProfile.star.toFixed(1) : '-'}</span>
          </Flex>
          <Flex $align="center" $gap="xs">
            <SquarePen />
            <span>{user.petsitterProfile?.reviewCount}</span>
          </Flex>
        </Flex>

        <ul>
          <Flex $gap="xs">
            {(user.petsitterProfile?.possiblePetSpecies ?? []).map((species: PetSpecies) => (
              <li key={species}>
                {species === PetSpecies.DOG ? <Dog /> : species === PetSpecies.CAT ? <Cat /> : null}
              </li>
            ))}
          </Flex>
        </ul>
      </Flex>
    </Card>
  );
}

const Card = styled(Link)`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.lg};
  padding: ${({ theme }) => theme.spacing.lg};
  border-radius: ${({ theme }) => theme.spacing.xl};
  box-shadow: ${({ theme }) => theme.shadow.sm};
`;

const PetsitterImageWrapper = styled(ImageWrapper)`
  width: 60px;
  height: 60px;
  border-radius: ${({ theme }) => theme.radius.md};
`;
