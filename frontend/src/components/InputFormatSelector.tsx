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
  INPUT_FORMAT_INFO,
  type InputFormatId,
  type InputFormatOverride,
} from "../types";

interface InputFormatSelectorProps {
  value: InputFormatOverride;
  onChange: (f: InputFormatOverride) => void;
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

const INPUT_IMAGE_FORMATS: InputFormatId[] = [
  "png",
  "jpeg",
  "webp",
  "bmp",
  "gif",
  "ico",
  "svg",
];
const INPUT_ANIMATED_FORMATS: InputFormatId[] = ["apng"];
const INPUT_VIDEO_FORMATS: InputFormatId[] = [
  "mp4",
  "webm",
  "avi",
  "mov",
  "mkv",
];
const INPUT_AUDIO_FORMATS: InputFormatId[] = [
  "mp3",
  "wav",
  "ogg",
  "flac",
  "aac",
  "m4a",
];
const INPUT_OTHER_FORMATS: InputFormatId[] = ["pdf"];

export function InputFormatSelector({
  value,
  onChange,
}: InputFormatSelectorProps) {
  const styles = useStyles();
  const { t } = useI18n();

  const displayLabel =
    value === "auto" ? t("inputFormatAuto") : INPUT_FORMAT_INFO[value].label;

  return (
    <div className={styles.root}>
      <Field label={t("inputFormatGlobal")}>
        <Dropdown
          className={styles.dropdown}
          value={displayLabel}
          selectedOptions={[value]}
          onOptionSelect={(_, d) =>
            onChange(d.optionValue as InputFormatOverride)
          }
        >
          <Option value="auto">{t("inputFormatAuto")}</Option>
          <OptionGroup label={t("categoryImage")}>
            {INPUT_IMAGE_FORMATS.map((fmt) => (
              <Option key={fmt} value={fmt}>
                {INPUT_FORMAT_INFO[fmt].label}
              </Option>
            ))}
          </OptionGroup>
          <OptionGroup label={t("categoryAnimated")}>
            {INPUT_ANIMATED_FORMATS.map((fmt) => (
              <Option key={fmt} value={fmt}>
                {INPUT_FORMAT_INFO[fmt].label}
              </Option>
            ))}
          </OptionGroup>
          <OptionGroup label={t("categoryVideo")}>
            {INPUT_VIDEO_FORMATS.map((fmt) => (
              <Option key={fmt} value={fmt}>
                {INPUT_FORMAT_INFO[fmt].label}
              </Option>
            ))}
          </OptionGroup>
          <OptionGroup label={t("categoryAudio")}>
            {INPUT_AUDIO_FORMATS.map((fmt) => (
              <Option key={fmt} value={fmt}>
                {INPUT_FORMAT_INFO[fmt].label}
              </Option>
            ))}
          </OptionGroup>
          <OptionGroup label={t("inputFormatOther")}>
            {INPUT_OTHER_FORMATS.map((fmt) => (
              <Option key={fmt} value={fmt}>
                {INPUT_FORMAT_INFO[fmt].label}
              </Option>
            ))}
          </OptionGroup>
        </Dropdown>
      </Field>
    </div>
  );
}
