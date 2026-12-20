import styled from '@emotion/styled';
import { CircleCheck } from 'lucide-react';
import type { Theme } from '@/styles/theme';
import Text from '@/components/ui/atoms/Text/Text';
import Button from '@/components/ui/atoms/Button/Button';
import Flex from '@/components/ui/Flex';
import Box from '@/components/ui/Box';
import { Dialog } from '@/components/ui';
import { css } from '@emotion/react';

interface IProps {
  value: boolean;
  onValueChange: (check: boolean) => void;
}

export default function Confirm(props: IProps) {
  const { value: checked, onValueChange } = props;

  return (
    <Box $py="md">
      <Flex $dir="col" $align="center" $gap="xs">
        <Flex $align="center" $gap="md">
          <CircleCheck
            size={28}
            css={(theme) => ({
              color: checked ? theme.colors.text.accent : theme.colors.text.secondary,
              transition: 'color 0.2s',
            })}
          />
          <Text $size="base" $weight="bold" $color={checked ? 'accent' : 'secondary'}>
            안내사항을 모두 확인하였습니다
          </Text>
        </Flex>

        <Dialog.Root>
          <Dialog.Trigger asChild>
            <Button type="button" variant="transparent">
              펫밀리 안내사항 보기
            </Button>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Content
              css={(theme) => css`
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                min-width: 360px;
                max-height: calc(100vh - 100px);
                border-radius: ${theme.radius.lg};
                overflow-y: auto;
                z-index: ${theme.zIndex.dialog};
              `}
            >
              <Box $p="md" $bg="default">
                <TextCenter>
                  <Text $size="xl" $weight="bold">
                    안내사항
                  </Text>
                </TextCenter>

                <Section>
                  <SectionTitle>펫시터님께 미리 알려주세요!</SectionTitle>
                  <List>
                    <Item>급식할 사료의 양</Item>
                    <Item>
                      식수 제공방법
                      <SubItem>예) 정수기, 자동 급수 등</SubItem>
                    </Item>
                    <Item>
                      배변 처리 방법
                      <SubItem>예) 변기, 일반 쓰레기 등</SubItem>
                    </Item>
                    <Item>강아지의 경우, 산책시 발 세척 방법</Item>
                    <NoticeText>(30분 산책시, 시간 관계상 물티슈 닦기만 가능)</NoticeText>
                    <Item>고양이의 경우, 주로 숨어 있는 장소</Item>
                    <Item>돌봄 시간에 고객님이 집에 계신 경우</Item>
                  </List>
                </Section>

                <Section>
                  <SectionTitle $variant="error">필수 확인 사항</SectionTitle>
                  <List>
                    <Item>돌봄 외 특수 서비스는 요청 불가</Item>
                    <NoticeList>
                      <li>목욕/미용 및 주사를 맞히는 의료 행위</li>
                      <li>애견호텔, 동물 병원 등의 픽업/드랍 서비스</li>
                      <li>세탁/청소 및 쓰레기 배출 등 청소 유사 서비스</li>
                    </NoticeList>
                    <Item>
                      고객 본인 소유의 용품(장난감, 산책줄 등)의 파손 및 파손으로 인한 삼킴, 상처 등의 사고에 대해서는
                      펫시터 또는 당사에 책임을 물을 수 없음
                    </Item>
                    <Item $weight="bold">
                      위급 상황 발생시 보호자와 연락이 불가한 경우, 반려동물의 건강/안전을 위해 담당 펫시터님의 인도로
                      동물병원으로 우선 이송될 수 있음
                    </Item>
                    <Item>
                      펫시터 부주의가 아닌, 반려동물의 돌발적 공격으로 인한 상해 발생시, 치료비가 보호자께 부과될 수
                      있음
                    </Item>
                  </List>
                </Section>

                <Section>
                  <SectionTitle $variant="error">돌봄이 불가한 경우</SectionTitle>
                  <List>
                    <Item>펫시터님을 무는 등의 심한 공격성을 보이는 경우</Item>
                    <Item>링웜, 허피스 등 전염성이 강한 질병이 있는 반려동물</Item>
                    <Item>등록하신 반려동물 프로필이 실제와 다른 경우</Item>
                    <Item>소유자가 분명하지 않은 경우</Item>
                  </List>
                </Section>

                <Section>
                  <SectionTitle $variant="error">산책이 불가한 경우</SectionTitle>
                  <List>
                    <Item>
                      인식표 미지참 / 산책 줄 길이 2M 초과 시<SubItem>실내 산책, 놀이로 대체될 수 있음</SubItem>
                      <NoticeText $size="xs">
                        동물보호법 제 12조 / 동물보호법 시행규칙 제 11조 [시행 2020. 3. 21]
                      </NoticeText>
                    </Item>
                  </List>
                </Section>

                <Dialog.Close asChild>
                  <Box $mt="lg">
                    <Button type="button" onClick={() => onValueChange(true)} variant="accent" size="xl" fullWidth>
                      확인했습니다
                    </Button>
                  </Box>
                </Dialog.Close>
              </Box>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </Flex>
    </Box>
  );
}

const TextCenter = styled.div`
  text-align: center;
  padding-bottom: ${({ theme }) => theme.spacing.md};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border.divider.default};
`;

const Section = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const SectionTitle = styled.h3<{ $variant?: 'default' | 'error' }>`
  ${({ theme }) => theme.typography.scale.base};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  color: ${({ theme, $variant }) => ($variant === 'error' ? theme.colors.text.error : theme.colors.text.accent)};
  display: flex;
  align-items: center;
  gap: 8px;

  &::before {
    content: '';
    display: inline-block;
    width: 4px;
    height: 16px;
    background-color: currentColor;
    border-radius: 2px;
  }
`;

const List = styled.ul`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const Item = styled.li<{ $weight?: keyof Theme['typography']['fontWeight'] }>`
  list-style: none;
  ${({ theme }) => theme.typography.scale.sm};
  color: ${({ theme }) => theme.colors.text.primary};
  font-weight: ${({ theme, $weight = 'medium' }) => theme.typography.fontWeight[$weight]};
  line-height: 1.5;
  position: relative;
  padding-left: 14px;

  &::before {
    content: '•';
    position: absolute;
    left: 0;
    color: ${({ theme }) => theme.colors.text.secondary};
  }
`;

const SubItem = styled.div`
  color: ${({ theme }) => theme.colors.text.secondary};
  ${({ theme }) => theme.typography.scale.xs};
  margin-top: 4px;
`;

const NoticeText = styled.div<{ $size?: keyof Theme['typography']['scale'] }>`
  color: ${({ theme }) => theme.colors.text.secondary};
  ${({ theme, $size = 'xs' }) => theme.typography.scale[$size]};
  margin-top: 2px;
`;

const NoticeList = styled.ul`
  margin: 4px 0 8px 14px;
  padding-left: 12px;
  border-left: 2px solid ${({ theme }) => theme.colors.border.divider.default};
  display: flex;
  flex-direction: column;
  gap: 4px;

  li {
    list-style: none;
    ${({ theme }) => theme.typography.scale.xs};
    color: ${({ theme }) => theme.colors.text.secondary};

    &::before {
      content: '- ';
    }
  }
`;
