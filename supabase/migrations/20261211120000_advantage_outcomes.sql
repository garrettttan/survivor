-- Advantage plays get a third outcome and a direction. Played successfully: it changed who went home, or protected
-- someone who would otherwise have gone home. Wasted: played by choice, and it did nothing the holder couldn't have
-- done without it. Forced (new): it had to be played (it would expire, or its rules say so) and didn't change who went
-- home. Played on someone else, it either helped them (Had advantage played for them) or hurt them (new: Had advantage
-- played against them), such as a vote taken away or being sent out of Tribal. Neither new type scores in any season
-- yet (no scoring rows, so 0); add scoring rows to give them points.
--
-- The Advantage card's played fields change to match: `changedOutcome` (true/false) becomes `result` ('successful' |
-- 'wasted' | 'forced') and `helpedTarget` (true: played for them, false: against them). The saved cards are rewritten
-- here so they keep replaying as they did.
--
-- Fixed ids (supabase/functions/_shared/event-types.ts): 42 and 43, then the sequence moves past them.
--
-- Applied by the deployment (or supabase db push), not by hand, so the migration history records it.

begin;

insert into public.event_types (id, category, name, description, changes_tribe, ends_game, advantage_effect)
overriding system value values
  (42, 'Idols and advantages', 'Forced to play advantage',
   'Had to play an idol or advantage (it would have expired, or its rules required it), and it didn''t change who went home.',
   false, false, 'lose'),
  (43, 'Idols and advantages', 'Had advantage played against them',
   'Another castaway played an idol or advantage on them that hurt them, such as taking away their vote or sending them out of Tribal.',
   false, false, null);

select setval('public.event_types_id_seq',
  greatest((select max(id) from public.event_types), (select last_value from public.event_types_id_seq)));

update public.event_types set description =
  'Played an idol or advantage that changed who went home, or protected someone who would otherwise have gone home. Shot in the Dark doesn''t count.'
where id = 7;
update public.event_types set description =
  'Chose to play an idol or advantage that did nothing they couldn''t have done without it, such as an idol on someone nobody voted for. Shot in the Dark doesn''t count.'
where id = 8;
update public.event_types set description =
  'Another castaway played an idol or advantage on them that helped them. Scores whether or not it changed who went home.'
where id = 10;

-- Saved Advantage cards: changedOutcome → result (null on a card that isn't a play), and every play on someone so far
-- was for them
update public.episode_cards ec
set cards = (
  select jsonb_agg(
    case when c ->> 'type' = 'advantage' and c ? 'changedOutcome'
      then (c - 'changedOutcome') || jsonb_build_object(
        'result', case when c ->> 'action' <> 'played' then null
                       when (c ->> 'changedOutcome')::boolean then 'successful' else 'wasted' end,
        'helpedTarget', true)
      else c end
    order by ord)
  from jsonb_array_elements(ec.cards) with ordinality as t(c, ord))
where exists (select 1 from jsonb_array_elements(ec.cards) c where c ->> 'type' = 'advantage' and c ? 'changedOutcome');

commit;
