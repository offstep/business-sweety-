-- Remove unused DDL-level privileges from API roles on existing public tables.
-- Keep the CRUD grants required by PostgREST; RLS remains the row-level gate.
revoke truncate, references, trigger, maintain
on all tables in schema public
from anon, authenticated;

-- Prevent the same excess privileges from returning on tables created by postgres.
alter default privileges for role postgres in schema public
revoke truncate, references, trigger, maintain
on tables from anon, authenticated;
