import {
  Dropdown,
  Field,
  Option,
  OptionGroup,
  makeStyles,
  tokens,
} from "@fluentui/react-components";
import { useI18n } from "../i18n";
import {
  ALL_ANIMATED_FORMATS,
  ALL_AUDIO_FORMATS,
  ALL_IMAGE_FORMATS,
  ALL_VIDEO_FORMATS,
  FORMAT_INFO,
  type OutputFormat,
} from "../types";

interface FormatSelectorProps {
  value: OutputFormat;
  onChange: (f: OutputFormat) => void;
}

const useStyles = makeStyles({
  root: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalM,
    flexWrap: "wrap",
  },
  dropdown: {
    minWidth: "150px",
  },
});

export function FormatSelector({ value, onChange }: FormatSelectorProps) {
  const styles = useStyles();
  const { t } = useI18n();

  return (
    <div className={styles.root}>
      <Field label={t("convertTo")}>
        <Dropdown
          className={styles.dropdown}
          value={FORMAT_INFO[value].label}
          selectedOptions={[value]}
          onOptionSelect={(_, d) => onChange(d.optionValue as OutputFormat)}
        >
          <OptionGroup label={t("categoryImage")}>
            {ALL_IMAGE_FORMATS.map((fmt) => (
              <Option key={fmt} value={fmt}>
                {FORMAT_INFO[fmt].label}
              </Option>
            ))}
          </OptionGroup>
          <OptionGroup label={t("categoryAnimated")}>
            {ALL_ANIMATED_FORMATS.map((fmt) => (
              <Option key={fmt} value={fmt}>
                {FORMAT_INFO[fmt].label}
              </Option>
            ))}
          </OptionGroup>
          <OptionGroup label={t("categoryVideo")}>
            {ALL_VIDEO_FORMATS.map((fmt) => (
              <Option key={fmt} value={fmt}>
                {FORMAT_INFO[fmt].label}
              </Option>
            ))}
          </OptionGroup>
          <OptionGroup label={t("categoryAudio")}>
            {ALL_AUDIO_FORMATS.map((fmt) => (
              <Option key={fmt} value={fmt}>
                {FORMAT_INFO[fmt].label}
              </Option>
            ))}
          </OptionGroup>
        </Dropdown>
      </Field>
    </div>
  );
}
