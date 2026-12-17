-- Books Vetted by Us: moderators curate the shelf, members post reviews.

create table public.books (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  title text not null check (char_length(title) between 1 and 160),
  author text not null check (char_length(author) between 1 and 160),
  year int check (year between 1450 and 2100),
  isbn text check (isbn is null or isbn ~ '^[0-9]{9}[0-9X]([0-9]{3})?$'),
  cover_url text check (cover_url is null or (cover_url ~ '^https://' and char_length(cover_url) <= 500)),
  link_url text check (link_url is null or (link_url ~ '^https://' and char_length(link_url) <= 500)),
  why text not null default '' check (char_length(why) <= 1000),
  tags text[] not null default '{}' check (cardinality(tags) <= 6),
  added_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.book_reviews (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  rating smallint check (rating between 1 and 5),
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (book_id, user_id)
);
create index book_reviews_book_idx on public.book_reviews (book_id, created_at desc);

-- Who wrote or added something is always the signed-in user, never client input.
create or replace function public.books_before_write()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    new.added_by := auth.uid();
    new.created_at := now();
  else
    new.added_by := old.added_by;
    new.created_at := old.created_at;
  end if;
  new.updated_at := now();
  new.tags := coalesce((select array_agg(distinct lower(btrim(t))) from unnest(new.tags) t where btrim(t) <> ''), '{}');
  return new;
end $$;
revoke execute on function public.books_before_write() from public, anon, authenticated;
create trigger books_before_write before insert or update on public.books
  for each row execute function public.books_before_write();

create or replace function public.book_reviews_before_write()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    new.user_id := auth.uid();
    new.created_at := now();
  else
    new.user_id := old.user_id;
    new.book_id := old.book_id;
    new.created_at := old.created_at;
  end if;
  new.body := btrim(new.body);
  new.updated_at := now();
  return new;
end $$;
revoke execute on function public.book_reviews_before_write() from public, anon, authenticated;
create trigger book_reviews_before_write before insert or update on public.book_reviews
  for each row execute function public.book_reviews_before_write();

alter table public.books enable row level security;
alter table public.book_reviews enable row level security;

-- Books: anyone can browse the shelf; only moderators and admins curate it.
create policy "anyone sees books" on public.books for select to anon, authenticated using (true);
create policy "moderators add books" on public.books for insert to authenticated
  with check ((select public.has_role('moderator')));
create policy "moderators edit books" on public.books for update to authenticated
  using ((select public.has_role('moderator'))) with check ((select public.has_role('moderator')));
create policy "moderators remove books" on public.books for delete to authenticated
  using ((select public.has_role('moderator')));

revoke all on public.books from anon;
grant select on public.books to anon;
revoke insert, update on public.books from authenticated;
grant insert (slug, title, author, year, isbn, cover_url, link_url, why, tags) on public.books to authenticated;
grant update (title, author, year, isbn, cover_url, link_url, why, tags) on public.books to authenticated;

-- Reviews: members only. One review per member per book; you edit only your own.
create policy "members read reviews" on public.book_reviews for select to authenticated
  using ((select public.has_role('member')));
create policy "members write own review" on public.book_reviews for insert to authenticated
  with check ((select public.has_role('member')));
create policy "members edit own review" on public.book_reviews for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "authors and moderators delete reviews" on public.book_reviews for delete to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role('moderator')));

revoke all on public.book_reviews from anon;
revoke insert, update on public.book_reviews from authenticated;
grant insert (book_id, rating, body) on public.book_reviews to authenticated;
grant update (rating, body) on public.book_reviews to authenticated;

-- Public summary (counts and average rating only, no review text or names).
create or replace function public.book_review_stats()
returns table (book_id uuid, review_count int, avg_rating numeric)
language sql stable security definer set search_path = '' as $$
  select r.book_id, count(*)::int, round(avg(r.rating), 1)
  from public.book_reviews r group by r.book_id
$$;
revoke execute on function public.book_review_stats() from public;
grant execute on function public.book_review_stats() to anon, authenticated;

-- Starter shelf. Moderators can add and remove books from the site.
insert into public.books (slug, title, author, year, isbn, link_url, why, tags) values
('unmasking-ai', 'Unmasking AI', 'Joy Buolamwini', 2023, '9780593241837', 'https://openlibrary.org/isbn/9780593241837',
 'How the Algorithmic Justice League founder exposed bias in face recognition. Essential if you build anything with AI.', '{ai,ethics}'),
('race-after-technology', 'Race After Technology', 'Ruha Benjamin', 2019, '9781509526406', 'https://openlibrary.org/isbn/9781509526406',
 'Introduces the "New Jim Code": how tech that looks neutral can reinforce inequity, and what to build instead.', '{ai,ethics}'),
('algorithms-of-oppression', 'Algorithms of Oppression', 'Safiya Umoja Noble', 2018, '9781479837243', 'https://openlibrary.org/isbn/9781479837243',
 'A close look at how search engines shape what people see about Black communities. Sharp thinking for product builders.', '{search,ethics}'),
('black-software', 'Black Software', 'Charlton D. McIlwain', 2019, '9780190863845', 'https://openlibrary.org/isbn/9780190863845',
 'The history of Black technologists and the internet, from the 1960s to Black Lives Matter. Know the shoulders you stand on.', '{history,culture}'),
('the-hard-thing-about-hard-things', 'The Hard Thing About Hard Things', 'Ben Horowitz', 2014, '9780062273208', 'https://openlibrary.org/isbn/9780062273208',
 'Honest advice on the parts of running a startup nobody warns you about: layoffs, cash crunches, and hard calls.', '{founders,leadership}'),
('the-mom-test', 'The Mom Test', 'Rob Fitzpatrick', 2013, '9781492180746', 'https://openlibrary.org/isbn/9781492180746',
 'A short, practical guide to customer interviews that get you the truth instead of polite compliments.', '{founders,product}'),
('venture-deals', 'Venture Deals', 'Brad Feld and Jason Mendelson', 2019, '9781119594826', 'https://openlibrary.org/isbn/9781119594826',
 'Term sheets, cap tables and negotiation explained plainly. Read it before your first raise.', '{fundraising,founders}'),
('zero-to-one', 'Zero to One', 'Peter Thiel with Blake Masters', 2014, '9780804139298', 'https://openlibrary.org/isbn/9780804139298',
 'A provocative take on building something new instead of copying what exists. Good fuel for debate.', '{founders,strategy}');
