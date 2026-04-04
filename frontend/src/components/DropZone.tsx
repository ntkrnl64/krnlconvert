import { useCallback, useRef, useState } from "react";
import {
  Text,
  makeStyles,
  mergeClasses,
  tokens,
} from "@fluentui/react-components";
import {
  ArrowUpload24Regular,
  DocumentMultiple20Regular,
} from "@fluentui/react-icons";
import { useI18n } from "../i18n";
import { ACCEPTED_INPUT_MIME } from "../types";

interface DropZoneProps {
  onFiles: (files: File[]) => void;
}

const useStyles = makeStyles({
  root: {
    border: `2px dashed ${tokens.colorNeutralStroke1}`,
    borderRadius: tokens.borderRadiusXLarge,
    padding: `${tokens.spacingVerticalXXXL} ${tokens.spacingHorizontalXXXL}`,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: tokens.spacingVerticalS,
    cursor: "pointer",
    transition: "all 0.15s ease",
    background: tokens.colorNeutralBackground1,
    "&:hover": {
      border: `2px dashed ${tokens.colorBrandStroke1}`,
      background: tokens.colorNeutralBackground1Hover,
    },
  },
  active: {
    border: `2px dashed ${tokens.colorBrandStroke1}`,
    background: tokens.colorBrandBackground2,
    transform: "scale(1.01)",
  },
  icon: {
    color: tokens.colorBrandForeground1,
    width: "40px",
    height: "40px",
  },
  title: {
    fontWeight: "600",
    color: tokens.colorNeutralForeground1,
  },
  sub: {
    color: tokens.colorNeutralForeground3,
    fontSize: tokens.fontSizeBase200,
  },
  formats: {
    color: tokens.colorNeutralForeground4,
    fontSize: tokens.fontSizeBase100,
    marginTop: tokens.spacingVerticalXS,
  },
  hiddenInput: {
    display: "none",
  },
});

function filterFiles(files: FileList | File[]): File[] {
  return Array.from(files).filter(
    (f) =>
      ACCEPTED_INPUT_MIME.includes(f.type) ||
      f.name.toLowerCase().endsWith(".apng"),
  );
}

export function DropZone({ onFiles }: DropZoneProps) {
  const styles = useStyles();
  const { t } = useI18n();
  const [isDraggingOver, setDraggingOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDraggingOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setDraggingOver(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDraggingOver(false);
      const valid = filterFiles(e.dataTransfer.files);
      if (valid.length) onFiles(valid);
    },
    [onFiles],
  );

  const handleClick = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const valid = filterFiles(e.target.files ?? []);
      if (valid.length) onFiles(valid);
      e.target.value = "";
    },
    [onFiles],
  );

  return (
    <div
      className={mergeClasses(styles.root, isDraggingOver && styles.active)}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && handleClick()}
      aria-label={t("dropzoneTitle")}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ACCEPTED_INPUT_MIME.join(",")}
        className={styles.hiddenInput}
        onChange={handleInputChange}
      />

      {isDraggingOver ? (
        <DocumentMultiple20Regular
          className={styles.icon}
          style={{ width: 40, height: 40 }}
        />
      ) : (
        <ArrowUpload24Regular className={styles.icon} />
      )}

      <Text className={styles.title}>
        {isDraggingOver ? t("dropzoneActive") : t("dropzoneTitle")}
      </Text>
      {!isDraggingOver && (
        <>
          <Text className={styles.sub}>{t("dropzoneSubtitle")}</Text>
          <Text className={styles.formats}>{t("dropzoneFormats")}</Text>
        </>
      )}
    </div>
  );
}
