export const QR_SHAPES = [
  "square",
  "circle",
] as const

export type QRShape = (typeof QR_SHAPES)[number]

export const QR_DOT_TYPES = [
  "square",
  "dots",
  "rounded",
  "extra-rounded",
  "classy",
  "classy-rounded",
] as const

export type QRDotType = (typeof QR_DOT_TYPES)[number]

export const QR_ERROR_LEVELS = [
  "L",
  "M",
  "Q",
  "H",
] as const

export type QRErrorCorrectionLevel =
  (typeof QR_ERROR_LEVELS)[number]

export const QR_CORNER_SQUARE_TYPES = [
  "square",
  "dot",
  "extra-rounded",
  "rounded",
  "classy",
  "classy-rounded",
] as const

export type QRCornerSquareType =
  (typeof QR_CORNER_SQUARE_TYPES)[number]

export const QR_CORNER_DOT_TYPES = [
  "square",
  "dot",
] as const

export type QRCornerDotType =
  (typeof QR_CORNER_DOT_TYPES)[number]

export type QRSettings = {
  qrShape: QRShape
  qrColor: string
  bgColor: string
  isBgTransparent: boolean
  qrPattern: QRDotType
  errorLevel: QRErrorCorrectionLevel
  cornerSquare: QRCornerSquareType
  cornerSquareColor: string
  cornerDot: QRCornerDotType
  cornerDotColor: string
  mainDotColor: string
  isCustomColor: boolean
  qrIcon: string
  imageSize: number
  iconMargin: number
  hideDotsBg: boolean
}

export type QRSettingsResponse = {
  settings: QRSettings
  canManage: boolean
}

export type QRRenderSize = {
  width: number
  height: number
}

export const DEFAULT_QR_SETTINGS: QRSettings = {
  qrShape: "square",
  qrColor: "#000000",
  bgColor: "#ffffff",
  isBgTransparent: true,
  qrPattern: "square",
  errorLevel: "Q",
  cornerSquare: "square",
  cornerSquareColor: "#000000",
  cornerDot: "square",
  cornerDotColor: "#000000",
  mainDotColor: "#000000",
  isCustomColor: false,
  qrIcon: "",
  imageSize: 0.4,
  iconMargin: 5,
  hideDotsBg: true,
}