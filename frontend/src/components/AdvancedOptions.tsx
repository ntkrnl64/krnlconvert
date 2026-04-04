import { useRef } from "react";
import {
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  Accordion,
  Button,
  Checkbox,
  Divider,
  Dropdown,
  Field,
  Input,
  Label,
  Option,
  Radio,
  RadioGroup,
  Slider,
  Text,
  makeStyles,
  tokens,
} from "@fluentui/react-components";
import {
  Settings20Regular,
  Image20Regular,
  Dismiss12Regular,
} from "@fluentui/react-icons";
import { useI18n } from "../i18n";
import {
  FORMAT_INFO,
  type AudioMetadata,
  type ConvertSettings,
} from "../types";

interface AdvancedOptionsProps {
  settings: ConvertSettings;
  onChange: (patch: Partial<ConvertSettings>) => void;
  hasPdf: boolean;
  hasSvg: boolean;
}

const useStyles = makeStyles({
  panel: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalM,
    padding: `${tokens.spacingVerticalM} 0`,
  },
  row: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalM,
    flexWrap: "wrap",
  },
  dimInputs: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalS,
    flexWrap: "wrap",
  },
  input: {
    minWidth: "120px",
    flex: 1,
  },
  sliderRow: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalM,
  },
  slider: {
    flexGrow: 1,
  },
  qualityVal: {
    minWidth: "36px",
    textAlign: "right",
    fontVariantNumeric: "tabular-nums",
    color: tokens.colorNeutralForeground2,
  },
  hint: {
    color: tokens.colorNeutralForeground3,
    fontSize: tokens.fontSizeBase100,
  },
  sectionLabel: {
    fontWeight: "600",
    color: tokens.colorNeutralForeground2,
    fontSize: tokens.fontSizeBase200,
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    marginTop: tokens.spacingVerticalS,
  },
  accordionHeader: {
    "& .fui-AccordionHeader__button": {
      gap: tokens.spacingHorizontalS,
    },
  },
  metadataGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: tokens.spacingVerticalS + " " + tokens.spacingHorizontalM,
    "@media (max-width: 600px)": {
      gridTemplateColumns: "1fr",
    },
  },
  coverArtRow: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalS,
  },
  coverArtPreview: {
    width: "48px",
    height: "48px",
    objectFit: "cover",
    borderRadius: tokens.borderRadiusSmall,
    border: `1px solid ${tokens.colorNeutralStroke1}`,
  },
  coverArtName: {
    flex: 1,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    color: tokens.colorNeutralForeground2,
    fontSize: tokens.fontSizeBase200,
  },
});

const DPI_OPTIONS = [72, 96, 150, 200, 300] as const;

const SVG_SCALE_OPTIONS = [0.5, 1, 1.5, 2, 3, 4, 8] as const;

export function AdvancedOptions({
  settings,
  onChange,
  hasPdf,
  hasSvg,
}: AdvancedOptionsProps) {
  const styles = useStyles();
  const { t } = useI18n();
  const coverArtInputRef = useRef<HTMLInputElement>(null);

  const fmtInfo = FORMAT_INFO[settings.format];
  const category = fmtInfo?.category ?? "image";
  const supportsQuality = fmtInfo?.supportsQuality ?? false;
  const isImage = category === "image";
  const isAnimated = category === "animated";
  const isVideo = category === "video";
  const isAudio = category === "audio";

  const patchMeta = (patch: Partial<AudioMetadata>) =>
    onChange({ audioMetadata: { ...settings.audioMetadata, ...patch } });

  return (
    <Accordion collapsible defaultOpenItems={[]}>
      <AccordionItem value="opts">
        <AccordionHeader
          className={styles.accordionHeader}
          icon={<Settings20Regular />}
          size="medium"
        >
          {t("advancedOptions")}
        </AccordionHeader>

        <AccordionPanel>
          <div className={styles.panel}>
            {/* ── Image: Quality / PNG Compression / Resize / Grayscale ─── */}
            {isImage && (
              <>
                {supportsQuality && (
                  <Field label={t("optQuality")} hint={t("optQualityHint")}>
                    <div className={styles.sliderRow}>
                      <Slider
                        className={styles.slider}
                        min={1}
                        max={100}
                        step={1}
                        value={settings.quality}
                        onChange={(_, d) => onChange({ quality: d.value })}
                      />
                      <Text className={styles.qualityVal}>
                        {settings.quality}%
                      </Text>
                    </div>
                  </Field>
                )}

                {settings.format === "png" && (
                  <Field label={t("optPngCompression")}>
                    <Dropdown
                      value={
                        settings.pngCompression === 0
                          ? t("optPngFast")
                          : settings.pngCompression === 2
                            ? t("optPngBest")
                            : t("optPngDefault")
                      }
                      selectedOptions={[String(settings.pngCompression)]}
                      onOptionSelect={(_, d) =>
                        onChange({ pngCompression: Number(d.optionValue) })
                      }
                    >
                      <Option value="0">{t("optPngFast")}</Option>
                      <Option value="1">{t("optPngDefault")}</Option>
                      <Option value="2">{t("optPngBest")}</Option>
                    </Dropdown>
                  </Field>
                )}

                {hasSvg && (
                  <>
                    <Divider />
                    <Text className={styles.sectionLabel}>
                      {t("optSvgSection")}
                    </Text>
                    <Field label={t("optSvgScale")} hint={t("optSvgScaleHint")}>
                      <Dropdown
                        value={
                          settings.svgScale === 1
                            ? `1× (${t("optSvgScaleNative")})`
                            : `${settings.svgScale}×`
                        }
                        selectedOptions={[String(settings.svgScale)]}
                        onOptionSelect={(_, d) =>
                          onChange({ svgScale: Number(d.optionValue) })
                        }
                      >
                        {SVG_SCALE_OPTIONS.map((s) => {
                          const label =
                            s === 1
                              ? `${s}× (${t("optSvgScaleNative")})`
                              : `${s}×`;
                          return (
                            <Option key={s} value={String(s)} text={label}>
                              {label}
                            </Option>
                          );
                        })}
                      </Dropdown>
                    </Field>
                  </>
                )}

                <Divider />

                <Label weight="semibold">{t("optResize")}</Label>
                <div className={styles.dimInputs}>
                  <Input
                    className={styles.input}
                    type="number"
                    min={0}
                    placeholder={t("optWidth")}
                    value={settings.width === 0 ? "" : String(settings.width)}
                    onChange={(_, d) =>
                      onChange({ width: Number(d.value) || 0 })
                    }
                    contentBefore={<Text size={200}>W</Text>}
                  />
                  <Text>×</Text>
                  <Input
                    className={styles.input}
                    type="number"
                    min={0}
                    placeholder={t("optHeight")}
                    value={settings.height === 0 ? "" : String(settings.height)}
                    onChange={(_, d) =>
                      onChange({ height: Number(d.value) || 0 })
                    }
                    contentBefore={<Text size={200}>H</Text>}
                  />
                </div>
                <Checkbox
                  checked={settings.maintainAspect}
                  onChange={(_, d) =>
                    onChange({ maintainAspect: d.checked === true })
                  }
                  label={t("optMaintainAspect")}
                />

                <Divider />

                <Checkbox
                  checked={settings.grayscale}
                  onChange={(_, d) =>
                    onChange({ grayscale: d.checked === true })
                  }
                  label={t("optGrayscale")}
                />
              </>
            )}

            {/* ── Animated options (GIF / APNG) ────────────────────────── */}
            {isAnimated && (
              <>
                <Text className={styles.sectionLabel}>
                  {t("optAnimatedSection")}
                </Text>

                <Field label={t("optVideoResolution")}>
                  <Dropdown
                    value={settings.videoResolution}
                    selectedOptions={[settings.videoResolution]}
                    onOptionSelect={(_, d) =>
                      onChange({
                        videoResolution:
                          d.optionValue as ConvertSettings["videoResolution"],
                      })
                    }
                  >
                    <Option value="keep">{t("optVideoResKeep")}</Option>
                    {(["360p", "480p", "720p", "1080p"] as const).map((r) => (
                      <Option key={r} value={r}>
                        {r}
                      </Option>
                    ))}
                  </Dropdown>
                </Field>

                <Label weight="semibold">{t("optResize")}</Label>
                <div className={styles.dimInputs}>
                  <Input
                    className={styles.input}
                    type="number"
                    min={0}
                    placeholder={t("optWidth")}
                    value={settings.width === 0 ? "" : String(settings.width)}
                    onChange={(_, d) =>
                      onChange({ width: Number(d.value) || 0 })
                    }
                    contentBefore={<Text size={200}>W</Text>}
                  />
                  <Text>×</Text>
                  <Input
                    className={styles.input}
                    type="number"
                    min={0}
                    placeholder={t("optHeight")}
                    value={settings.height === 0 ? "" : String(settings.height)}
                    onChange={(_, d) =>
                      onChange({ height: Number(d.value) || 0 })
                    }
                    contentBefore={<Text size={200}>H</Text>}
                  />
                </div>
                <Checkbox
                  checked={settings.maintainAspect}
                  onChange={(_, d) =>
                    onChange({ maintainAspect: d.checked === true })
                  }
                  label={t("optMaintainAspect")}
                />

                <Divider />

                <Field label={t("optVideoFrameRate")}>
                  <Dropdown
                    value={settings.videoFrameRate}
                    selectedOptions={[settings.videoFrameRate]}
                    onOptionSelect={(_, d) =>
                      onChange({
                        videoFrameRate:
                          d.optionValue as ConvertSettings["videoFrameRate"],
                      })
                    }
                  >
                    {(["auto", "24", "25", "30", "60"] as const).map((f) => (
                      <Option key={f} value={f}>
                        {f === "auto" ? t("codecAuto") : `${f} fps`}
                      </Option>
                    ))}
                  </Dropdown>
                </Field>

                <Checkbox
                  checked={settings.grayscale}
                  onChange={(_, d) =>
                    onChange({ grayscale: d.checked === true })
                  }
                  label={t("optGrayscale")}
                />

                {settings.format === "gif" && (
                  <>
                    <Divider />
                    <Text className={styles.sectionLabel}>
                      {t("optGifSection")}
                    </Text>

                    <Field label={t("optGifMaxColors")}>
                      <Dropdown
                        value={String(settings.gifMaxColors)}
                        selectedOptions={[String(settings.gifMaxColors)]}
                        onOptionSelect={(_, d) =>
                          onChange({
                            gifMaxColors: Number(
                              d.optionValue,
                            ) as ConvertSettings["gifMaxColors"],
                          })
                        }
                      >
                        {([256, 128, 64, 32, 16] as const).map((n) => (
                          <Option key={n} value={String(n)} text={String(n)}>
                            {n}
                          </Option>
                        ))}
                      </Dropdown>
                    </Field>

                    <Field label={t("optGifDither")}>
                      <Dropdown
                        value={settings.gifDither}
                        selectedOptions={[settings.gifDither]}
                        onOptionSelect={(_, d) =>
                          onChange({
                            gifDither:
                              d.optionValue as ConvertSettings["gifDither"],
                          })
                        }
                      >
                        <Option value="auto">{t("codecAuto")}</Option>
                        <Option value="bayer">{t("ditherBayer")}</Option>
                        <Option value="floyd_steinberg">
                          {t("ditherFloydSteinberg")}
                        </Option>
                        <Option value="sierra2_4a">{t("ditherSierra")}</Option>
                        <Option value="none">{t("ditherNone")}</Option>
                      </Dropdown>
                    </Field>
                  </>
                )}
              </>
            )}

            {/* ── PDF section (for image & animated output) ────────────── */}
            {hasPdf && (isImage || isAnimated) && (
              <>
                <Divider />
                <Text className={styles.sectionLabel}>
                  {t("optPdfSection")}
                </Text>

                <Field label={t("optPdfDpi")}>
                  <Dropdown
                    value={String(settings.pdfDpi)}
                    selectedOptions={[String(settings.pdfDpi)]}
                    onOptionSelect={(_, d) =>
                      onChange({
                        pdfDpi: Number(
                          d.optionValue,
                        ) as ConvertSettings["pdfDpi"],
                      })
                    }
                  >
                    {DPI_OPTIONS.map((d) => (
                      <Option key={d} value={String(d)} text={`${d} DPI`}>
                        {d} DPI
                      </Option>
                    ))}
                  </Dropdown>
                </Field>

                <Field label={t("optPdfPageRange")}>
                  <RadioGroup
                    value={settings.pdfPageRange}
                    onChange={(_, d) =>
                      onChange({
                        pdfPageRange:
                          d.value as ConvertSettings["pdfPageRange"],
                      })
                    }
                    layout="horizontal"
                  >
                    <Radio value="all" label={t("optPdfRangeAll")} />
                    <Radio value="first" label={t("optPdfRangeFirst")} />
                    <Radio value="custom" label={t("optPdfRangeCustom")} />
                  </RadioGroup>
                </Field>

                {settings.pdfPageRange === "custom" && (
                  <Input
                    placeholder={t("optPdfRangeCustomPlaceholder")}
                    value={settings.pdfPageRangeCustom}
                    onChange={(_, d) =>
                      onChange({ pdfPageRangeCustom: d.value })
                    }
                  />
                )}
              </>
            )}

            {/* ── Video options ─────────────────────────────────────────── */}
            {isVideo && (
              <>
                <Text className={styles.sectionLabel}>
                  {t("optVideoSection")}
                </Text>

                <Field label={t("optVideoCodec")}>
                  <Dropdown
                    value={settings.videoCodec}
                    selectedOptions={[settings.videoCodec]}
                    onOptionSelect={(_, d) =>
                      onChange({
                        videoCodec:
                          d.optionValue as ConvertSettings["videoCodec"],
                      })
                    }
                  >
                    <Option value="auto">{t("codecAuto")}</Option>
                    <Option value="libx264">{t("codecH264")}</Option>
                    <Option value="libx265">{t("codecH265")}</Option>
                    <Option value="libvpx-vp9">{t("codecVP9")}</Option>
                    <Option value="libaom-av1">{t("codecAV1")}</Option>
                  </Dropdown>
                </Field>

                <Field label={t("optVideoBitrate")}>
                  <Dropdown
                    value={settings.videoBitrate}
                    selectedOptions={[settings.videoBitrate]}
                    onOptionSelect={(_, d) =>
                      onChange({
                        videoBitrate:
                          d.optionValue as ConvertSettings["videoBitrate"],
                      })
                    }
                  >
                    {(["auto", "500k", "1M", "2M", "4M", "8M"] as const).map(
                      (v) => (
                        <Option key={v} value={v}>
                          {v === "auto" ? t("codecAuto") : v}
                        </Option>
                      ),
                    )}
                  </Dropdown>
                </Field>

                <Field label={t("optVideoResolution")}>
                  <Dropdown
                    value={settings.videoResolution}
                    selectedOptions={[settings.videoResolution]}
                    onOptionSelect={(_, d) =>
                      onChange({
                        videoResolution:
                          d.optionValue as ConvertSettings["videoResolution"],
                      })
                    }
                  >
                    <Option value="keep">{t("optVideoResKeep")}</Option>
                    {(["360p", "480p", "720p", "1080p"] as const).map((r) => (
                      <Option key={r} value={r}>
                        {r}
                      </Option>
                    ))}
                  </Dropdown>
                </Field>

                <Field label={t("optVideoFrameRate")}>
                  <Dropdown
                    value={settings.videoFrameRate}
                    selectedOptions={[settings.videoFrameRate]}
                    onOptionSelect={(_, d) =>
                      onChange({
                        videoFrameRate:
                          d.optionValue as ConvertSettings["videoFrameRate"],
                      })
                    }
                  >
                    {(["auto", "24", "25", "30", "60"] as const).map((f) => (
                      <Option key={f} value={f}>
                        {f === "auto" ? t("codecAuto") : `${f} fps`}
                      </Option>
                    ))}
                  </Dropdown>
                </Field>

                <Divider />

                <Checkbox
                  checked={settings.videoNoAudio}
                  onChange={(_, d) =>
                    onChange({ videoNoAudio: d.checked === true })
                  }
                  label={t("optVideoNoAudio")}
                />
              </>
            )}

            {/* ── Audio options ─────────────────────────────────────────── */}
            {(isAudio || (isVideo && !settings.videoNoAudio)) && (
              <>
                <Divider />
                <Text className={styles.sectionLabel}>
                  {t("optAudioSection")}
                </Text>

                <Field label={t("optAudioCodec")}>
                  <Dropdown
                    value={settings.audioCodec}
                    selectedOptions={[settings.audioCodec]}
                    onOptionSelect={(_, d) =>
                      onChange({
                        audioCodec:
                          d.optionValue as ConvertSettings["audioCodec"],
                      })
                    }
                  >
                    <Option value="auto">{t("codecAuto")}</Option>
                    <Option value="libmp3lame">{t("codecMP3")}</Option>
                    <Option value="aac">{t("codecAAC")}</Option>
                    <Option value="libvorbis">{t("codecVorbis")}</Option>
                    <Option value="flac">{t("codecFLAC")}</Option>
                    <Option value="libopus">{t("codecOpus")}</Option>
                  </Dropdown>
                </Field>

                <Field label={t("optAudioBitrate")}>
                  <Dropdown
                    value={settings.audioBitrate}
                    selectedOptions={[settings.audioBitrate]}
                    onOptionSelect={(_, d) =>
                      onChange({
                        audioBitrate:
                          d.optionValue as ConvertSettings["audioBitrate"],
                      })
                    }
                  >
                    {(
                      ["auto", "64k", "128k", "192k", "256k", "320k"] as const
                    ).map((b) => (
                      <Option key={b} value={b}>
                        {b === "auto" ? t("codecAuto") : b}
                      </Option>
                    ))}
                  </Dropdown>
                </Field>

                <Field label={t("optAudioSampleRate")}>
                  <Dropdown
                    value={settings.audioSampleRate}
                    selectedOptions={[settings.audioSampleRate]}
                    onOptionSelect={(_, d) =>
                      onChange({
                        audioSampleRate:
                          d.optionValue as ConvertSettings["audioSampleRate"],
                      })
                    }
                  >
                    <Option value="auto">{t("codecAuto")}</Option>
                    <Option value="22050">22050 Hz</Option>
                    <Option value="44100">44100 Hz</Option>
                    <Option value="48000">48000 Hz</Option>
                  </Dropdown>
                </Field>

                <Field label={t("optAudioChannels")}>
                  <Dropdown
                    value={settings.audioChannels}
                    selectedOptions={[settings.audioChannels]}
                    onOptionSelect={(_, d) =>
                      onChange({
                        audioChannels:
                          d.optionValue as ConvertSettings["audioChannels"],
                      })
                    }
                  >
                    <Option value="auto">{t("codecAuto")}</Option>
                    <Option value="1">{t("optAudioMono")}</Option>
                    <Option value="2">{t("optAudioStereo")}</Option>
                  </Dropdown>
                </Field>
              </>
            )}

            {/* ── Audio metadata ───────────────────────────────────── */}
            {isAudio && (
              <>
                <Divider />
                <Text className={styles.sectionLabel}>
                  {t("optMetadataSection")}
                </Text>

                <Checkbox
                  checked={settings.autoTitle}
                  onChange={(_, d) =>
                    onChange({ autoTitle: d.checked === true })
                  }
                  label={t("optMetadataAutoTitle")}
                />

                <div className={styles.metadataGrid}>
                  <Field label={t("optMetadataTitle")}>
                    <Input
                      value={settings.audioMetadata.title}
                      placeholder={t("optMetadataTitlePlaceholder")}
                      onChange={(_, d) => patchMeta({ title: d.value })}
                      disabled={settings.autoTitle}
                    />
                  </Field>
                  <Field label={t("optMetadataArtist")}>
                    <Input
                      value={settings.audioMetadata.artist}
                      placeholder={t("optMetadataArtistPlaceholder")}
                      onChange={(_, d) => patchMeta({ artist: d.value })}
                    />
                  </Field>
                  <Field label={t("optMetadataAlbum")}>
                    <Input
                      value={settings.audioMetadata.album}
                      placeholder={t("optMetadataAlbumPlaceholder")}
                      onChange={(_, d) => patchMeta({ album: d.value })}
                    />
                  </Field>
                  <Field label={t("optMetadataYear")}>
                    <Input
                      type="number"
                      value={settings.audioMetadata.year}
                      placeholder="2024"
                      onChange={(_, d) => patchMeta({ year: d.value })}
                    />
                  </Field>
                  <Field label={t("optMetadataTrack")}>
                    <Input
                      value={settings.audioMetadata.track}
                      placeholder="1"
                      onChange={(_, d) => patchMeta({ track: d.value })}
                    />
                  </Field>
                  <Field label={t("optMetadataGenre")}>
                    <Input
                      value={settings.audioMetadata.genre}
                      placeholder={t("optMetadataGenrePlaceholder")}
                      onChange={(_, d) => patchMeta({ genre: d.value })}
                    />
                  </Field>
                </div>

                {/* Cover art */}
                <Field label={t("optMetadataCoverArt")}>
                  <div className={styles.coverArtRow}>
                    <input
                      ref={coverArtInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      style={{ display: "none" }}
                      onChange={(e) => {
                        const file = e.target.files?.[0] ?? null;
                        patchMeta({ coverArt: file });
                      }}
                    />
                    <Button
                      icon={<Image20Regular />}
                      onClick={() => coverArtInputRef.current?.click()}
                      size="small"
                    >
                      {t("optMetadataCoverArtSelect")}
                    </Button>
                    {settings.audioMetadata.coverArt && (
                      <>
                        <Text className={styles.coverArtName}>
                          {settings.audioMetadata.coverArt.name}
                        </Text>
                        <Button
                          icon={<Dismiss12Regular />}
                          size="small"
                          appearance="subtle"
                          onClick={() => {
                            patchMeta({ coverArt: null });
                            if (coverArtInputRef.current)
                              coverArtInputRef.current.value = "";
                          }}
                        />
                      </>
                    )}
                  </div>
                </Field>
                <Text className={styles.hint}>
                  {t("optMetadataCoverArtHint")}
                </Text>
              </>
            )}
          </div>
        </AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}
