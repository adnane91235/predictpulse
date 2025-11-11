-- Create thumbnails storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('thumbnails', 'thumbnails', true)
ON CONFLICT (id) DO NOTHING;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Public can view thumbnails" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload thumbnails to their folder" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update thumbnails in their folder" ON storage.objects;

-- Allow public read access to thumbnails
CREATE POLICY "Public can view thumbnails"
ON storage.objects
FOR SELECT
USING (bucket_id = 'thumbnails');

-- Allow authenticated users to upload
CREATE POLICY "Authenticated users can upload thumbnails"
ON storage.objects
FOR INSERT
WITH CHECK (bucket_id = 'thumbnails');

-- Allow authenticated users to update
CREATE POLICY "Authenticated users can update thumbnails"
ON storage.objects
FOR UPDATE
USING (bucket_id = 'thumbnails');