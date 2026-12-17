-- Add The SaaS Playbook to the shelf (a book the whole collective has read).
insert into public.books (slug, title, author, year, link_url, why, tags) values
('the-saas-playbook', 'The SaaS Playbook', 'Rob Walling', 2023,
 'https://openlibrary.org/search?q=The+SaaS+Playbook+Rob+Walling',
 'One the whole collective has read. A clear, no-fluff guide to building a software business that grows without venture capital, from someone who has done it many times.',
 '{founders,saas,bootstrapping}')
on conflict (slug) do nothing;
