import styled from '@emotion/styled';
import { ToggleGroup } from '@/components/ui';
import Text from '@/components/ui/atoms/Text/Text';
import Flex from '@/components/ui/Flex';
import type { JournalActivityConfig } from '@/types/journal.type';
import { buttonStyle } from '@/components/ui/atoms/Button/Button.styles';

type ActivityOptionsProps = {
  config: JournalActivityConfig;
  value?: string | number | string[];
  onChange: (value: string | number | string[] | undefined) => void;
};

export default function ActivityOptions({ config, value, onChange }: ActivityOptionsProps) {
  if (!config.options) return null;

  const isMultiple = config.optionType === 'multiple';

  return (
    <Flex $dir="col" $gap="sm">
      {config.optionLabel && <Text $size="sm">{config.optionLabel}</Text>}

      {isMultiple ? (
        <OptionToggleGroup
          type="multiple"
          value={Array.isArray(value) ? value.map(String) : []}
          onValueChange={(selected) => onChange(selected)}
        >
          {config.options.map((option) => (
            <StyledOptionToggleItem key={option.value} value={String(option.value)}>
              {option.label}
            </StyledOptionToggleItem>
          ))}
        </OptionToggleGroup>
      ) : (
        <OptionToggleGroup
          type="single"
          value={value == null ? '' : String(value)}
          onValueChange={(selected) => {
            const option = config.options?.find((item) => String(item.value) === selected);

            onChange(option?.value);
          }}
        >
          {config.options.map((option) => (
            <StyledOptionToggleItem key={option.value} value={String(option.value)}>
              {option.label}
            </StyledOptionToggleItem>
          ))}
        </OptionToggleGroup>
      )}
    </Flex>
  );
}

const OptionToggleGroup = styled(ToggleGroup.Root)`
  display: flex;
  gap: ${({ theme }) => theme.spacing.xs};
  flex-wrap: wrap;
`;

const StyledOptionToggleItem = styled(ToggleGroup.Item)`
  ${({ theme }) => buttonStyle(theme, { size: 'sm', variant: 'default' })}

  &[data-state='on'] {
    ${({ theme }) => buttonStyle(theme, { size: 'sm', variant: 'accent' })}
  }
`;
