import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import dayjs from 'dayjs';
import styled from '@emotion/styled';
import { useFieldArray, useForm } from 'react-hook-form';
import * as yup from 'yup';
import { useAuthSWR, useAuthSWRInfinite, useAuthSWRMutation } from '@/hooks/authSWR';
import { fetcher } from '@/api';
import Spinner from '@/components/Spinner';
import { toast } from '@/components/toast/toast';
import { patcher, poster } from '@/api';
import Text from '@/components/ui/atoms/Text/Text';
import BottomCTA from '@/components/ui/layout/BottomCTA/BottomCTA';
import Button from '@/components/ui/atoms/Button/Button';
import Flex from '@/components/ui/Flex';
import Header from '@/components/headers/Header';
import { yupResolver } from '@hookform/resolvers/yup';
import type { Pet } from '@/types/pet.type';
import { css } from '@emotion/react';
import { colors } from '@/styles/colors';
import type { JournalActivity, JournalActivityConfig, JournalActivityType } from '@/types/journal.type';
import type { CursorResponse } from '@/types/common.type';
import { JOURNAL_ACTIVITY_CONFIGS } from '@/constants/journalActivity.constants';
import ActivityCardRHF from './components/ActivityCardRHF';

const LIMIT = 20;

export const createJournalSchema = yup.object({
  activities: yup
    .array()
    .of(
      yup.object({
        id: yup.number().optional(),
        petIds: yup
          .array()
          .of(yup.number().integer().required())
          .when('type', {
            is: (type: JournalActivityType) => type !== 'NOTE',
            then: (schema) => schema.min(1, '펫을 선택해주세요.').required(),
            otherwise: (schema) => schema.optional(),
          }),
        type: yup.mixed<JournalActivityType>().required(),
        value: yup.mixed<string | number | string[]>().optional(),
        note: yup.string().trim().optional(),
        existingPhotos: yup.array().of(yup.string().required()).default([]),
        newFiles: yup
          .array()
          .of(yup.mixed<File>().required())
          .max(5, '사진은 최대 5장까지 등록할 수 있습니다.')
          .default([]),
        deletePhotos: yup.array().of(yup.string().required()).default([]),
        recordedAt: yup.string().datetime().optional(),
      }),
    )
    .min(1, '최소 하나의 활동을 기록해주세요.')
    .default([]),
});

export type CreateJournalForm = yup.InferType<typeof createJournalSchema>;

export default function JournalPage() {
  const { id: reservationId } = useParams();
  const navigate = useNavigate();

  const [deletedActivityIds, setDeletedActivityIds] = useState<number[]>([]);

  const {
    handleSubmit,
    getValues,
    control,
    reset,
    formState: { dirtyFields },
  } = useForm<CreateJournalForm>({
    resolver: yupResolver(createJournalSchema),
    defaultValues: {
      activities: [],
    },
  });

  const { data: reservation } = useAuthSWR(reservationId ? `/reservations/${reservationId}` : null, fetcher);

  const getKey = (pageIndex: number, previousPageData: CursorResponse<JournalActivity> | null) => {
    if (pageIndex === 0) return `/journals/${reservation.journal.id}/activities`;

    if (!previousPageData || !previousPageData.pagination?.hasNextPage) {
      return null;
    }

    const cursor = previousPageData.pagination.nextCursor;
    if (!cursor) return null;

    return `/journals/${reservation.journal.id}/activities?cursorId=${cursor.id}&cursorDate=${cursor.date}&limit=${LIMIT}`;
  };

  const { data: serverActivities } = useAuthSWRInfinite(reservation?.journal?.id ? getKey : null, fetcher);

  const { trigger: createTrigger, isMutating: isCreateMutating } = useAuthSWRMutation(`/journals`, poster, {
    onSuccess: () => {
      toast.success('돌봄일지를 등록했어요.');
      // navigate(`/reservations/${reservationId}`);
    },
  });

  const { trigger: updateTrigger, isMutating: isUpdateMutating } = useAuthSWRMutation(
    reservation?.journal?.id ? `/journals/${reservation.journal.id}` : null,
    patcher,
    {
      onSuccess: () => {
        toast.success('돌봄일지를 수정했어요.');
        navigate(`/reservations/${reservationId}`);
      },
    },
  );

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'activities',
  });

  const handleAddActivity = (config: JournalActivityConfig) => {
    append({
      type: config.type,
      value: config.optionType === 'multiple' ? [] : undefined,
      existingPhotos: [],
      newFiles: [],
      deletePhotos: [],
      recordedAt: reservation?.startDate,
    });

    toast.success(`${config.label} 활동을 추가했어요.`);
  };

  const handleRemoveActivity = (index: number) => {
    const activityId = getValues(`activities.${index}.id`);

    if (activityId) {
      setDeletedActivityIds((ids) => (ids.includes(activityId) ? ids : [...ids, activityId]));
    }

    remove(index);
    toast.info('활동을 삭제했어요.');
  };

  const onSubmit = (data: CreateJournalForm) => {
    if (!reservation) return;

    const formData = new FormData();

    let fileIndex = 0;

    const activities = data.activities.map((activity) => {
      const fileIndexes: number[] = [];

      activity.newFiles?.forEach((photo) => {
        formData.append('files', photo);

        fileIndexes.push(fileIndex);
        fileIndex += 1;
      });

      return {
        id: activity.id,
        petIds: activity.petIds,
        type: activity.type,
        value: activity.value,
        note: activity.note,
        recordedAt: activity.recordedAt,
        photoIndexes: fileIndexes,
        deletePhotos: activity.deletePhotos,
      };
    });

    if (!reservation?.journal) {
      formData.append(
        'data',
        JSON.stringify({
          reservationId: Number(reservationId),
          activities,
        }),
      );

      createTrigger(formData);
      return;
    }

    type ActivityChange =
      | { action: 'CREATE'; activity: (typeof activities)[number] }
      | { action: 'UPDATE'; id: number; activity: Record<string, unknown> }
      | { action: 'DELETE'; id: number };

    const changes: ActivityChange[] = activities.flatMap((activity, index): ActivityChange[] => {
      if (!activity.id) {
        return [{ action: 'CREATE', activity }];
      }

      const dirty = dirtyFields.activities?.[index];
      const hasPhotoChanges = activity.photoIndexes.length > 0 || activity.deletePhotos.length > 0;
      if (!dirty && !hasPhotoChanges) return [];

      const dirtyKeys =
        dirty && typeof dirty === 'object'
          ? Object.keys(dirty)
          : ['type', 'value', 'note', 'recordedAt', 'petIds', 'newFiles', 'deletePhotos'];

      const data = dirtyKeys.reduce<Record<string, unknown>>((changed, key) => {
        if (key === 'newFiles') {
          changed.photoIndexes = activity.photoIndexes;
        } else if (key === 'deletePhotos') {
          changed.deletePhotos = activity.deletePhotos;
        } else {
          changed[key] = activity[key as keyof typeof activity];
        }
        return changed;
      }, {});

      if (activity.photoIndexes.length > 0) {
        data.photoIndexes = activity.photoIndexes;
      }

      if (activity.deletePhotos.length > 0) {
        data.deletePhotos = activity.deletePhotos;
      }

      return [{ action: 'UPDATE', id: activity.id, activity: data }];
    });

    changes.push(
      ...deletedActivityIds.map((id) => ({
        action: 'DELETE' as const,
        id,
      })),
    );

    if (changes.length === 0) {
      toast.info('변경된 내용이 없어요.');
      return;
    }

    const updateFormData = new FormData();
    updateFormData.append(
      'data',
      JSON.stringify({
        changes,
      }),
    );

    data.activities.forEach((activity) => {
      activity.newFiles?.forEach((photo) => {
        updateFormData.append('files', photo);
      });
    });

    updateTrigger(updateFormData);
  };

  useEffect(() => {
    if (!serverActivities) return;

    const activities = serverActivities.flatMap((page) => page.results ?? []);

    reset({
      activities: activities.map((activity: JournalActivity) => {
        const activityWithPets = activity as JournalActivity & {
          petIds?: number[];
          petId?: number;
          pets?: Pet[];
          value?: string | number | string[];
        };
        const petIds = activityWithPets.petIds?.length
          ? activityWithPets.petIds
          : (activityWithPets.pets?.map((pet) => pet.id) ??
            (activityWithPets.petId ? [activityWithPets.petId] : activity.pet?.id ? [activity.pet.id] : []));
        const activityTime = activity.recordedAt ? dayjs(activity.recordedAt) : dayjs();
        const isSingleDayReservation = dayjs(reservation?.startDate).isSame(reservation?.endDate, 'day');
        const recordedAt =
          isSingleDayReservation && reservation?.startDate
            ? dayjs(reservation.startDate)
                .hour(activityTime.hour())
                .minute(activityTime.minute())
                .second(0)
                .millisecond(0)
                .toISOString()
            : activity.recordedAt
              ? new Date(activity.recordedAt).toISOString()
              : undefined;

        return {
          id: activity.id,
          petIds,
          type: activity.type,
          value: activityWithPets.value,
          note: activity.body,
          recordedAt,
          existingPhotos: activity.photos ?? [],
          newFiles: [],
          deletePhotos: [],
        };
      }),
    });
  }, [reservation?.endDate, reservation?.journal?.body, reservation?.startDate, reset, serverActivities]);

  return (
    <>
      <Header>
        <Header.Center>
          <Text $size="xl">돌봄일지 작성</Text>
        </Header.Center>
      </Header>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Flex $dir="col" $gap="xl">
          <Flex $dir="col" $gap="sm">
            <Flex $align="center" $gap="lg">
              <div
                css={(theme) => css`
                  display: inline-block;
                  background-color: ${colors.blue100};
                  padding: ${theme.spacing.md};
                  border-radius: ${theme.radius.full};
                `}
              >
                <img src="/imgs/PawPaw.svg" />
              </div>
              <Flex $dir="col">
                <Text $size="base" $weight="bold">
                  돌봄 활동 추가
                </Text>
                <Text $size="xs" $color="secondary">
                  오늘의 활동을 선택해주세요
                </Text>
              </Flex>
            </Flex>

            <AcitivityButtonList>
              {JOURNAL_ACTIVITY_CONFIGS.map((config) => {
                const Icon = config.icon;
                return (
                  <Button
                    key={config.type}
                    type="button"
                    onClick={() => handleAddActivity(config)}
                    css={{ height: 'auto', padding: '8px' }}
                  >
                    <Flex $dir="col" $align="center" $gap="sm">
                      <Icon
                        size={20}
                        css={(theme) => css`
                          color: ${theme.colors.text.accent};
                        `}
                      />
                      <Text $color="inverse">{config.label}</Text>
                    </Flex>
                  </Button>
                );
              })}
            </AcitivityButtonList>
          </Flex>

          <div>
            {fields.length > 0 && (
              <Flex $dir="col" $gap="md">
                <Text>활동 기록 목록 ({fields.length})</Text>

                {fields.map((field, index) => {
                  const config = JOURNAL_ACTIVITY_CONFIGS.find((c) => c.type === field.type);

                  if (!config) return null;

                  return (
                    <ActivityCardRHF
                      key={field.id}
                      control={control}
                      index={index}
                      config={config}
                      pets={reservation?.pets ?? []}
                      onRemove={() => handleRemoveActivity(index)}
                    />
                  );
                })}
              </Flex>
            )}
          </div>
        </Flex>

        <BottomCTA>
          <Button type="submit" disabled={isCreateMutating || isUpdateMutating} variant="accent" size="xl" fullWidth>
            {isCreateMutating || isUpdateMutating ? (
              <Flex $justify="center" $align="center">
                <Spinner />
              </Flex>
            ) : (
              <span>{reservation?.journal ? '돌봄일지 수정' : '돌봄일지 등록'}</span>
            )}
          </Button>
        </BottomCTA>
      </form>
    </>
  );
}

const AcitivityButtonList = styled.div`
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: ${({ theme }) => theme.spacing.xs};
`;
