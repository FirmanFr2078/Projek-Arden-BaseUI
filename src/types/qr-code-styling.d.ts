declare module "qr-code-styling" {
  type QRCodeStylingOptions = {
    width?: number
    height?: number
    type?: "canvas" | "svg"
    shape?: string
    data?: string
    image?: string
    qrOptions?: {
      errorCorrectionLevel?: string
    }
    dotsOptions?: {
      color?: string
      type?: string
    }
    backgroundOptions?: {
      color?: string
    }
    cornersSquareOptions?: {
      color?: string
      type?: string
    }
    cornersDotOptions?: {
      color?: string
      type?: string
    }
    imageOptions?: {
      crossOrigin?: string
      imageSize?: number
      margin?: number
      hideBackgroundDots?: boolean
      saveAsBlob?: boolean
    }
  }

  type QRCodeStylingDownloadOptions = {
    name: string
    extension: "png" | "svg" | "jpeg" | "webp"
  }

  export default class QRCodeStyling {
    constructor(options?: QRCodeStylingOptions)

    append(container: HTMLElement): void

    update(options: QRCodeStylingOptions): void

    download(options: QRCodeStylingDownloadOptions): Promise<void>

    getRawData(
      extension: "png" | "svg" | "jpeg" | "webp",
    ): Promise<Blob | null>
  }
}