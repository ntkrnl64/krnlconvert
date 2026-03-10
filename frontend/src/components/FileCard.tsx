import {
  Badge,
  Button,
  Card,
  CardHeader,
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
import { FORMAT_INFO, type FileItem, type OutputFormat } from "../types";

interface FileCardProps {
  item: FileItem;
  outputFormat: OutputFormat;
  onRemove: (id: string) => void;
  onDownload: (id: string) => void;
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
});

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
}: FileCardProps) {
  const styles = useStyles();
  const { t } = useI18n();
  const outExt = FORMAT_INFO[outputFormat].ext;
  const outLabel = FORMAT_INFO[outputFormat].label;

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
