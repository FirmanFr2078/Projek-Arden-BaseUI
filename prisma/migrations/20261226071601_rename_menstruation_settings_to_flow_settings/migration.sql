/*
  Warnings:

  - You are about to drop the `tbl_menstruation_settings` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
DROP TABLE "tbl_menstruation_settings";

-- CreateTable
CREATE TABLE "tbl_flow_settings" (
    "id_setting" BIGSERIAL NOT NULL,
    "min_duration" INTEGER DEFAULT 5,
    "standard_duration" INTEGER DEFAULT 7,
    "max_duration" INTEGER DEFAULT 10,
    "over_limit" INTEGER DEFAULT 15,
    "reference_source" VARCHAR(20) NOT NULL DEFAULT 'syafii',

    CONSTRAINT "tbl_flow_settings_pkey" PRIMARY KEY ("id_setting")
);
