create or replace function public.decrement_analyses(user_id uuid)
returns void
language sql
as $$
  update public.profiles
  set analyses_remaining = analyses_remaining - 1
  where id = user_id
    and analyses_remaining > 0;
$$;