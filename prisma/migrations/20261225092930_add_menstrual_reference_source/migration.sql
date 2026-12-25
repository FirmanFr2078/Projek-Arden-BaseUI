-- AlterTable
ALTER TABLE "tbl_menstruation_settings" ADD COLUMN     "reference_source" VARCHAR(20) NOT NULL DEFAULT 'syafii',
ALTER COLUMN "over_limit" SET DEFAULT 15;
