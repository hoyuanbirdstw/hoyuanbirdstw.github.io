-- =========================================================
-- 禾園鳥坊｜Supabase 資料庫設定
-- ---------------------------------------------------------
-- 用法：Supabase 後台 → SQL Editor → 貼上整份 → Run
-- 可以重複執行，不會重複建立，也不會刪除既有的鳥類資料。
-- price 只有登入的人讀得到，網站訪客查不到。
--
-- 這份檔案做五件事：
--   1. 建立 birds 資料表（在店鳥寶清單）
--   2. 設定「更新資料時自動改 updated_at」
--   3. 權限：沒登入的訪客只能讀網站需要的欄位（讀不到 price）；
--      登入的使用者可讀寫全部欄位，並可新增、修改、刪除
--   4. 建立 bird-photos 照片空間：公開讀取，只有登入的使用者可上傳、修改、刪除
--   5. 請 API 重新讀取設定，讓權限修改立刻生效
--
-- ⚠ 執行完還要到 Supabase 後台手動做兩件事（SQL 做不到）：
--   (a) Authentication → Sign In / Providers → 關閉「Allow new users to sign up」
--       否則任何人都能自己註冊帳號，註冊後就變成「登入的使用者」，可以改你的資料
--   (b) Authentication → Users → Add user，手動幫家人建立帳號（Email + 密碼）
-- =========================================================


-- ---------------------------------------------------------
-- 1. 資料表 birds：在店鳥寶
--    首頁讀取時對照到 birds.js 的欄位：name → name、description → desc、photo_url → photo、status → status
--    price 只給後台（店內參考）；name_en、description_en 是英文版留下的欄位，網站和後台都不再使用
-- ---------------------------------------------------------
create table if not exists public.birds (
  id             uuid primary key default gen_random_uuid(),
  name           text not null check (length(btrim(name)) > 0),   -- 中文名稱（必填，不能只有空白）
  name_en        text,                                            -- 英文名稱（選填）
  description    text,                                            -- 中文介紹，例如年紀、個性
  description_en text,                                            -- 英文介紹（選填）
  price          text,                                            -- 價格，例如 'NT$1,200'；只給店內參考，網站不顯示，訪客也查不到（見第 3 段）
  status         text not null default '在店'                     -- 狀態只能是這三個字，預設「在店」
                 check (status in ('在店', '已預訂', '已售出')),
  photo_url      text,                                            -- 照片網址（存在 bird-photos 空間）
  sort_order     integer not null default 0,                      -- 排序，數字小的排前面
  created_at     timestamptz not null default now(),              -- 建立時間
  updated_at     timestamptz not null default now()               -- 最後更新時間（下面的觸發器會自動更新）
);

-- 出生年月、性別、照顧說明、標籤（2026-12 新增；和 add-bird-fields.sql 相同，已經有的欄位會略過）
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

-- 照顧說明選「其他（自己填）」時的鳥種名稱（和 add-species-other.sql 相同）。只有登入後看得到，不給訪客讀
alter table public.birds
  add column if not exists species_other text
    constraint birds_species_other_length check (char_length(species_other) between 1 and 30);

-- 網站會依 sort_order 由小到大、同數字時新的在前面來排，建索引讓查詢快一點
create index if not exists birds_sort_idx on public.birds (sort_order, created_at desc);


-- ---------------------------------------------------------
-- 2. 自動更新 updated_at
--    每次修改一筆鳥的資料，updated_at 都會自動變成現在時間，前端不用自己填
-- ---------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists birds_set_updated_at on public.birds;
create trigger birds_set_updated_at
  before update on public.birds
  for each row
  execute function public.set_updated_at();


-- ---------------------------------------------------------
-- 3. 權限：欄位權限 + Row Level Security（RLS）
--    網站用的 publishable key 是公開的，真正的防護靠這一段：
--    沒登入的人（anon）只能讀網站需要的欄位；登入的人（authenticated）才能讀全部欄位、新增、修改、刪除
-- ---------------------------------------------------------
alter table public.birds enable row level security;

-- 資料表／欄位層級的權限（RLS 是在這之上再過濾「哪幾列」，兩層都要允許才行）

-- 沒登入的訪客（anon）：先收回這張表的所有權限（Supabase 預設會給 anon 全部權限），
-- 再只把網站需要的欄位開放讀取。收回整張表的權限時，Postgres 也會一併收回之前給過的欄位權限，
-- 所以每次重新執行都會回到下面這份清單，不會殘留。
--   不給的欄位：price（價格只給店內參考）、name_en、description_en（英文版留下的欄位，已不使用）
--   之後新增欄位時，預設訪客讀不到；網站要用到才加進下面這行
-- 注意：訪客查詢時不能用 select=*（會因為沒有 price 的權限整個被拒絕），要明確列出欄位
revoke all on public.birds from anon;
grant select (id, name, description, status, photo_url, sort_order, created_at, updated_at,
              birth_month, sex, species_id, hand_raised, weaned, steps_up, leg_ring)
  on public.birds to anon;

-- 登入的使用者（authenticated，家人）：整張表都能讀寫，後台才看得到、改得到價格
grant select, insert, update, delete on public.birds to authenticated;

-- 所有人（含沒登入的訪客）都可以讀取每一列，網站首頁要顯示鳥類清單
-- （訪客能讀哪些「欄位」由上面的 grant 決定，讀不到 price）
drop policy if exists "birds_select_all" on public.birds;
create policy "birds_select_all"
  on public.birds for select
  to anon, authenticated
  using (true);

-- 只有登入的使用者可以新增
drop policy if exists "birds_insert_authenticated" on public.birds;
create policy "birds_insert_authenticated"
  on public.birds for insert
  to authenticated
  with check (true);

-- 只有登入的使用者可以修改
drop policy if exists "birds_update_authenticated" on public.birds;
create policy "birds_update_authenticated"
  on public.birds for update
  to authenticated
  using (true)
  with check (true);

-- 只有登入的使用者可以刪除
drop policy if exists "birds_delete_authenticated" on public.birds;
create policy "birds_delete_authenticated"
  on public.birds for delete
  to authenticated
  using (true);


-- ---------------------------------------------------------
-- 4. 照片空間（Storage bucket）：bird-photos
--    - public = true：網頁上的 <img src="照片網址"> 任何人都能直接看，不用登入
--    - 單張上限 5MB（5 * 1024 * 1024 = 5242880 位元組）
--    - 只收 jpg / png / webp / gif。刻意不收 SVG（可內嵌程式碼）和 HEIC（多數瀏覽器看不到）
--      iPhone 拍的照片若是 HEIC，後台頁面上傳前要先轉成 jpg
--    - 重複執行時會把這些設定更新成最新值
-- ---------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'bird-photos',
  'bird-photos',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;


-- ---------------------------------------------------------
-- 照片空間的權限（storage.objects 的 RLS）
--    「公開讀取」由上面 public = true 負責（用照片網址就能看），
--    所以不另外開放匿名者「列出所有檔案」的權限。
--    登入的使用者需要 select 權限，才能做修改、覆蓋、刪除（這些操作內部會先查檔案）。
-- ---------------------------------------------------------
drop policy if exists "bird_photos_select_authenticated" on storage.objects;
create policy "bird_photos_select_authenticated"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'bird-photos');

-- 只有登入的使用者可以上傳照片
drop policy if exists "bird_photos_insert_authenticated" on storage.objects;
create policy "bird_photos_insert_authenticated"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'bird-photos');

-- 只有登入的使用者可以修改（覆蓋、改名）照片
drop policy if exists "bird_photos_update_authenticated" on storage.objects;
create policy "bird_photos_update_authenticated"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'bird-photos')
  with check (bucket_id = 'bird-photos');

-- 只有登入的使用者可以刪除照片
drop policy if exists "bird_photos_delete_authenticated" on storage.objects;
create policy "bird_photos_delete_authenticated"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'bird-photos');


-- ---------------------------------------------------------
-- 5. 請 Supabase 的 API 重新讀取資料庫設定，權限修改立刻生效
-- ---------------------------------------------------------
notify pgrst, 'reload schema';
