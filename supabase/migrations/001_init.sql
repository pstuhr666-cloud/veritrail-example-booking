-- Customers book a time slot; staff see the bookings.
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text,
  note text,
  starts_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table public.staff_notes (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references public.bookings(id) on delete cascade,
  allergies text,
  body text
);
alter table public.staff_notes enable row level security;
create policy "staff read notes" on public.staff_notes for select using (auth.role() = 'authenticated');
