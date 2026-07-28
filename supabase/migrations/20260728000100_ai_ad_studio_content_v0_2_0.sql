begin;

-- The lesson bodies remain version-controlled in src/content/ai-ad-studio.
-- Synchronize only this course's access record; preserve draft status,
-- administrator enrollment, ordering, and all unrelated production data.
update public.courses
set content_version = '0.2.0'
where id = 'ai-ad-studio'
  and content_key = 'ai-ad-studio'
  and content_version is distinct from '0.2.0';

commit;
