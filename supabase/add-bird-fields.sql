-- 在店鳥類新增 7 個欄位（出生年月、性別、照顧說明、四個標籤）
-- 只新增欄位和讀取權限：不刪除、不改動現有欄位和資料，可重複執行。
-- 執行前先照說明備份 birds 資料表。
begin;
set local lock_timeout = '5s';   -- 有人正在存檔時先放棄，不會卡住網站，重跑即可

alter table public.birds
  add column if not exists birth_month text                          -- 出生年月，例如 2026-10；不知道就空白
    constraint birds_birth_month_format check (birth_month ~ '^20[0-9]{2}-(0[1-9]|1[0-2])$'),
  add column if not exists sex         text                          -- 公、母；空白代表性別未驗
    constraint birds_sex_value check (sex in ('公', '母')),
  add column if not exists species_id  text                          -- 照顧說明的鳥種代號（care-data.js 的 id）
    constraint birds_species_id_format check (species_id ~ '^[a-z0-9-]{1,30}$'),
  add column if not exists hand_raised boolean not null default false,  -- 手養
  add column if not exists weaned      boolean not null default false,  -- 已離乳
  add column if not exists steps_up    boolean not null default false,  -- 會上手
  add column if not exists leg_ring    boolean not null default false;  -- 有腳環

-- 訪客只多了這 7 個欄位的讀取權限；price 仍然讀不到
grant select (birth_month, sex, species_id, hand_raised, weaned, steps_up, leg_ring)
  on public.birds to anon;

commit;
notify pgrst, 'reload schema';

-- 檢查：7 個新欄位的 visitor_can_read 要是 true，price 要是 false
select column_name, has_column_privilege('anon', 'public.birds', column_name, 'select') as visitor_can_read
from information_schema.columns
where table_schema = 'public' and table_name = 'birds'
order by ordinal_position;
