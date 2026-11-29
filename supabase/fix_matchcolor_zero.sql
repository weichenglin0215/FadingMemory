-- ═══════════════════════════════════════════════════════════════════
-- 一次性修正（V1.59.0）：「色不異空」排行榜上剛好 0.0000 的成績
--   V1.59 以前，完全命中會記成 0.0000，其他玩家就沒有可以超越的空間。
--   這支腳本把 0.0000 改成 0.00XY（X、Y 各是 1～9 的亂數），跟新版遊戲的給分方式一樣。
--   用法：Supabase 後台 → SQL Editor → 整段貼上 → Run。只需要跑一次；再跑一次也不會改到已經改過的列。
--   會改到的：MF_scores（世界排行榜）與 MF_player_bests（雲端個人最佳）裡 game_id = 'matchcolor'、成績小於 0.0011 的列。
--   雲端個人最佳會同時把「否定本機版本」加 1：那位玩家的瀏覽器下次同步時，本機的 0.0000 也會換成新成績。
-- ═══════════════════════════════════════════════════════════════════
begin;

-- 先幫每一位成績是 0 的玩家抽好新成績（同一位玩家在兩張表要用同一個數字）
create temp table mc_fix on commit drop as
select p.player_id,
       round(((1 + floor(random() * 9)) * 10 + (1 + floor(random() * 9)))::numeric / 10000, 4) as new_score
  from (
        select player_id from public."MF_scores"       where game_id = 'matchcolor' and score < 0.0011
        union
        select player_id from public."MF_player_bests" where game_id = 'matchcolor' and best_score < 0.0011
       ) p;

-- 世界排行榜：成績與排序鍵一起改（成績越小越好的遊戲，rank_key 就等於成績）
update public."MF_scores" s
   set score = f.new_score, rank_key = f.new_score
  from mc_fix f
 where s.game_id = 'matchcolor' and s.player_id = f.player_id and s.score < 0.0011;

-- 雲端個人最佳
update public."MF_player_bests" b
   set best_score = f.new_score, reject_rev = b.reject_rev + 1, updated_at = now()
  from mc_fix f
 where b.game_id = 'matchcolor' and b.player_id = f.player_id and b.best_score < 0.0011;

-- 看一下改成什麼（沒有任何列＝本來就沒有 0.0000 的成績）
select p.nickname, f.new_score
  from mc_fix f
  left join public."MF_players" p on p.player_id = f.player_id
 order by f.new_score;

commit;
