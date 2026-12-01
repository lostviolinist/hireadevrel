-- Local development seed. Runs automatically after migrations on `supabase start` / `supabase db reset`.
-- Change the curator email to the one you'll log in with.
insert into public.curators (email) values ('joyce@hedra.com') on conflict do nothing;

-- A couple of sample rows so the directory isn't empty. Delete before going live.
insert into public.candidates (email, name, headline, current_company, current_title, roles, seniority, location_intent, current_city, work_authorization, focus_areas, proof_of_work, socials, pay_min, pay_max, availability, consent, status, approved_at)
values
  ('priya@example.test', 'Priya Nair', 'Developer advocate, AI infra, 5 years', 'Example Inc', 'Senior developer advocate', '{developer_advocate,devrel_lead}', 'senior', '{sf_in_person,hybrid}', 'San Francisco', 'us_authorized', '{ai_llms,infra}', '[{"url":"https://www.youtube.com/","label":"Talk: Serving LLMs at the edge"},{"url":"https://github.com/","label":"Repo: inference-playground"},{"url":"https://example.com/blog","label":"Post: GPU bills"}]', '{"x":"@priya"}', 180000, 230000, 'actively_looking', true, 'approved', now()),
  ('morgan@example.test', 'Morgan Oak', 'DevRel engineer, databases, 8 years', 'Secret Co', 'Staff DevRel engineer', '{devrel_engineer}', 'staff', '{remote_only}', 'Austin', 'us_authorized', '{databases}', '[{"url":"https://github.com/","label":"SDK samples"},{"url":"https://example.com/newsletter","label":"Postgres newsletter"},{"url":"https://www.youtube.com/","label":"Demos"}]', '{"x":"@morgan"}', null, null, 'open_to_offers', true, 'approved', now()),
  ('sam@example.test', 'Sam Kim', 'DX engineer, infra, 6 years', 'Example Infra', 'DX engineer', '{dx_engineer}', 'senior', '{remote_only,hybrid}', 'Denver', 'us_authorized', '{infra}', '[{"url":"https://example.com/docs","label":"Onboarding docs rewrite"},{"url":"https://github.com/","label":"CLI"},{"url":"https://www.youtube.com/","label":"KubeCon talk"}]', '{}', 170000, 210000, 'actively_looking', true, 'pending', null);
update public.candidates set anonymous = true where email = 'morgan@example.test';

insert into public.companies (name, website, roles_hiring, locations, seniority, pay_min, pay_max, job_link, about, status, approved_at)
values ('Acme Infra', 'https://acme.example', '{developer_advocate}', '{sf_in_person}', 'senior', 180000, 240000, 'https://acme.example/jobs/devrel', 'First DevRel hire, reports to the CTO.', 'approved', now());
insert into public.company_users (company_id, email, name, title)
select id, 'buyer@acme.example', 'Bea Buyer', 'Head of Marketing' from public.companies where name = 'Acme Infra';
