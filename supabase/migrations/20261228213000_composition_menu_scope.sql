begin;

-- All occasions includes compositions assigned to at least one visible occasion.
create or replace function public.read_published_compositions(menu_filter uuid default null,featured_only boolean default false,page integer default 0,page_size integer default 24)
returns jsonb language sql stable security definer set search_path='' as $$
  with matching as (
    select c.id,c.sort_order,c.created_at from public.compositions c where c.status='published' and (not featured_only or c.featured)
      and (menu_filter is null or exists(
        select from public.composition_menu_items cm join public.menu_items m on m.id=cm.menu_item_id
        join public.menu_items chosen on chosen.id=menu_filter
        where cm.composition_id=c.id and m.visible and chosen.visible
          and (m.id=chosen.id or (chosen.is_default and chosen.section='occasions' and m.section='occasions'))
      ))
  )
  select jsonb_build_object('total',(select count(*) from matching),'items',coalesce((select jsonb_agg(public.public_composition(p.id) order by p.sort_order,p.created_at desc,p.id) from (
    select * from matching order by sort_order,created_at desc,id limit least(greatest(page_size,1),48) offset greatest(page,0)::bigint*least(greatest(page_size,1),48)
  ) p),'[]'));
$$;

commit;
