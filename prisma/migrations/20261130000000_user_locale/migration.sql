-- Ajout de la préférence de langue utilisateur (fr / en) pour l'interface, les PDF et les courriels.
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "locale" TEXT NOT NULL DEFAULT 'fr';
