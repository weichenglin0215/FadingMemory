-- ═════════════════════════════════════════════════════════════════
-- 一次性清除（V1.63.0.0）：「面積一樣大」的舊最佳成績
--   這款改成闖關制，成績的意思變了：以前是「差幾 %」（越小越好），現在是「過了幾關」（越大越好）。
--   舊成績留著的話，舊的百分比會被當成關卡數（例如差 20% 變成第 20 關），所以要清掉。
--   用法：★ 先重新執行 MF_leaderboard.sql（更新這款的成績規格），等新版遊戲上線之後 ★
--     Supabase 後台 → SQL Editor → 整段貼上 → Run（可以重複執行）。
--     注意：這份腳本會把這款遊戲「全部」成績清掉，新版玩了一陣子之後就不要再執行，不然新成績也會不見。
--   會做的事：
--     ① 刪掉世界排行榜（MF_scores）上這款的全部成績；
--     ② 清空雲端個人最佳（MF_player_bests）這款的成績與關卡，並把「否定本機版本」(reject_rev) 加 1：
--        登入玩家的每一支瀏覽器，下次同步時就會把本機的舊最佳也丟掉（不然本機的舊最佳會被重新上傳）。
--   做不到的事：沒有登入帳號的訪客，舊最佳只存在他自己的瀏覽器（新版遊戲第一次打開時會自己清掉）。
-- ═════════════════════════════════════════════════════════════════
begin;

-- 先看會動到幾列（只是查詢，不會改資料）
select 'MF_scores' as 資料表, game_id, count(*) as 筆數
  from public."MF_scores" where game_id in ('area') group by game_id
union all
select 'MF_player_bests', game_id, count(*)
  from public."MF_player_bests" where game_id in ('area') and (best_score is not null or best_level is not null) group by game_id
 order by 1, 2;

-- ① 世界排行榜
delete from public."MF_scores"
 where game_id in ('area');

-- ② 雲端個人最佳：清空，並否定所有裝置的本機版本
update public."MF_player_bests"
   set best_score = null, best_level = null, reject_rev = reject_rev + 1, updated_at = now()
 where game_id in ('area');

commit;
