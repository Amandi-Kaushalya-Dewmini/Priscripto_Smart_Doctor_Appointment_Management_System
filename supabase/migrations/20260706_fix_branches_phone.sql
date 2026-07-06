-- Fix for: column branches_1.phone does not exist
-- Compatibility: some queries/views reference branches.phone, but schema uses contact_number.
-- Add phone column and backfill from contact_number.

alter table branches
add column if not exists phone varchar(50);

update branches
set phone = contact_number
where phone is null;

