-- Migration 004: Mandatory New Member Registration Profile Fields
-- Safe to run multiple times (idempotent)

alter table public.members
  add column if not exists first_name text,
  add column if not exists last_name text,
  add column if not exists national_id text,
  add column if not exists address text,
  add column if not exists city text,
  add column if not exists gender text check (gender in ('male', 'female', 'other')),
  add column if not exists birth_date date,
  add column if not exists shirt_size text check (shirt_size in ('XS', 'S', 'M', 'L', 'XL', 'XXL')),
  add column if not exists profile_completed boolean not null default false;
