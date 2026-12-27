-- 後台「照顧說明」的「其他（自己填）」：新增 1 個欄位 species_other
-- 只新增欄位：不刪除、不改動現有欄位和資料，可重複執行。訪客讀不到這一欄，不用另外給權限。
begin;
set local lock_timeout = '5s';   -- 有人正在存檔時先放棄，不會卡住網站，重跑即可

alter table public.birds
  add column if not exists species_other text                        -- 自己填的鳥種名稱，最多 30 字
    constraint birds_species_other_length check (char_length(species_other) between 1 and 30);

commit;
notify pgrst, 'reload schema';

-- 檢查：要有一列，visitor_can_read 是 false，staff_can_write 是 true
select column_name,
       has_column_privilege('anon', 'public.birds', column_name, 'select') as visitor_can_read,
       has_column_privilege('authenticated', 'public.birds', column_name, 'update') as staff_can_write
from information_schema.columns
where table_schema = 'public' and table_name = 'birds' and column_name = 'species_other';

-- 還原（會刪掉已經填的鳥種名稱，其他資料不受影響）：
-- alter table public.birds drop column if exists species_other;
-- notify pgrst, 'reload schema';
