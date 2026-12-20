import TimePicker from '@/components/TimePicker';
import Text from '@/components/ui/atoms/Text/Text';
import Box from '@/components/ui/Box';
import Flex from '@/components/ui/Flex';
import { colors } from '@/styles/colors';
import type { JournalActivityConfig } from '@/types/journal.type';
import { PetSpecies, type Pet } from '@/types/pet.type';
import { css } from '@emotion/react';
import dayjs from 'dayjs';
import { Popover, ToggleGroup } from '@/components/ui';
import Button from '@/components/ui/atoms/Button/Button';
import DayPicker from '@/components/DayPicker';
import ActivityOptions from './ActivityOptions';
import styled from '@emotion/styled';
import { Divider, ImageCentered, ImageWrapper } from '@/styles/commonStyle';
import ActivityPhotos from './ActivityPhotos';
import { Trash2 } from 'lucide-react';

export type ActivityValue = {
  id?: number;
  petIds?: number[];
  value?: string | number | string[];
  note?: string;
  recordedAt?: string;
  existingPhotos: string[];
  newFiles: File[];
  deletePhotos: string[];
};

type ActivityCardProps = {
  config: JournalActivityConfig;
  pets: Pet[];
  value: ActivityValue;
  onChange: (nextValue: ActivityValue) => void;
  onRemove: () => void;
};

export default function ActivityCard({ config, pets, value, onChange, onRemove }: ActivityCardProps) {
  const Icon = config.icon;

  const updateValue = (patch: Partial<ActivityValue>) => {
    onChange({ ...value, ...patch });
  };

  return (
    <Box
      $p="md"
      css={(theme) => css`
        border: 1px solid gray;
        border-radius: ${theme.radius.md};
        background-color: ${theme.colors.background.box.default};
      `}
    >
      <Flex $dir="col" $gap="md">
        <Flex $justify="between">
          <Flex $align="center" $gap="sm">
            <Box
              $p="sm"
              $br="md"
              css={css`
                background-color: ${colors.blue100};
              `}
            >
              <Icon
                size={16}
                css={(theme) => css`
                  color: ${theme.colors.text.accent};
                `}
              />
            </Box>
            <Text $size="base" $weight="bold">
              {config.label}
            </Text>
          </Flex>

          <Flex $gap="sm">
            <Popover.Root>
              <Popover.Trigger asChild>
                <Button type="button">
                  {value.recordedAt ? dayjs(value.recordedAt).format('YYYY-MM-DD') : '날짜 선택'}
                </Button>
              </Popover.Trigger>
              <Popover.Portal>
                <Popover.Content>
                  <DayPicker
                    mode="single"
                    selected={dayjs(value.recordedAt).toDate()}
                    onSelect={(date) => {
                      if (!date) return;
                      const current = dayjs(value.recordedAt || date);
                      updateValue({
                        recordedAt: dayjs(date)
                          .hour(current.hour())
                          .minute(current.minute())
                          .second(0)
                          .millisecond(0)
                          .toISOString(),
                      });
                    }}
                  />
                </Popover.Content>
              </Popover.Portal>
            </Popover.Root>
            <TimePicker
              value={value.recordedAt ? dayjs(value.recordedAt).format('HH:mm') : ''}
              onValueChange={(time) => {
                const [hour, minute] = time.split(':').map(Number);

                updateValue({
                  recordedAt: dayjs(value.recordedAt).hour(hour).minute(minute).second(0).millisecond(0).toISOString(),
                });
              }}
            />
            <Button type="button" variant="transparent" onClick={onRemove}>
              <Trash2 />
            </Button>
          </Flex>
        </Flex>

        {config.requiresPet && (
          <PetToggleGroup
            type="multiple"
            value={(value.petIds ?? []).map(String)}
            onValueChange={(petIds) => {
              updateValue({ petIds: petIds.map(Number) });
            }}
          >
            {pets.map((pet: Pet) => (
              <PetToggleItem key={pet.id} value={String(pet.id)}>
                <Flex $dir="col" $align="center" $gap="sm">
                  <PetImageWrapper>
                    <ImageCentered
                      src={
                        pet.photo ||
                        (pet.species === PetSpecies.DOG
                          ? '/imgs/dog-profile.webp'
                          : pet.species === PetSpecies.CAT
                            ? '/imgs/cat-profile.webp'
                            : '/imgs/Pet.svg')
                      }
                      alt={`${pet.name} 사진`}
                    />
                  </PetImageWrapper>
                  <Text $weight="bold">{pet.name}</Text>
                  <Text $size="xs">{pet.breed}</Text>
                </Flex>
              </PetToggleItem>
            ))}
          </PetToggleGroup>
        )}

        <ActivityOptions
          config={config}
          value={value.value}
          onChange={(nextValue) => updateValue({ value: nextValue })}
        />

        <ActivityTextArea
          value={value.note}
          placeholder="메모를 입력하세요"
          onChange={(e) => {
            updateValue({ note: e.target.value });
          }}
        />

        <Divider />

        <ActivityPhotos
          existingPhotos={value.existingPhotos}
          newFiles={value.newFiles}
          onAdd={(newFiles) => updateValue({ newFiles: [...value.newFiles, ...newFiles] })}
          onRemove={(photo) => {
            updateValue({
              existingPhotos:
                typeof photo === 'string'
                  ? value.existingPhotos.filter((item) => item !== photo)
                  : value.existingPhotos,
              newFiles: typeof photo === 'string' ? value.newFiles : value.newFiles.filter((item) => item !== photo),
              deletePhotos:
                typeof photo === 'string' && !value.deletePhotos.includes(photo)
                  ? [...value.deletePhotos, photo]
                  : value.deletePhotos,
            });
          }}
        />
      </Flex>
    </Box>
  );
}

const ActivityTextArea = styled.textarea`
  width: 100%;
  resize: vertical;
  padding: ${({ theme }) => theme.spacing.xs} ${({ theme }) => theme.spacing.sm};
  border: 1px solid ${({ theme }) => theme.colors.border.input.default};
  border-radius: ${({ theme }) => theme.radius.sm};
  background-color: ${({ theme }) => theme.colors.background.surface};
  color: ${({ theme }) => theme.colors.text.primary};

  &::placeholder {
    color: ${({ theme }) => theme.colors.text.secondary};
  }

  &:hover {
    background-color: color-mix(in oklab, ${({ theme }) => theme.colors.background.input.default}, transparent 10%);
  }

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.border.input.default};
  }

  ${({ theme }) => theme.typography.scale.sm};
`;

const PetToggleGroup = styled(ToggleGroup.Root)`
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: ${({ theme }) => theme.spacing.xs};
`;

const PetImageWrapper = styled(ImageWrapper)`
  width: 48px;
  height: 48px;
  border-radius: ${({ theme }) => theme.radius.md};
`;

const PetToggleItem = styled(ToggleGroup.Item)`
  width: 100%;
  min-width: 0;
  padding: ${({ theme }) => theme.spacing.sm};
  border: 1px solid ${({ theme }) => theme.colors.border.input.default};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.background.surface};
  color: ${({ theme }) => theme.colors.text.primary};
  cursor: pointer;

  &[data-state='on'] {
    border-color: ${({ theme }) => theme.colors.border.default};
    background: ${({ theme }) => theme.colors.background.box.accent};
    color: ${({ theme }) => theme.colors.text.accent};
  }

  &[data-state='on'] ${PetImageWrapper} {
    outline: 2px solid ${({ theme }) => theme.colors.text.accent};
    outline-offset: 2px;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.border.default};
    outline-offset: 2px;
  }
`;
