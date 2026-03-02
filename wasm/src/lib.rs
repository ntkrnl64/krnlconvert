use image::{
    ImageFormat, ImageReader,
    codecs::{
        jpeg::JpegEncoder,
        png::{CompressionType, FilterType, PngEncoder},
    },
    imageops,
};
use std::io::Cursor;
use wasm_bindgen::prelude::*;

/// Install panic hook for better error messages in the browser console.
#[wasm_bindgen(start)]
pub fn init_panic_hook() {
    console_error_panic_hook::set_once();
}

/// Conversion options passed from JavaScript.
#[wasm_bindgen]
pub struct ConvertOptions {
    /// Output quality for lossy formats (1–100). Default: 85.
    pub quality: u8,
    /// Target width in pixels. 0 = keep original.
    pub width: u32,
    /// Target height in pixels. 0 = keep original.
    pub height: u32,
    /// Whether to maintain the original aspect ratio when resizing.
    pub maintain_aspect: bool,
    /// Convert to grayscale before encoding.
    pub grayscale: bool,
    /// PNG compression level: 0 = fast, 1 = default, 2 = best.
    pub png_compression: u8,
}

#[wasm_bindgen]
impl ConvertOptions {
    #[wasm_bindgen(constructor)]
    pub fn new() -> Self {
        ConvertOptions {
            quality: 85,
            width: 0,
            height: 0,
            maintain_aspect: true,
            grayscale: false,
            png_compression: 1,
        }
    }
}

impl Default for ConvertOptions {
    fn default() -> Self {
        Self::new()
    }
}

/// Convert raw image bytes to a different format, applying the given options.
///
/// Returns the encoded output bytes or a JS error string on failure.
#[wasm_bindgen]
pub fn convert_image(
    input_data: &[u8],
    output_format: &str,
    options: &ConvertOptions,
) -> Result<Vec<u8>, JsValue> {
    // ── Decode ──────────────────────────────────────────────────────────────
    let reader = ImageReader::new(Cursor::new(input_data))
        .with_guessed_format()
        .map_err(|e| JsValue::from_str(&e.to_string()))?;

    let mut img = reader
        .decode()
        .map_err(|e| JsValue::from_str(&e.to_string()))?;

    // ── Transforms ──────────────────────────────────────────────────────────
    if options.grayscale {
        img = img.grayscale();
    }

    let (orig_w, orig_h) = (img.width(), img.height());
    if options.width != 0 || options.height != 0 {
        let (new_w, new_h) = calc_dimensions(
            orig_w,
            orig_h,
            options.width,
            options.height,
            options.maintain_aspect,
        );
        img = img.resize(new_w, new_h, imageops::FilterType::Lanczos3);
    }

    // ── Encode ───────────────────────────────────────────────────────────────
    let mut buf: Vec<u8> = Vec::new();
    let mut cursor = Cursor::new(&mut buf);

    match output_format.to_lowercase().as_str() {
        "jpeg" | "jpg" => {
            let rgb = img.to_rgb8();
            let mut encoder = JpegEncoder::new_with_quality(&mut cursor, options.quality);
            encoder
                .encode(
                    rgb.as_raw(),
                    rgb.width(),
                    rgb.height(),
                    image::ColorType::Rgb8.into(),
                )
                .map_err(|e| JsValue::from_str(&e.to_string()))?;
        }
        "png" => {
            let compression = match options.png_compression {
                0 => CompressionType::Fast,
                2 => CompressionType::Best,
                _ => CompressionType::Default,
            };
            let encoder =
                PngEncoder::new_with_quality(&mut cursor, compression, FilterType::Adaptive);
            img.write_with_encoder(encoder)
                .map_err(|e| JsValue::from_str(&e.to_string()))?;
        }
        "webp" => {
            img.write_to(&mut cursor, ImageFormat::WebP)
                .map_err(|e| JsValue::from_str(&e.to_string()))?;
        }
        "bmp" => {
            img.write_to(&mut cursor, ImageFormat::Bmp)
                .map_err(|e| JsValue::from_str(&e.to_string()))?;
        }
        "gif" => {
            img.write_to(&mut cursor, ImageFormat::Gif)
                .map_err(|e| JsValue::from_str(&e.to_string()))?;
        }
        "ico" => {
            img.write_to(&mut cursor, ImageFormat::Ico)
                .map_err(|e| JsValue::from_str(&e.to_string()))?;
        }
        unknown => {
            return Err(JsValue::from_str(&format!(
                "Unsupported output format: {unknown}"
            )));
        }
    }

    Ok(buf)
}

/// Return basic image metadata as a JSON string:
/// `{ "width": N, "height": N, "format": "PNG", "color": "Rgba8" }`
#[wasm_bindgen]
pub fn get_image_info(input_data: &[u8]) -> Result<String, JsValue> {
    let reader = ImageReader::new(Cursor::new(input_data))
        .with_guessed_format()
        .map_err(|e| JsValue::from_str(&e.to_string()))?;

    let fmt = reader
        .format()
        .map(|f| format!("{f:?}"))
        .unwrap_or_else(|| "Unknown".to_string());

    let img = reader
        .decode()
        .map_err(|e| JsValue::from_str(&e.to_string()))?;

    Ok(format!(
        r#"{{"width":{},"height":{},"format":"{}","color":"{:?}"}}"#,
        img.width(),
        img.height(),
        fmt,
        img.color(),
    ))
}

// ── Helpers ──────────────────────────────────────────────────────────────────

fn calc_dimensions(
    orig_w: u32,
    orig_h: u32,
    target_w: u32,
    target_h: u32,
    maintain_aspect: bool,
) -> (u32, u32) {
    match (target_w, target_h) {
        (0, 0) => (orig_w, orig_h),
        (w, 0) => {
            if maintain_aspect {
                let h = (orig_h as f64 * w as f64 / orig_w as f64).round() as u32;
                (w, h.max(1))
            } else {
                (w, orig_h)
            }
        }
        (0, h) => {
            if maintain_aspect {
                let w = (orig_w as f64 * h as f64 / orig_h as f64).round() as u32;
                (w.max(1), h)
            } else {
                (orig_w, h)
            }
        }
        (w, h) => {
            if maintain_aspect {
                let scale = (w as f64 / orig_w as f64).min(h as f64 / orig_h as f64);
                (
                    (orig_w as f64 * scale).round() as u32,
                    (orig_h as f64 * scale).round() as u32,
                )
            } else {
                (w, h)
            }
        }
    }
}
