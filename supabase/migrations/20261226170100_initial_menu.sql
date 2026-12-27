-- Preserve the existing storefront content when switching to database-backed navigation.
with content(section, slug, uk, en, href, position) as (values
  ('compositions', null, 'Усі композиції', 'All arrangements', '/bouquets', 1),
  ('compositions', 'signature', 'Авторські букети', 'Signature bouquets', null, 2),
  ('compositions', 'mono', 'Монобукети', 'Single-flower bouquets', null, 3),
  ('compositions', 'vases', 'Композиції у вазах', 'Vase arrangements', null, 4),
  ('compositions', 'dried', 'Сухоцвіти', 'Dried flowers', null, 5),
  ('gifts', 'certificates', 'Подарункові сертифікати', 'Gift certificates', null, 1),
  ('gifts', 'cards', 'Листівки', 'Greeting cards', null, 2),
  ('gifts', 'candles', 'Ароматичні свічки', 'Scented candles', null, 3),
  ('gifts', 'sweets', 'Солодощі', 'Sweets', null, 4),
  ('occasions', null, 'Усі нагоди', 'All occasions', '/#occasions', 1),
  ('occasions', 'birthday', 'День народження', 'Birthday', null, 2),
  ('occasions', 'romance', 'Для коханих', 'For loved ones', null, 3),
  ('occasions', 'wedding', 'Весілля', 'Wedding', null, 4),
  ('occasions', 'thanks', 'Подяка', 'Thank you', null, 5),
  ('occasions', 'everyday', 'Без нагоди', 'Just because', null, 6)
), created as (
  insert into public.categories (section, slug, name_uk, name_en)
    select section::public.menu_section, slug, uk, en from content where slug is not null
    returning id, slug
)
insert into public.menu_items (section, position, category_id, href, name_uk, name_en)
  select section::public.menu_section, position, created.id, href,
    case when href is not null then uk end, case when href is not null then en end
  from content left join created using (slug);
