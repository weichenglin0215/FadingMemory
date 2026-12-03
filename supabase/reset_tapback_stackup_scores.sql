-- ═════════════════════════════════════════════════════════════════
-- 一次性清除（V1.60.0.0）：「倒著點」「重心疊疊樂」的舊最佳成績
--   這兩款改版後，成績的意思變了，舊成績跟新版不能比：
--     · 倒著點：難度與關卡定義改了（第 1 關 3 個圓圈、每關多 1 個、前 3 關有箭頭教學、到頂之後靠亮得更快變難）
--     · 重心疊疊樂：改用 2D 物理引擎判定，以前的「站得穩」標準不一樣
--   （浮空疊疊樂是新遊戲，沒有舊成績，不用處理。）
--   用法：★ 等新版遊戲上線之後 ★ Supabase 後台 → SQL Editor → 整段貼上 → Run（可以重複執行）。
--     為什麼要等新版上線：還在玩舊版的人，在你清完之後仍可能送出舊規則的成績；
--     之後榜上又出現舊成績的話，再執行一次就好。
--   會做的事：
--     ① 刪掉世界排行榜（MF_scores）上這兩款的全部成績；
--     ② 清空雲端個人最佳（MF_player_bests）這兩款的成績與關卡，並把「否定本機版本」(reject_rev) 加 1：
--        登入玩家的每一支瀏覽器，下次同步時就會把本機的舊最佳也丟掉（不然本機的舊最佳會被重新上傳）。
--   做不到的事：沒有登入帳號的訪客，舊最佳只存在他自己的瀏覽器，資料庫碰不到；他之後登入時，那筆舊最佳會被上傳。
--   ★ 想清掉別款遊戲，把下面兩處的 'tapback', 'stackup' 換成那款遊戲的代號就好。
-- ═════════════════════════════════════════════════════════════════
begin;

-- 先看會動到幾列（只是查詢，不會改資料）
select 'MF_scores' as 資料表, game_id, count(*) as 筆數
  from public."MF_scores" where game_id in ('tapback', 'stackup') group by game_id
union all
select 'MF_player_bests', game_id, count(*)
  from public."MF_player_bests" where game_id in ('tapback', 'stackup') and (best_score is not null or best_level is not null) group by game_id
 order by 1, 2;

-- ① 世界排行榜
delete from public."MF_scores"
 where game_id in ('tapback', 'stackup');

-- ② 雲端個人最佳：清空，並否定所有裝置的本機版本
update public."MF_player_bests"
   set best_score = null, best_level = null, reject_rev = reject_rev + 1, updated_at = now()
 where game_id in ('tapback', 'stackup');

commit;
