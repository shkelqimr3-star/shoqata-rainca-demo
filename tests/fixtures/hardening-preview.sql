-- Run only against the dedicated synthetic database after the snapshot import.
INSERT INTO "Member" (id, name, surname, city, notes, status, "isPublic", "updatedAt") VALUES
  ('qa-archive', 'Prove', 'Arkivuar', 'Lagje E Brendshme', 'V2_PROFILE:102:2:BASE', 'ARCHIVED', false, now()),
  ('qa-public-overlay', 'Prove', 'Publike', 'Lagje E Brendshme', 'V2_PROFILE:101:1:BASE', 'APPROVED', false, now()),
  ('qa-legacy-member', 'Prove', 'RegjisterVjeter', null, 'legacy-test', 'APPROVED', false, now())
ON CONFLICT (id) DO NOTHING;

INSERT INTO "FinancialReport" (id, year, title, income, expenses, categories, "pdfBytes", "isPublished", "updatedAt") VALUES
  ('qa-published', 2025, 'Raporti Sintetik Publik', 10, 5, '[]', convert_to('%PDF-1.4 fixture only', 'UTF8'), true, now()),
  ('qa-private', 2025, 'Raporti Sintetik Privat', 10, 5, '[]', convert_to('%PDF-1.4 fixture only', 'UTF8'), false, now())
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS v2_uploads (
  id text PRIMARY KEY, filename text NOT NULL, mime_type text NOT NULL, file_bytes bytea NOT NULL,
  file_size integer NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS v2_documents (
  id text PRIMARY KEY, title text NOT NULL, description text, category text NOT NULL, year integer,
  file_url text NOT NULL, published boolean NOT NULL DEFAULT true, sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO v2_uploads(id, filename, mime_type, file_bytes, file_size) VALUES
  ('10000000-0000-4000-8000-000000000001', 'qa-public.pdf', 'application/pdf', convert_to('%PDF-1.4 fixture only', 'UTF8'), 21),
  ('10000000-0000-4000-8000-000000000002', 'qa-draft.pdf', 'application/pdf', convert_to('%PDF-1.4 fixture only', 'UTF8'), 21),
  ('10000000-0000-4000-8000-000000000003', 'qa-orphan.pdf', 'application/pdf', convert_to('%PDF-1.4 fixture only', 'UTF8'), 21)
ON CONFLICT (id) DO NOTHING;
INSERT INTO v2_documents(id, title, category, year, file_url, published) VALUES
  ('qa-public', 'Dokument Sintetik Publik', 'Raport', 2025, '/media-v2/10000000-0000-4000-8000-000000000001', true),
  ('qa-draft', 'Dokument Sintetik Privat', 'Raport', 2025, '/media-v2/10000000-0000-4000-8000-000000000002', false)
ON CONFLICT (id) DO NOTHING;
