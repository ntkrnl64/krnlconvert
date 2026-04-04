import { Button, Text, makeStyles, tokens } from "@fluentui/react-components";
import { Delete20Regular } from "@fluentui/react-icons";
import { useI18n } from "../i18n";
import { type FileItem, type OutputFormat } from "../types";
import { FileCard } from "./FileCard";

interface FileListProps {
  items: FileItem[];
  outputFormat: OutputFormat;
  onRemove: (id: string) => void;
  onDownload: (id: string) => void;
  onClearAll: () => void;
  onPatchFile: (id: string, patch: Partial<FileItem>) => void;
}

const useStyles = makeStyles({
  root: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalS,
  },
  toolbar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  count: {
    color: tokens.colorNeutralForeground2,
    fontWeight: "500",
  },
  emptyState: {
    textAlign: "center",
    padding: `${tokens.spacingVerticalXXL} 0`,
    color: tokens.colorNeutralForeground4,
  },
  list: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalXS,
  },
});

export function FileList({
  items,
  outputFormat,
  onRemove,
  onDownload,
  onClearAll,
  onPatchFile,
}: FileListProps) {
  const styles = useStyles();
  const { t } = useI18n();

  if (items.length === 0) {
    return (
      <div className={styles.emptyState}>
        <Text size={300}>{t("noFiles")}</Text>
      </div>
    );
  }

  return (
    <div className={styles.root}>
      <div className={styles.toolbar}>
        <Text className={styles.count}>
          {t("filesSelected", { n: items.length })}
        </Text>
        <Button
          appearance="subtle"
          icon={<Delete20Regular />}
          onClick={onClearAll}
          size="small"
        >
          {t("clearAll")}
        </Button>
      </div>

      <div className={styles.list}>
        {items.map((item) => (
          <FileCard
            key={item.id}
            item={item}
            outputFormat={outputFormat}
            onRemove={onRemove}
            onDownload={onDownload}
            onPatchFile={onPatchFile}
          />
        ))}
      </div>
    </div>
  );
}
