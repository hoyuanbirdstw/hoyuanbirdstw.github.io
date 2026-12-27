-- 還原 add-bird-fields.sql。平常只需要第 1 段；第 2、3 段預設不會執行。

-- 1. 訪客不能再讀新欄位。資料都保留，網站會自動改用原本的欄位顯示
revoke select (birth_month, sex, species_id, hand_raised, weaned, steps_up, leg_ring) on public.birds from anon;
notify pgrst, 'reload schema';

-- 2.（選用）連新欄位一起移除。會刪掉已經填的出生年月、性別、標籤，無法復原；原本的欄位不受影響
-- alter table public.birds
--   drop column if exists birth_month, drop column if exists sex, drop column if exists species_id,
--   drop column if exists hand_raised, drop column if exists weaned, drop column if exists steps_up, drop column if exists leg_ring;
-- notify pgrst, 'reload schema';

-- 3.（選用）原本的資料出問題時，用備份蓋回來。備份之後才改的內容會變回備份當時的樣子；備份之後新增的鳥會保留
-- begin;
-- update public.birds b set name = k.name, name_en = k.name_en, description = k.description, description_en = k.description_en,
--   price = k.price, status = k.status, photo_url = k.photo_url, sort_order = k.sort_order
--   from public.birds_backup_20261227 k where b.id = k.id;
-- insert into public.birds (id, name, name_en, description, description_en, price, status, photo_url, sort_order, created_at, updated_at)
--   select id, name, name_en, description, description_en, price, status, photo_url, sort_order, created_at, updated_at
--   from public.birds_backup_20261227 k where not exists (select 1 from public.birds b where b.id = k.id);
-- commit;
