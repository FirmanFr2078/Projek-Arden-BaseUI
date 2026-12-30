/*
  Warnings:

  - You are about to drop the `tbl_prayers` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "IntegrationSource" AS ENUM ('AUTO', 'MANUAL_CORRECTION');

-- DropTable
DROP TABLE "tbl_prayers";

-- CreateTable
CREATE TABLE "tbl_integration_cache" (
    "id_cache" BIGSERIAL NOT NULL,
    "date" DATE NOT NULL,
    "fajr" VARCHAR(5) NOT NULL,
    "dhuhr" VARCHAR(5) NOT NULL,
    "asr" VARCHAR(5) NOT NULL,
    "maghrib" VARCHAR(5) NOT NULL,
    "isha" VARCHAR(5) NOT NULL,
    "source" "IntegrationSource" NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tbl_integration_cache_pkey" PRIMARY KEY ("id_cache")
);

-- CreateTable
CREATE TABLE "tbl_integration_settings" (
    "id_setting" INTEGER NOT NULL DEFAULT 1,
    "is_sync_active" BOOLEAN NOT NULL DEFAULT true,
    "primary_url" VARCHAR(255) NOT NULL DEFAULT 'https://api.aladhan.com',
    "backup_url" VARCHAR(255),

    CONSTRAINT "tbl_integration_settings_pkey" PRIMARY KEY ("id_setting")
);

-- CreateIndex
CREATE INDEX "tbl_integration_cache_date_created_at_idx" ON "tbl_integration_cache"("date", "created_at");
