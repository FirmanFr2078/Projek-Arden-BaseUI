import { normalizeQrSettings } from "@/engine/qr-engine";
import { ActivityService } from "@/database/activity.service";
import { prisma } from "@/lib/prisma";
import type { AuthenticatedUser } from "@/types/auth";
import type {
  QRCornerDotType,
  QRCornerSquareType,
  QRDotType,
  QRErrorCorrectionLevel,
  QRShape,
  QRSettings,
} from "@/types/qr";

type QrRow = {
  id_setting: number;
  qr_shape: string;
  qr_color: string;
  bg_color: string;
  is_bg_transparent: boolean;
  qr_pattern: string;
  error_level: string;
  corner_square: string;
  corner_square_color: string;
  corner_dot: string;
  corner_dot_color: string;
  main_dot_color: string;
  is_custom_color: boolean;
  qr_icon: string | null;
  image_size: number;
  icon_margin: number;
  hide_dots_bg: boolean;
};

function toQrSettings(row: QrRow): QRSettings {
  return normalizeQrSettings({
    qrShape: row.qr_shape as QRShape,
    qrColor: row.qr_color,
    bgColor: row.bg_color,
    isBgTransparent: row.is_bg_transparent,
    qrPattern: row.qr_pattern as QRDotType,
    errorLevel: row.error_level as QRErrorCorrectionLevel,
    cornerSquare: row.corner_square as QRCornerSquareType,
    cornerSquareColor: row.corner_square_color,
    cornerDot: row.corner_dot as QRCornerDotType,
    cornerDotColor: row.corner_dot_color,
    mainDotColor: row.main_dot_color,
    isCustomColor: row.is_custom_color,
    qrIcon: row.qr_icon ?? "",
    imageSize: row.image_size,
    iconMargin: row.icon_margin,
    hideDotsBg: row.hide_dots_bg,
  });
}

export class QrService {
  static async getSettings(): Promise<QRSettings> {
    const row = await prisma.tbl_qr_generator.upsert({
      where: {
        id_setting: 1,
      },
      update: {},
      create: {
        id_setting: 1,
      },
    });

    return toQrSettings(row);
  }

  static async updateSettings(
    user: AuthenticatedUser,
    raw: unknown,
  ): Promise<QRSettings> {
    const nextSettings = normalizeQrSettings(raw);

    return prisma.$transaction(async (database) => {
      const previousRow = await database.tbl_qr_generator.upsert({
        where: {
          id_setting: 1,
        },
        update: {},
        create: {
          id_setting: 1,
        },
      });

      const updatedRow = await database.tbl_qr_generator.update({
        where: {
          id_setting: 1,
        },
        data: {
          qr_shape: nextSettings.qrShape,
          qr_color: nextSettings.qrColor,
          bg_color: nextSettings.bgColor,
          is_bg_transparent: nextSettings.isBgTransparent,
          qr_pattern: nextSettings.qrPattern,
          error_level: nextSettings.errorLevel,
          corner_square: nextSettings.cornerSquare,
          corner_square_color: nextSettings.cornerSquareColor,
          corner_dot: nextSettings.cornerDot,
          corner_dot_color: nextSettings.cornerDotColor,
          main_dot_color: nextSettings.mainDotColor,
          is_custom_color: nextSettings.isCustomColor,
          qr_icon: nextSettings.qrIcon || null,
          image_size: nextSettings.imageSize,
          icon_margin: nextSettings.iconMargin,
          hide_dots_bg: nextSettings.hideDotsBg,
        },
      });

      await ActivityService.create(
        {
          actor: {
            type: "USER",
            id: user.id,
            name: user.name,
            role: user.role,
          },
          category: "GLOBALS",
          scope: "globals.qr",
          action: "qr.settings-updated",
          outcome: "SUCCESS",
          targetType: "qr_generator",
          targetId: "1",
          summary: "Pengaturan QR Generator diperbarui.",
          details: {
            before: toSafeSettings(previousRow),
            after: toSafeSettings(updatedRow),
          },
        },
        database,
      );

      return toQrSettings(updatedRow);
    });
  }
}

function toSafeSettings(row: QrRow) {
  return {
    qrShape: row.qr_shape,
    qrColor: row.qr_color,
    bgColor: row.bg_color,
    isBgTransparent: row.is_bg_transparent,
    qrPattern: row.qr_pattern,
    errorLevel: row.error_level,
    cornerSquare: row.corner_square,
    cornerSquareColor: row.corner_square_color,
    cornerDot: row.corner_dot,
    cornerDotColor: row.corner_dot_color,
    mainDotColor: row.main_dot_color,
    isCustomColor: row.is_custom_color,
    hasQrIcon: Boolean(row.qr_icon),
    imageSize: row.image_size,
    iconMargin: row.icon_margin,
    hideDotsBg: row.hide_dots_bg,
  };
}
