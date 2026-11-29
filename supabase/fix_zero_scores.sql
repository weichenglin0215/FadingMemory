-- ═══════════════════════════════════════════════════════════════════
-- 一次性修正（V1.59.1）：「誤差型」遊戲排行榜上剛好 0.0000 的成績
--   以前完全命中會記成 0.0000，其他玩家就沒有可以超越的空間。
--   這支腳本把 0.0000 改成 0.00XY（X、Y 各是 1～9 的亂數），跟新版遊戲的給分方式（Leaderboard.fakeTail）一樣。
--   取代 V1.59.0 的 fix_matchcolor_zero.sql（那支只處理色不異空；這支包含色不異空，跑過舊的也可以再跑這支）。
--   用法：★ 等新版遊戲上線之後 ★ Supabase 後台 → SQL Editor → 整段貼上 → Run。
--     它只改「已經存在」的成績，擋不住之後送出的：還在玩舊版的人仍可能送出 0.0000，
--     之後榜上又出現的話再跑一次就好（已經改過的列不會再變）。
--   會改到的：MF_scores（世界排行榜）與 MF_player_bests（雲端個人最佳）裡下面 13 款、成績小於 0.0011 的列。
--   雲端個人最佳會同時把「否定本機版本」加 1：那位玩家的瀏覽器下次同步時，本機的 0.0000 也會換成新成績。
--   ★ 遊戲清單要跟 test/reaction/t_scoretail.js 一致（以後新增誤差型遊戲不用加進來：它從第一天就不會產生 0.0000）。
-- ═══════════════════════════════════════════════════════════════════
begin;

-- 先幫每一組「玩家＋遊戲」抽好新成績（同一組在兩張表要用同一個數字）
create temp table zero_fix on commit drop as
with ids(game_id) as (
    values ('speed'), ('impossible'), ('matchcolor'), ('pendulum'), ('pour'), ('hangpic'), ('mixcolor'),
           ('area'), ('halfvol'), ('samelen'), ('rightangle'), ('stamp'), ('handsmeet')
), p as (
    select s.player_id, s.game_id from public."MF_scores" s join ids using (game_id) where s.score < 0.0011
    union
    select b.player_id, b.game_id from public."MF_player_bests" b join ids using (game_id) where b.best_score < 0.0011
)
select p.player_id, p.game_id,
       round(((1 + floor(random() * 9)) * 10 + (1 + floor(random() * 9)))::numeric / 10000, 4) as new_score
  from p;

-- 世界排行榜：成績與排序鍵一起改（這些都是成績越小越好的遊戲，rank_key 就等於成績）
update public."MF_scores" s
   set score = f.new_score, rank_key = f.new_score
  from zero_fix f
 where s.game_id = f.game_id and s.player_id = f.player_id and s.score < 0.0011;

-- 雲端個人最佳
update public."MF_player_bests" b
   set best_score = f.new_score, reject_rev = b.reject_rev + 1, updated_at = now()
  from zero_fix f
 where b.game_id = f.game_id and b.player_id = f.player_id and b.best_score < 0.0011;

-- 看一下改了什麼（沒有任何列＝本來就沒有 0.0000 的成績）
select f.game_id, p.nickname, f.new_score
  from zero_fix f
  left join public."MF_players" p on p.player_id = f.player_id
 order by f.game_id, f.new_score;

commit;
