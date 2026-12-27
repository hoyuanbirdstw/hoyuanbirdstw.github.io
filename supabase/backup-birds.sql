-- 執行 add-bird-fields.sql 之前先備份 birds 資料表（含價格）。
-- 備份表訪客和登入者都讀不到，只有在 Supabase 後台看得到。
-- 如果顯示 already exists，代表已經備份過，不要重跑，也不會蓋掉原本的備份。
begin;
create table public.birds_backup_20261227 as table public.birds;
alter table public.birds_backup_20261227 enable row level security;
revoke all on public.birds_backup_20261227 from anon, authenticated;
commit;

-- 檢查：兩個數字要一樣
select (select count(*) from public.birds) as birds, (select count(*) from public.birds_backup_20261227) as backup;
