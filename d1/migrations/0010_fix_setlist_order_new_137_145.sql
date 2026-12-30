-- 新ch #137 (stream_id=8073) と #145 (stream_id=8081) の曲順と曲数を直す。
--
-- 途中で歌った曲がセトリの末尾に並んでいたので、時刻どおりの位置へ移す。
-- community_timestamps は「何曲目か」で曲と結び付くため、同じ対応で一緒に動かす。
--   #137: Remember 19 → 14 曲目、モラトリアム 20 → 16 曲目
--   #145: われら月光町ちっちゃいものクラブ 23 → 20 曲目
-- song_count は登録されている曲数に合わせる（#137: 21 → 20、#145: 25 → 23）。

-- 1) 新ch #137
UPDATE stream_songs
   SET position = CASE position
     WHEN 19 THEN 14 WHEN 14 THEN 15 WHEN 20 THEN 16 WHEN 15 THEN 17
     WHEN 16 THEN 18 WHEN 17 THEN 19 WHEN 18 THEN 20 END
 WHERE stream_id = 8073 AND position BETWEEN 14 AND 20;

UPDATE community_timestamps
   SET song_index = CASE song_index
     WHEN 18 THEN 13 WHEN 13 THEN 14 WHEN 19 THEN 15 WHEN 14 THEN 16
     WHEN 15 THEN 17 WHEN 16 THEN 18 WHEN 17 THEN 19 END
 WHERE channel_code = 'new' AND stream_index = 137 AND song_index BETWEEN 13 AND 19;

UPDATE streams SET song_count = 20 WHERE id = 8073;

-- 2) 新ch #145
UPDATE stream_songs
   SET position = CASE position WHEN 23 THEN 20 ELSE position + 1 END
 WHERE stream_id = 8081 AND position BETWEEN 20 AND 23;

UPDATE community_timestamps
   SET song_index = CASE song_index WHEN 22 THEN 19 ELSE song_index + 1 END
 WHERE channel_code = 'new' AND stream_index = 145 AND song_index BETWEEN 19 AND 22;

UPDATE streams SET song_count = 23 WHERE id = 8081;
