import {
  Badge,
  Button,
  Card,
  CardHeader,
  Dropdown,
  Option,
  OptionGroup,
  ProgressBar,
  Text,
  Tooltip,
  makeStyles,
  tokens,
} from "@fluentui/react-components";
import {
  ArrowDownload20Regular,
  Delete20Regular,
  DocumentPdf20Regular,
  Image20Regular,
  MusicNote120Regular,
  VideoClip20Regular,
} from "@fluentui/react-icons";
import { useI18n } from "../i18n";
import {
  FORMAT_INFO,
  INPUT_FORMAT_INFO,
  type FileItem,
  type InputFormatId,
  type InputFormatOverride,
  type OutputFormat,
} from "../types";

interface FileCardProps {
  item: FileItem;
  outputFormat: OutputFormat;
  onRemove: (id: string) => void;
  onDownload: (id: string) => void;
  onPatchFile: (id: string, patch: Partial<FileItem>) => void;
}

const useStyles = makeStyles({
  card: {
    width: "100%",
    padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalM}`,
  },
  headerAction: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalXS,
  },
  meta: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalS,
    marginTop: tokens.spacingVerticalXS,
  },
  dim: {
    color: tokens.colorNeutralForeground3,
    fontSize: tokens.fontSizeBase100,
  },
  progressWrapper: {
    marginTop: tokens.spacingVerticalXS,
  },
  errorText: {
    color: tokens.colorStatusDangerForeground1,
    fontSize: tokens.fontSizeBase100,
    marginTop: tokens.spacingVerticalXS,
  },
  filename: {
    fontWeight: "500",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    maxWidth: "min(300px, 50vw)",
  },
  progress: {
    marginTop: tokens.spacingVerticalXS,
    fontVariantNumeric: "tabular-nums",
    color: tokens.colorNeutralForeground3,
    fontSize: tokens.fontSizeBase100,
  },
  inputFormatRow: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalXS,
    marginTop: tokens.spacingVerticalXS,
  },
  inputFormatDropdown: {
    minWidth: "100px",
    maxWidth: "140px",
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

function StatusBadge({ status }: { status: FileItem["status"] }) {
  const { t } = useI18n();
  const map: Record<
    FileItem["status"],
    { color: "brand" | "success" | "danger" | "subtle"; label: string }
  > = {
    pending: { color: "subtle", label: t("statusPending") },
    converting: { color: "brand", label: t("statusConverting") },
    done: { color: "success", label: t("statusDone") },
    error: { color: "danger", label: t("statusError") },
  };
  const { color, label } = map[status];
  return (
    <Badge appearance="filled" color={color}>
      {label}
    </Badge>
  );
}

export function FileCard({
  item,
  outputFormat,
  onRemove,
  onDownload,
  onPatchFile,
}: FileCardProps) {
  const styles = useStyles();
  const { t } = useI18n();
  const outExt = FORMAT_INFO[outputFormat].ext;
  const outLabel = FORMAT_INFO[outputFormat].label;

  const forcedLabel =
    item.forcedInputFormat === "auto"
      ? t("inputFormatAuto")
      : INPUT_FORMAT_INFO[item.forcedInputFormat].label;

  const handleInputFormatChange = (val: string) => {
    onPatchFile(item.id, {
      forcedInputFormat: val as InputFormatOverride,
    });
  };

  return (
    <Card className={styles.card} appearance="outline">
      <CardHeader
        image={
          item.isPdf ? (
            <DocumentPdf20Regular />
          ) : item.isVideo ? (
            <VideoClip20Regular />
          ) : item.isAudio ? (
            <MusicNote120Regular />
          ) : item.previewUrl ? (
            <img
              src={item.previewUrl}
              alt=""
              style={{
                width: 24,
                height: 24,
                objectFit: "cover",
                borderRadius: 4,
              }}
            />
          ) : (
            <Image20Regular />
          )
        }
        header={
          <Tooltip content={item.file.name} relationship="description">
            <Text className={styles.filename}>{item.file.name}</Text>
          </Tooltip>
        }
        description={
          <div>
            <div className={styles.meta}>
              <Text className={styles.dim}>{item.inputFormat}</Text>
              <Text className={styles.dim}>→</Text>
              <Text className={styles.dim}>
                {outLabel} (.{outExt})
              </Text>
              {item.width && item.height && (
                <Text className={styles.dim}>
                  {item.width}×{item.height}
                </Text>
              )}
            </div>
            {item.status === "pending" && (
              <div className={styles.inputFormatRow}>
                <Text className={styles.dim}>{t("inputFormatLabel")}</Text>
                <Dropdown
                  className={styles.inputFormatDropdown}
                  size="small"
                  value={forcedLabel}
                  selectedOptions={[item.forcedInputFormat]}
                  onOptionSelect={(_, d) =>
                    handleInputFormatChange(d.optionValue as string)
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
              </div>
            )}
          </div>
        }
        action={
          <div className={styles.headerAction}>
            <StatusBadge status={item.status} />
            {item.status === "done" && (
              <Button
                appearance="subtle"
                icon={<ArrowDownload20Regular />}
                onClick={() => onDownload(item.id)}
                title={t("download")}
              />
            )}
            <Button
              appearance="subtle"
              icon={<Delete20Regular />}
              onClick={() => onRemove(item.id)}
              title={t("remove")}
            />
          </div>
        }
      />

      {item.status === "converting" && (
        <div className={styles.progressWrapper}>
          {item.progress !== undefined && item.progress > 0 ? (
            <ProgressBar value={item.progress} max={100} />
          ) : (
            <ProgressBar />
          )}
          {item.progress !== undefined && item.progress > 0 && (
            <Text className={styles.progress}>{item.progress}%</Text>
          )}
        </div>
      )}

      {item.status === "error" && item.error && (
        <Text className={styles.errorText}>{item.error}</Text>
      )}
    </Card>
  );
}
