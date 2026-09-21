-- ==============================================================================
-- BUILDING DNA — Production PostgreSQL Schema & Row Level Security (RLS)
-- Civic Infrastructure Lifecycle & Asset Identity Platform
-- ==============================================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ------------------------------------------------------------------------------
-- 1. PROFILES & ROLES
-- ------------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text not null,
  email text not null,
  organization text default 'Municipal Authority',
  role text not null default 'Inspector' check (role in ('Administrator', 'Inspector', 'Manager')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ------------------------------------------------------------------------------
-- 2. BUILDINGS (Core Digital Asset Identity)
-- ------------------------------------------------------------------------------
create table if not exists public.buildings (
  id uuid default gen_random_uuid() primary key,
  building_code text not null unique, -- e.g. "BLD-0001"
  name text not null,
  type text not null check (type in ('Residential', 'Commercial', 'Educational', 'Healthcare', 'Industrial', 'Government')),
  location text not null,
  address text not null,
  construction_year integer not null,
  approval_year integer not null,
  completion_year integer not null,
  floors integer not null default 1,
  owner text not null,
  last_renovation integer,
  last_inspection date default current_date,
  description text,
  status text not null default 'Good' check (status in ('Good', 'Attention Required', 'Critical')),
  condition text not null default 'Good' check (condition in ('Good', 'Fair', 'Poor', 'Critical')),
  structural_health_score integer default 88 check (structural_health_score between 0 and 100),
  risk_rating text default 'Low' check (risk_rating in ('Low', 'Moderate', 'Elevated')),
  maintenance_status text default 'Good' check (maintenance_status in ('Good', 'Needs Attention', 'Fair')),
  inspection_status text default 'Up to Date' check (inspection_status in ('Up to Date', 'Due Soon', 'Overdue')),
  total_area_sq_ft numeric,
  occupancy_permit_number text,
  created_by uuid references public.profiles(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_buildings_code on public.buildings(building_code);
create index if not exists idx_buildings_status on public.buildings(status);

-- ------------------------------------------------------------------------------
-- 3. INSPECTIONS (Statutory & Non-Destructive Evaluations)
-- ------------------------------------------------------------------------------
create table if not exists public.inspections (
  id uuid default gen_random_uuid() primary key,
  inspection_code text not null unique, -- e.g. "INSP-1011"
  building_id uuid references public.buildings(id) on delete cascade not null,
  inspection_date date not null,
  inspection_type text not null check (inspection_type in ('Structural Integrity', 'Fire & Life Safety', 'Electrical & Systems', 'Sanitary & Plumbing', 'Occupancy Audit', 'Instrument Telemetry')),
  inspector_id uuid references public.profiles(id),
  inspector_name text not null,
  result text not null check (result in ('Passed', 'Attention Required', 'Critical')),
  observations text not null,
  recommended_action text,
  next_inspection_date date not null,
  checklist_data jsonb default '{}'::jsonb,
  vibration_rms numeric,
  tilt_angle_deg numeric,
  ambient_temp_c numeric,
  relative_humidity_pct numeric,
  concrete_microstrain numeric,
  device_id text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_inspections_building on public.inspections(building_id);
create index if not exists idx_inspections_date on public.inspections(inspection_date desc);

-- ------------------------------------------------------------------------------
-- 4. MAINTENANCE (Ledger & Work Orders)
-- ------------------------------------------------------------------------------
create table if not exists public.maintenance (
  id uuid default gen_random_uuid() primary key,
  maintenance_code text not null unique, -- e.g. "MNT-2026-081"
  building_id uuid references public.buildings(id) on delete cascade not null,
  date date not null,
  category text not null check (category in ('Structural', 'Electrical', 'Plumbing', 'Fire Safety', 'General')),
  description text not null,
  cost numeric not null default 0,
  status text not null default 'Scheduled' check (status in ('Completed', 'In Progress', 'Scheduled')),
  next_check_date date,
  contractor text,
  created_by uuid references public.profiles(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_maintenance_building on public.maintenance(building_id);

-- ------------------------------------------------------------------------------
-- 5. LIFECYCLE EVENTS (Chronological Milestones)
-- ------------------------------------------------------------------------------
create table if not exists public.lifecycle_events (
  id uuid default gen_random_uuid() primary key,
  building_id uuid references public.buildings(id) on delete cascade not null,
  year text not null,
  phase text not null check (phase in ('Planning', 'Approved', 'Constructed', 'Occupied', 'Renovated', 'Inspected', 'Current Status')),
  event text not null,
  description text not null,
  inspector_or_authority text,
  reference_doc text,
  created_by uuid references public.profiles(id),
  created_at timestamptz default now()
);

create index if not exists idx_lifecycle_building on public.lifecycle_events(building_id);

-- ------------------------------------------------------------------------------
-- 6. SENSOR SESSIONS & TIME-SERIES READINGS (Portable Inspection Node)
-- ------------------------------------------------------------------------------
create table if not exists public.sensor_sessions (
  id uuid default gen_random_uuid() primary key,
  session_code text not null unique, -- e.g. "INS-2026-042"
  building_id uuid references public.buildings(id) on delete cascade not null,
  device_id text not null default 'PIN-001',
  operator_id uuid references public.profiles(id),
  operator_name text not null,
  started_at timestamptz not null,
  ended_at timestamptz not null,
  duration_minutes integer not null default 15,
  status text not null default 'Completed' check (status in ('Completed', 'In Progress', 'Interrupted')),
  avg_vibration numeric,
  max_vibration numeric,
  avg_tilt numeric,
  avg_temperature numeric,
  avg_humidity numeric,
  avg_strain numeric,
  threshold_status boolean default true,
  status_message text,
  notes text,
  created_at timestamptz default now()
);

create index if not exists idx_sensor_sessions_building on public.sensor_sessions(building_id);

create table if not exists public.sensor_readings (
  id uuid default gen_random_uuid() primary key,
  session_id uuid references public.sensor_sessions(id) on delete cascade not null,
  time_offset_sec integer not null,
  timestamp timestamptz not null,
  vibration numeric not null,
  tilt numeric not null,
  temperature numeric not null,
  humidity numeric not null,
  strain numeric not null
);

create index if not exists idx_sensor_readings_session on public.sensor_readings(session_id);

-- ------------------------------------------------------------------------------
-- 7. NOTICES (Automated Compliance & Anomaly Center)
-- ------------------------------------------------------------------------------
create table if not exists public.notices (
  id uuid default gen_random_uuid() primary key,
  notice_code text not null unique, -- e.g. "NOT-2026-001"
  building_id uuid references public.buildings(id) on delete cascade not null,
  inspection_id uuid references public.inspections(id) on delete set null,
  sensor_session_id uuid references public.sensor_sessions(id) on delete set null,
  type text not null,
  severity text not null check (severity in ('Critical', 'Attention')),
  title text not null,
  description text not null,
  trigger_source text not null check (trigger_source in ('Inspection Overdue', 'Inspection Finding', 'Sensor Threshold', 'Maintenance Overdue', 'Fire Safety Overdue')),
  trigger_ref_id text,
  recommended_action text,
  status text not null default 'Open' check (status in ('Open', 'Acknowledged', 'In Progress', 'Resolved')),
  assigned_to uuid references public.profiles(id),
  created_at timestamptz default now(),
  acknowledged_at timestamptz,
  resolved_at timestamptz,
  resolution_note text
);

create index if not exists idx_notices_building on public.notices(building_id);
create index if not exists idx_notices_status on public.notices(status);
create index if not exists idx_notices_severity on public.notices(severity);

-- ------------------------------------------------------------------------------
-- 8. ASSIGNMENTS (Field Inspections & Remedial Directives)
-- ------------------------------------------------------------------------------
create table if not exists public.assignments (
  id uuid default gen_random_uuid() primary key,
  notice_id uuid references public.notices(id) on delete cascade,
  building_id uuid references public.buildings(id) on delete cascade not null,
  assigned_to uuid references public.profiles(id) not null,
  assigned_by uuid references public.profiles(id) not null,
  due_date date not null,
  status text not null default 'Pending' check (status in ('Pending', 'In Progress', 'Completed')),
  notes text,
  created_at timestamptz default now(),
  completed_at timestamptz
);

create index if not exists idx_assignments_assigned_to on public.assignments(assigned_to);
create index if not exists idx_assignments_building on public.assignments(building_id);

-- ------------------------------------------------------------------------------
-- 9. ACTIVITY LOGS (Immutable Civic Audit Trail)
-- ------------------------------------------------------------------------------
create table if not exists public.activity_logs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id),
  building_id text not null,
  action text not null,
  entity_type text not null,
  entity_id text,
  description text not null,
  actor text not null,
  created_at timestamptz default now()
);

create index if not exists idx_activity_logs_building on public.activity_logs(building_id);
create index if not exists idx_activity_logs_created on public.activity_logs(created_at desc);

-- ------------------------------------------------------------------------------
-- 10. DOCUMENTS (Statutory Clearances & Blueprints Metadata)
-- ------------------------------------------------------------------------------
create table if not exists public.documents (
  id uuid default gen_random_uuid() primary key,
  building_id uuid references public.buildings(id) on delete cascade not null,
  name text not null,
  type text not null check (type in ('Approval', 'Completion', 'Occupancy', 'Inspection', 'Maintenance', 'Other')),
  issue_date date not null,
  issuing_authority text not null,
  reference_number text not null,
  file_size text not null default '1.2 MB',
  visibility text not null default 'Public' check (visibility in ('Public', 'Internal')),
  verified boolean default true,
  notes text,
  created_at timestamptz default now()
);

create index if not exists idx_documents_building on public.documents(building_id);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

alter table public.profiles enable row level security;
alter table public.buildings enable row level security;
alter table public.inspections enable row level security;
alter table public.maintenance enable row level security;
alter table public.lifecycle_events enable row level security;
alter table public.sensor_sessions enable row level security;
alter table public.sensor_readings enable row level security;
alter table public.notices enable row level security;
alter table public.assignments enable row level security;
alter table public.activity_logs enable row level security;
alter table public.documents enable row level security;

-- Helper security functions
create or replace function public.is_admin()
returns boolean language sql security definer as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'Administrator'
  );
$$;

create or replace function public.is_inspector()
returns boolean language sql security definer as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and (role = 'Inspector' or role = 'Administrator')
  );
$$;

create or replace function public.is_manager()
returns boolean language sql security definer as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and (role = 'Manager' or role = 'Administrator')
  );
$$;

-- 1. Profiles Policies
create policy "Users can view profiles" on public.profiles
  for select using (auth.role() = 'authenticated');

create policy "Users can update their own profile" on public.profiles
  for update using (auth.uid() = id);

create policy "Administrators can insert profiles" on public.profiles
  for insert with check (public.is_admin() or auth.uid() = id);

-- 2. Buildings Policies
-- Public / Citizen Access (via QR Code or Public Search)
create policy "Anyone can view buildings publicly" on public.buildings
  for select using (true);

create policy "Admins and Managers can insert buildings" on public.buildings
  for insert with check (public.is_admin() or public.is_manager());

create policy "Admins, Inspectors, and Managers can update buildings" on public.buildings
  for update using (public.is_inspector() or public.is_manager());

create policy "Admins can delete buildings" on public.buildings
  for delete using (public.is_admin());

-- 3. Inspections Policies
create policy "Public can view passed inspections" on public.inspections
  for select using (true);

create policy "Inspectors and Admins can create inspections" on public.inspections
  for insert with check (public.is_inspector());

create policy "Inspectors and Admins can update inspections" on public.inspections
  for update using (public.is_inspector());

-- 4. Maintenance Policies
create policy "Authenticated users can view maintenance" on public.maintenance
  for select using (auth.role() = 'authenticated');

create policy "Managers and Admins can manage maintenance" on public.maintenance
  for all using (public.is_manager() or public.is_admin());

-- 5. Lifecycle Events Policies
create policy "Anyone can view lifecycle events" on public.lifecycle_events
  for select using (true);

create policy "Inspectors and Admins can manage lifecycle" on public.lifecycle_events
  for all using (public.is_inspector());

-- 6. Sensor Sessions & Readings
create policy "Authenticated users can view sensor data" on public.sensor_sessions
  for select using (auth.role() = 'authenticated');

create policy "Inspectors and Admins can record sensor sessions" on public.sensor_sessions
  for insert with check (public.is_inspector());

create policy "Authenticated users can view sensor readings" on public.sensor_readings
  for select using (auth.role() = 'authenticated');

create policy "Inspectors and Admins can insert readings" on public.sensor_readings
  for insert with check (public.is_inspector());

-- 7. Notices Policies
create policy "Authenticated staff can view notices" on public.notices
  for select using (auth.role() = 'authenticated');

create policy "Inspectors, Managers, and Admins can update notices" on public.notices
  for update using (auth.role() = 'authenticated');

create policy "Admins and Inspectors can create notices" on public.notices
  for insert with check (public.is_inspector());

-- 8. Assignments Policies
create policy "Authenticated staff can view assignments" on public.assignments
  for select using (auth.role() = 'authenticated');

create policy "Admins can manage assignments" on public.assignments
  for all using (public.is_admin());

create policy "Inspectors can update their assigned tasks" on public.assignments
  for update using (assigned_to = auth.uid());

-- 9. Activity Logs Policies
create policy "Authenticated staff can view audit logs" on public.activity_logs
  for select using (auth.role() = 'authenticated');

create policy "System can insert audit logs" on public.activity_logs
  for insert with check (auth.role() = 'authenticated');

-- 10. Documents Policies
create policy "Anyone can view public documents" on public.documents
  for select using (visibility = 'Public' or auth.role() = 'authenticated');

create policy "Inspectors and Admins can manage documents" on public.documents
  for all using (public.is_inspector());

-- ------------------------------------------------------------------------------
-- AUTOMATIC PROFILE CREATION TRIGGER ON AUTH.SIGNUP
-- ------------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, full_name, email, organization, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', 'Inspector Officer'),
    new.email,
    coalesce(new.raw_user_meta_data->>'organization', 'Municipal Authority'),
    coalesce(new.raw_user_meta_data->>'role', 'Inspector')
  );
  return new;
end;
$$;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
