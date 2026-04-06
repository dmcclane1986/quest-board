-- RPC: complete_bounty
create or replace function complete_bounty(
  p_bounty_id uuid,
  p_profile_id uuid
) returns void
language plpgsql
security definer
as $$
declare
  v_bounty bounties%rowtype;
begin
  select * into v_bounty from bounties where id = p_bounty_id for update;
  if not found then
    raise exception 'Bounty not found';
  end if;
  if v_bounty.is_completed then
    raise exception 'Bounty already completed';
  end if;

  update profiles
  set gold = gold + v_bounty.gold_reward,
      xp   = xp   + v_bounty.xp_reward
  where id = p_profile_id;

  update bounties
  set is_completed = true,
      completed_by = p_profile_id,
      pause_until  = now() + interval '30 minutes'
  where id = p_bounty_id;
end;
$$;

grant execute on function complete_bounty(uuid, uuid) to anon, authenticated;
