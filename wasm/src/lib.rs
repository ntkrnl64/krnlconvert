use image::{
    DynamicImage, ImageFormat, ImageReader,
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
    /// Scale multiplier for SVG rasterization when no explicit width/height is set.
    /// Default: 1.0 (native SVG size). Values like 2.0 double the output dimensions.
    pub svg_scale: f32,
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
            svg_scale: 1.0,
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
    let reader = ImageReader::new(Cursor::new(input_data))
        .with_guessed_format()
        .map_err(|e| JsValue::from_str(&e.to_string()))?;

    let mut img = reader
        .decode()
        .map_err(|e| JsValue::from_str(&e.to_string()))?;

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

    encode_image(img, output_format, options)
}

/// Rasterize an SVG file and convert it to a raster image format.
///
/// The SVG is rendered directly at the target resolution (width/height from
/// options), avoiding quality loss from an intermediate resize step.
#[wasm_bindgen]
pub fn convert_svg(
    input_data: &[u8],
    output_format: &str,
    options: &ConvertOptions,
) -> Result<Vec<u8>, JsValue> {
    use resvg::{tiny_skia, usvg};

    let opt = usvg::Options::default();
    let tree =
        usvg::Tree::from_data(input_data, &opt).map_err(|e| JsValue::from_str(&e.to_string()))?;

    let svg_size = tree.size().to_int_size();
    let (target_w, target_h) = if options.width != 0 || options.height != 0 {
        // Explicit pixel dimensions take precedence
        calc_dimensions(
            svg_size.width(),
            svg_size.height(),
            options.width,
            options.height,
            options.maintain_aspect,
        )
    } else {
        // No explicit dimensions: apply scale multiplier to native SVG size
        let scale = if options.svg_scale > 0.0 {
            options.svg_scale
        } else {
            1.0
        };
        (
            ((svg_size.width() as f32 * scale).round() as u32).max(1),
            ((svg_size.height() as f32 * scale).round() as u32).max(1),
        )
    };

    let scale_x = target_w as f32 / svg_size.width() as f32;
    let scale_y = target_h as f32 / svg_size.height() as f32;
    let transform = tiny_skia::Transform::from_scale(scale_x, scale_y);

    let mut pixmap = tiny_skia::Pixmap::new(target_w, target_h)
        .ok_or_else(|| JsValue::from_str("Failed to allocate pixmap for SVG"))?;

    resvg::render(&tree, transform, &mut pixmap.as_mut());

    let rgba_data = pixmap.take();
    let img_buf = image::RgbaImage::from_raw(target_w, target_h, rgba_data)
        .ok_or_else(|| JsValue::from_str("Failed to create image from SVG pixmap"))?;
    let mut img = DynamicImage::ImageRgba8(img_buf);

    if options.grayscale {
        img = img.grayscale();
    }

    encode_image(img, output_format, options)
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

/// Create a ZIP archive from multiple files.
///
/// `names` is a JS array of file-name strings, `data_arrays` is a JS array
/// of `Uint8Array` blobs – one per file.  Returns the ZIP bytes.
#[wasm_bindgen]
pub fn create_zip(names: &js_sys::Array, data_arrays: &js_sys::Array) -> Result<Vec<u8>, JsValue> {
    use std::io::Write;
    use zip::write::{SimpleFileOptions, ZipWriter};

    let len = names.length();
    if len != data_arrays.length() {
        return Err(JsValue::from_str(
            "names and data arrays must have the same length",
        ));
    }

    let buf: Vec<u8> = Vec::new();
    let mut writer = ZipWriter::new(Cursor::new(buf));
    let options = SimpleFileOptions::default().compression_method(zip::CompressionMethod::Deflated);

    for i in 0..len {
        let name = names
            .get(i)
            .as_string()
            .ok_or_else(|| JsValue::from_str("file name must be a string"))?;
        let data = js_sys::Uint8Array::new(&data_arrays.get(i));
        let bytes = data.to_vec();

        writer
            .start_file(&name, options)
            .map_err(|e| JsValue::from_str(&e.to_string()))?;
        writer
            .write_all(&bytes)
            .map_err(|e| JsValue::from_str(&e.to_string()))?;
    }

    let cursor = writer
        .finish()
        .map_err(|e| JsValue::from_str(&e.to_string()))?;

    Ok(cursor.into_inner())
}

// ── Helpers ──────────────────────────────────────────────────────────────────

fn encode_image(
    img: DynamicImage,
    output_format: &str,
    options: &ConvertOptions,
) -> Result<Vec<u8>, JsValue> {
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
