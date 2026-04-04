export default {
  appName: "KRNL Convert",
  tagline:
    "高速でプライベートなファイル変換 — 画像・動画・音声 — すべてブラウザで",

  themeLight: "ライトモード",
  themeDark: "ダークモード",

  // Drop zone
  dropzoneTitle: "ここにファイルをドロップ",
  dropzoneSubtitle: "またはクリックして参照",
  dropzoneFormats:
    "画像 · PDF · APNG · 動画 (MP4, WebM, MOV…) · 音声 (MP3, WAV, FLAC…)",
  dropzoneActive: "離してファイルを追加",

  // Format selector
  convertTo: "変換先",
  categoryImage: "画像",
  categoryAnimated: "アニメーション",
  categoryVideo: "動画",
  categoryAudio: "音声",

  // Advanced options — shared
  advancedOptions: "詳細オプション",

  // Image options
  optQuality: "品質",
  optQualityHint: "JPEG および WebP 出力に適用されます",
  optPngCompression: "PNG 圧縮",
  optPngFast: "高速",
  optPngDefault: "デフォルト",
  optPngBest: "最高（低速）",
  optResize: "リサイズ",
  optWidth: "幅 (px)",
  optHeight: "高さ (px)",
  optMaintainAspect: "アスペクト比を維持",
  optGrayscale: "グレースケールに変換",

  // SVG options
  optSvgSection: "SVG オプション",
  optSvgScale: "レンダリングスケール",
  optSvgScaleHint:
    "SVG のネイティブサイズに掛け合わせます。上の幅/高さを指定すると上書きされます。",
  optSvgScaleNative: "ネイティブ",

  // PDF options
  optPdfSection: "PDF オプション",
  optPdfDpi: "レンダリング DPI",
  optPdfPageRange: "ページ範囲",
  optPdfRangeAll: "すべてのページ",
  optPdfRangeFirst: "最初のページのみ",
  optPdfRangeCustom: "カスタム（例：1-3,5）",
  optPdfRangeCustomPlaceholder: "1-3,5,7",

  // Animated options
  optAnimatedSection: "アニメーションオプション",
  optGifSection: "GIF オプション",
  optGifMaxColors: "最大色数",
  optGifDither: "ディザリング",
  ditherBayer: "Bayer（規則的）",
  ditherFloydSteinberg: "Floyd-Steinberg",
  ditherSierra: "Sierra",
  ditherNone: "なし",

  // Video options
  optVideoSection: "動画オプション",
  optVideoCodec: "動画コーデック",
  optVideoBitrate: "動画ビットレート",
  optVideoResolution: "解像度",
  optVideoFrameRate: "フレームレート",
  optVideoNoAudio: "音声トラックを削除",
  optVideoResKeep: "オリジナルを維持",

  // Audio options
  optAudioSection: "音声オプション",
  optAudioCodec: "音声コーデック",
  optAudioBitrate: "音声ビットレート",
  optAudioSampleRate: "サンプルレート",
  optAudioChannels: "チャンネル",
  optAudioMono: "モノラル",
  optAudioStereo: "ステレオ",

  // Audio metadata
  optMetadataSection: "メタデータ",
  optMetadataAutoTitle: "ファイル名からタイトルを自動入力",
  optMetadataTitle: "タイトル",
  optMetadataTitlePlaceholder: "曲名",
  optMetadataArtist: "アーティスト",
  optMetadataArtistPlaceholder: "アーティスト名",
  optMetadataAlbum: "アルバム",
  optMetadataAlbumPlaceholder: "アルバム名",
  optMetadataYear: "年",
  optMetadataTrack: "トラック番号",
  optMetadataGenre: "ジャンル",
  optMetadataGenrePlaceholder: "例：ロック、ポップ、ジャズ",
  optMetadataCoverArt: "カバーアート",
  optMetadataCoverArtSelect: "画像を選択",
  optMetadataCoverArtHint:
    "アルバムアートとして画像を埋め込みます。JPEG、PNG、WebP に対応。",

  // Codec labels
  codecAuto: "自動（推奨）",
  codecH264: "H.264",
  codecH265: "H.265 (HEVC)",
  codecVP9: "VP9",
  codecAV1: "AV1",
  codecMP3: "MP3 (LAME)",
  codecAAC: "AAC",
  codecVorbis: "Vorbis",
  codecFLAC: "FLAC",
  codecOpus: "Opus",

  // Input format override
  inputFormatGlobal: "入力形式",
  inputFormatLabel: "形式指定：",
  inputFormatAuto: "自動検出",
  inputFormatOther: "その他",

  // File list
  filesSelected: "{n} 個のファイルを選択",
  clearAll: "すべてクリア",

  // Status
  statusPending: "待機中",
  statusConverting: "変換中…",
  statusDone: "完了",
  statusError: "エラー",

  // Actions
  convertAll: "すべて変換",
  downloadAll: "すべてダウンロード (ZIP)",
  download: "ダウンロード",
  remove: "削除",

  // Engine states
  wasmLoading: "画像エンジンを読み込み中…",
  wasmError:
    "画像エンジンが利用できません。先に `pnpm build:wasm` を実行してください。",
  ffmpegLoading: "FFmpeg を読み込み中…",
  ffmpegLoadingHint: "初回読み込みに少し時間がかかる場合があります（約 8 MB）",
  ffmpegError: "FFmpeg の読み込みに失敗しました",
  ffmpegReady: "FFmpeg 準備完了",

  // Errors
  errorUnsupportedFile: "サポートされていないファイル形式",
  errorConversion: "変換に失敗しました",
  errorPdfLoad: "PDF の読み込みに失敗しました",
  errorImageToVideo: "画像から動画への変換はサポートされていません",

  // Misc
  noFiles: "ファイルがまだ追加されていません",
  privacy:
    "すべての処理はブラウザ内で行われます — データはアップロードされません。",
} as const;
