import { useController, type Control } from 'react-hook-form';
import type { JournalActivityConfig } from '@/types/journal.type';
import type { Pet } from '@/types/pet.type';
import type { CreateJournalForm } from '../page';
import ActivityCard, { type ActivityValue } from './ActivityCard';

type ActivityCardRHFProps = {
  control: Control<CreateJournalForm>;
  index: number;
  config: JournalActivityConfig;
  pets: Pet[];
  onRemove: () => void;
};

export default function ActivityCardRHF({ control, index, config, pets, onRemove }: ActivityCardRHFProps) {
  const prefix = `activities.${index}` as const;
  const { field: id } = useController({ control, name: `${prefix}.id` });
  const { field: petIds } = useController({ control, name: `${prefix}.petIds` });
  const { field: activityValue } = useController({ control, name: `${prefix}.value` });
  const { field: note } = useController({ control, name: `${prefix}.note` });
  const { field: recordedAt } = useController({ control, name: `${prefix}.recordedAt` });
  const { field: existingPhotos } = useController({ control, name: `${prefix}.existingPhotos` });
  const { field: newFiles } = useController({ control, name: `${prefix}.newFiles` });
  const { field: deletePhotos } = useController({ control, name: `${prefix}.deletePhotos` });

  const value: ActivityValue = {
    id: id.value,
    petIds: petIds.value,
    value: activityValue.value,
    note: note.value,
    recordedAt: recordedAt.value,
    existingPhotos: existingPhotos.value ?? [],
    newFiles: newFiles.value ?? [],
    deletePhotos: deletePhotos.value ?? [],
  };

  const onChange = (nextValue: ActivityValue) => {
    if (nextValue.petIds !== value.petIds) petIds.onChange(nextValue.petIds);
    if (nextValue.value !== value.value) activityValue.onChange(nextValue.value);
    if (nextValue.note !== value.note) note.onChange(nextValue.note);
    if (nextValue.recordedAt !== value.recordedAt) recordedAt.onChange(nextValue.recordedAt);
    if (nextValue.existingPhotos !== value.existingPhotos) existingPhotos.onChange(nextValue.existingPhotos);
    if (nextValue.newFiles !== value.newFiles) newFiles.onChange(nextValue.newFiles);
    if (nextValue.deletePhotos !== value.deletePhotos) deletePhotos.onChange(nextValue.deletePhotos);
  };

  return <ActivityCard config={config} pets={pets} value={value} onChange={onChange} onRemove={onRemove} />;
}
