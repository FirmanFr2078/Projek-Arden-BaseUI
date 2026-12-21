import { DataError } from "@/lib/data-error"
import {
  DEFAULT_QR_SETTINGS,
  QR_CORNER_DOT_TYPES,
  QR_CORNER_SQUARE_TYPES,
  QR_DOT_TYPES,
  QR_ERROR_LEVELS,
  QR_SHAPES,
  type QRCornerDotType,
  type QRCornerSquareType,
  type QRDotType,
  type QRErrorCorrectionLevel,
  type QRRenderSize,
  type QRShape,
  type QRSettings,
} from "@/types/qr"

const HEX_COLOR_PATTERN = /^#[0-9a-f]{6}$/i

export function isHexColor(value: unknown): value is string {
  return (
    typeof value === "string" &&
    HEX_COLOR_PATTERN.test(value.trim())
  )
}

export function normalizeHexColor(
  value: unknown,
  fallback: string,
): string {
  if (!isHexColor(value)) {
    return fallback
  }

  return value.trim().toUpperCase()
}

function readString(
  input: Record<string, unknown>,
  key: string,
  fallback: string,
): string {
  const value = input[key]

  return typeof value === "string"
    ? value.trim()
    : fallback
}

function readBoolean(
  input: Record<string, unknown>,
  key: string,
  fallback: boolean,
): boolean {
  const value = input[key]

  return typeof value === "boolean" ? value : fallback
}

function readNumber(
  input: Record<string, unknown>,
  key: string,
  fallback: number,
): number {
  const value = input[key]

  if (typeof value === "number" && Number.isFinite(value)) {
    return value
  }

  return fallback
}

function includesValue<T extends readonly string[]>(
  values: T,
  value: string,
): value is T[number] {
  return values.includes(value)
}

export function normalizeQrSettings(
  raw: unknown,
): QRSettings {
  if (
    typeof raw !== "object" ||
    raw === null ||
    Array.isArray(raw)
  ) {
    throw new DataError(
      "VALIDATION_FAILED",
      "Pengaturan QR tidak valid.",
    )
  }

  const input = raw as Record<string, unknown>

  const qrShapeValue = readString(
    input,
    "qrShape",
    DEFAULT_QR_SETTINGS.qrShape,
  )

  const qrPatternValue = readString(
    input,
    "qrPattern",
    DEFAULT_QR_SETTINGS.qrPattern,
  )

  const errorLevelValue = readString(
    input,
    "errorLevel",
    DEFAULT_QR_SETTINGS.errorLevel,
  )

  const cornerSquareValue = readString(
    input,
    "cornerSquare",
    DEFAULT_QR_SETTINGS.cornerSquare,
  )

  const cornerDotValue = readString(
    input,
    "cornerDot",
    DEFAULT_QR_SETTINGS.cornerDot,
  )

  const errors: Record<string, string> = {}

  if (!includesValue(QR_SHAPES, qrShapeValue)) {
    errors.qrShape = "Bentuk QR tidak valid."
  }

  if (!includesValue(QR_DOT_TYPES, qrPatternValue)) {
    errors.qrPattern = "Pola titik QR tidak valid."
  }

  if (!includesValue(QR_ERROR_LEVELS, errorLevelValue)) {
    errors.errorLevel = "Error correction QR tidak valid."
  }

  if (
    !includesValue(
      QR_CORNER_SQUARE_TYPES,
      cornerSquareValue,
    )
  ) {
    errors.cornerSquare = "Outer eye QR tidak valid."
  }

  if (
    !includesValue(
      QR_CORNER_DOT_TYPES,
      cornerDotValue,
    )
  ) {
    errors.cornerDot = "Inner pupil QR tidak valid."
  }

  const qrColor = normalizeHexColor(
    input.qrColor,
    DEFAULT_QR_SETTINGS.qrColor,
  )

  const bgColor = normalizeHexColor(
    input.bgColor,
    DEFAULT_QR_SETTINGS.bgColor,
  )

  const cornerSquareColor = normalizeHexColor(
    input.cornerSquareColor,
    qrColor,
  )

  const cornerDotColor = normalizeHexColor(
    input.cornerDotColor,
    qrColor,
  )

  const mainDotColor = normalizeHexColor(
    input.mainDotColor,
    qrColor,
  )

  const qrIcon = readString(
    input,
    "qrIcon",
    DEFAULT_QR_SETTINGS.qrIcon,
  )

  const imageSize = readNumber(
    input,
    "imageSize",
    DEFAULT_QR_SETTINGS.imageSize,
  )

  const iconMargin = readNumber(
    input,
    "iconMargin",
    DEFAULT_QR_SETTINGS.iconMargin,
  )

  if (imageSize < 0.1 || imageSize > 0.7) {
    errors.imageSize =
      "Ukuran logo QR harus berada antara 0.1 sampai 0.7."
  }

  if (iconMargin < 0 || iconMargin > 30) {
    errors.iconMargin =
      "Margin logo QR harus berada antara 0 sampai 30."
  }

  if (Object.keys(errors).length > 0) {
    throw new DataError(
      "VALIDATION_FAILED",
      "Pengaturan QR tidak valid.",
      errors,
    )
  }

  const isCustomColor = readBoolean(
    input,
    "isCustomColor",
    DEFAULT_QR_SETTINGS.isCustomColor,
  )

  const hideDotsBg = readBoolean(
    input,
    "hideDotsBg",
    DEFAULT_QR_SETTINGS.hideDotsBg,
  )

  const isBgTransparent = readBoolean(
    input,
    "isBgTransparent",
    DEFAULT_QR_SETTINGS.isBgTransparent,
  )

  const settings: QRSettings = {
    qrShape: qrShapeValue as QRShape,
    qrColor,
    bgColor,
    isBgTransparent,
    qrPattern: qrPatternValue as QRDotType,
    errorLevel:
      errorLevelValue as QRErrorCorrectionLevel,
    cornerSquare:
      cornerSquareValue as QRCornerSquareType,
    cornerSquareColor: isCustomColor
      ? cornerSquareColor
      : qrColor,
    cornerDot:
      cornerDotValue as QRCornerDotType,
    cornerDotColor: isCustomColor
      ? cornerDotColor
      : qrColor,
    mainDotColor: isCustomColor
      ? mainDotColor
      : qrColor,
    isCustomColor,
    qrIcon,
    imageSize,
    iconMargin,
    hideDotsBg,
  }

  return settings
}

export function buildQrRendererOptions(
  payload: string,
  settings: QRSettings,
  size: QRRenderSize,
) {
  const cleanPayload = payload.trim()

  if (!cleanPayload) {
    throw new DataError(
      "VALIDATION_FAILED",
      "Payload QR tidak boleh kosong.",
    )
  }

  return {
    width: size.width,
    height: size.height,
    type: "svg" as const,
    shape: settings.qrShape,
    data: cleanPayload,
    image: settings.qrIcon || undefined,
    qrOptions: {
      errorCorrectionLevel: settings.errorLevel,
    },
    dotsOptions: {
      color: settings.mainDotColor,
      type: settings.qrPattern,
    },
    backgroundOptions: {
      color: settings.isBgTransparent
        ? "transparent"
        : settings.bgColor,
    },
    cornersSquareOptions: {
      color: settings.cornerSquareColor,
      type: settings.cornerSquare,
    },
    cornersDotOptions: {
      color: settings.cornerDotColor,
      type: settings.cornerDot,
    },
    imageOptions: {
      crossOrigin: "anonymous",
      imageSize: settings.imageSize,
      margin: settings.iconMargin,
      hideBackgroundDots: settings.hideDotsBg,
      saveAsBlob: true,
    },
  }
}