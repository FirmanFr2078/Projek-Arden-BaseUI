import type { MenstrualPhaseSettings, MenstrualReferenceSource } from "@/types/menstrual"

/**
 * Preset ambang durasi haid (hari) per referensi.
 *
 * "custom" SENGAJA tidak ada di sini — artinya "pakai angka yang
 * diisi admin sendiri", bukan preset tetap. Lihat
 * engine/menstrual-engine.ts untuk cara pakainya saat validasi.
 *
 * Sumber (dicek manual, bukan dari mazhab yang kami tentukan sendiri):
 * - Syafi'i: umum 6-7 hari, maksimal 15 hari 15 malam — lewat itu
 *   dihukumi istihadhah.
 * - Hanafi: maksimal 10 hari 10 malam.
 * - Maliki: maksimal 15 hari (untuk yang bukan mu'tadah).
 * - Medis (FIGO 2018 / kriteria Fraser): durasi normal ≤8 hari,
 *   lebih dari itu disebut "prolonged menses".
 *
 * Ini titik awal, BUKAN fatwa/rujukan final. Admin tetap bebas pilih
 * "custom" dan isi angka sendiri sesuai kebijakan institusi.
 */
export const MENSTRUAL_REFERENCE_PRESETS: Readonly<
  Record<
    Exclude<MenstrualReferenceSource, "custom">,
    Pick<
      MenstrualPhaseSettings,
      "minDuration" | "standardDuration" | "maxDuration" | "overLimit"
    > & { label: string; description: string }
  >
> = {
  syafii: {
    label: "Mazhab Syafi'i",
    description: "Umum 6-7 hari, maksimal 15 hari (lewat ini = istihadhah).",
    minDuration: 1,
    standardDuration: 7,
    maxDuration: 10,
    overLimit: 15,
  },
  hanafi: {
    label: "Mazhab Hanafi",
    description: "Maksimal 10 hari (hari ke-11 dst. = istihadhah).",
    minDuration: 3,
    standardDuration: 7,
    maxDuration: 8,
    overLimit: 10,
  },
  maliki: {
    label: "Mazhab Maliki",
    description: "Maksimal 15 hari untuk yang bukan mu'tadah.",
    minDuration: 1,
    standardDuration: 7,
    maxDuration: 12,
    overLimit: 15,
  },
  medis: {
    label: "Keilmuan Dokter",
    description: "Standar FIGO 2018: normal ≤8 hari, lebih dari itu prolonged menses.",
    minDuration: 4,
    standardDuration: 7,
    maxDuration: 8,
    overLimit: 10,
  },
}