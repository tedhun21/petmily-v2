import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useAuthSWR } from '@/hooks/authSWR';
import dayjs from 'dayjs';
import { css } from '@emotion/react';
import styled from '@emotion/styled';
import { fetcher } from '@/api';
import type { RootState } from '@/store';
import { setStatus, setMonth } from '@/store/slices/careFilterSlice';
import { ReservationStatus } from '@/types/reservation.type';
import Flex from '@/components/ui/Flex';
import { Select, ToggleGroup } from '@/components/ui';
import { colors } from '@/styles/colors';

const filters = [
  { id: 'pending', label: '대기', value: ReservationStatus.PENDING },
  { id: 'accepted', label: '예정', value: ReservationStatus.ACCEPTED },
  { id: 'in_progress', label: '진행중', value: ReservationStatus.IN_PROGRESS },
  { id: 'completed', label: '완료', value: ReservationStatus.COMPLETED },
  { id: 'canceled', label: '취소', value: ReservationStatus.CANCELED },
];

export default function ReservationFilter() {
  const dispatch = useDispatch();
  const { status, month } = useSelector((state: RootState) => state.careFilter);

  const { data: monthData } = useAuthSWR('/reservations/month', fetcher);

  const handleFilterClick = (value: ReservationStatus) => {
    if (value) {
      dispatch(setStatus(value));
    }
  };

  const handleMonthChange = (value: string) => {
    dispatch(setMonth(value));
  };

  useEffect(() => {
    if (monthData && monthData.length > 0) {
      if (!month || !monthData.includes(month)) {
        dispatch(setMonth(monthData[0]));
      }
    }
  }, [monthData, month, dispatch]);

  return (
    <Sticky>
      <Flex $justify="between" $align="center">
        <ToggleGroup.Root
          type="single"
          value={status}
          onValueChange={handleFilterClick}
          css={(theme) => css`
            display: flex;
            border-radius: 8px;
            background-color: ${theme.colors.background.box.default};
            border: 1px solid ${theme.colors.line.box};
            overflow: hidden;
          `}
        >
          {filters.map((el) => (
            <ToggleGroup.Item
              key={el.id}
              value={el.value}
              data-status={el.value}
              css={(theme) => css`
                padding: 8px 12px;
                transition: 0.3s ease-in-out;

                &[data-state='on'] {
                  color: ${theme.colors.text.white};

                  &[data-status='pending'] {
                    background-color: ${colors.orange300};
                  }
                  &[data-status='accepted'] {
                    background-color: ${theme.colors.background.accent};
                  }
                  &[data-status='in_progress'] {
                    background-color: ${colors.purple400};
                  }
                  &[data-status='completed'] {
                    background-color: ${colors.green400};
                  }
                  &[data-status='canceled'] {
                    background-color: ${colors.grey500};
                  }
                }
              `}
            >
              {el.label}
            </ToggleGroup.Item>
          ))}
        </ToggleGroup.Root>

        <Select.Root value={month} onValueChange={(value) => handleMonthChange(value)}>
          <Select.Trigger
            css={(theme) => css`
              display: inline-flex;
              align-items: center;
              padding: ${theme.space.sm};
              border: 1px solid ${theme.colors.line.input.default};
              border-radius: ${theme.radius.md};

              &:focus {
                outline: none;
              }
            `}
          >
            <Select.Value placeholder="월 선택" />
          </Select.Trigger>

          <Select.Portal>
            <Select.Content
              position="popper"
              css={(theme) => css`
                background-color: ${theme.colors.background.box.default};
                border-radius: ${theme.space.md};
                padding: ${theme.space.md};
              `}
            >
              <Select.Viewport>
                {monthData ? (
                  monthData.map((month: string) => (
                    <Select.Item
                      key={month}
                      value={month}
                      css={(theme) => css`
                        padding: ${theme.space.sm};
                        border-radius: ${theme.radius.md};

                        &[data-state='checked'] {
                          color: ${theme.colors.text.white};
                          background-color: ${theme.colors.background.accent};
                        }
                      `}
                    >
                      <Select.ItemText>{dayjs(month).format('YYYY년 MM월')}</Select.ItemText>
                    </Select.Item>
                  ))
                ) : (
                  <div
                    css={(theme) => css`
                      ${theme.typeScale.sm};
                    `}
                  >
                    선택 가능한 항목이 없습니다
                  </div>
                )}
              </Select.Viewport>
            </Select.Content>
          </Select.Portal>
        </Select.Root>
      </Flex>
    </Sticky>
  );
}

const Sticky = styled.div`
  position: sticky;
  top: var(--navigation-header-height, 0px);
  z-index: ${({ theme }) => theme.zIndex.header};
  padding: ${({ theme }) => theme.space.sm};
  background-color: ${({ theme }) => theme.colors.background.layer0};
`;
