-- Insert Genesis chapter 1 verses (assuming chapter_id = 10 based on your debug output)
-- First, let's insert the verses themselves
INSERT INTO verses (chapter_id, verse) VALUES
(10, 1), (10, 2), (10, 3), (10, 4), (10, 5),
(10, 6), (10, 7), (10, 8), (10, 9), (10, 10),
(10, 11), (10, 12), (10, 13), (10, 14), (10, 15),
(10, 16), (10, 17), (10, 18), (10, 19), (10, 20),
(10, 21), (10, 22), (10, 23), (10, 24), (10, 25),
(10, 26), (10, 27), (10, 28), (10, 29), (10, 30),
(10, 31)
ON CONFLICT (chapter_id, verse) DO NOTHING;
-- Then insert translation text for translation_id = 7 (TEST translation)
-- You'll need to get the verse IDs after insertion
SELECT id, verse FROM verses WHERE chapter_id = 10 ORDER BY verse;
