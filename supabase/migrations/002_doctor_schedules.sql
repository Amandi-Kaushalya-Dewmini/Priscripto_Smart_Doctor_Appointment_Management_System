-- Migration: Create or update doctor_schedules table

-- 1. Create the table if it does not exist
CREATE TABLE IF NOT EXISTS doctor_schedules (
  id SERIAL PRIMARY KEY,
  doctor_id INT NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  branch_id INT REFERENCES branches(id) ON DELETE SET NULL,
  available_date DATE NOT NULL,
  day_of_week INT,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  slot_duration INT NOT NULL DEFAULT 30,
  max_patients INT NOT NULL DEFAULT 10,
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Add columns if table already existed but was missing them
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='doctor_schedules' AND column_name='available_date') THEN
    ALTER TABLE doctor_schedules ADD COLUMN available_date DATE;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='doctor_schedules' AND column_name='status') THEN
    ALTER TABLE doctor_schedules ADD COLUMN status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive'));
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='doctor_schedules' AND column_name='is_active') THEN
    ALTER TABLE doctor_schedules ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT true;
  END IF;
END $$;

-- 3. Update appointments table foreign key constraint
ALTER TABLE appointments DROP CONSTRAINT IF EXISTS appointments_schedule_id_fkey;
ALTER TABLE appointments ADD CONSTRAINT appointments_schedule_id_fkey FOREIGN KEY (schedule_id) REFERENCES doctor_schedules(id) ON DELETE SET NULL;

-- 4. Enable RLS and add public read policies
ALTER TABLE doctor_schedules ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_doctor_schedules" ON doctor_schedules;
CREATE POLICY "public_read_doctor_schedules" ON doctor_schedules FOR SELECT USING (true);

DROP POLICY IF EXISTS "admin_all_doctor_schedules" ON doctor_schedules;
CREATE POLICY "admin_all_doctor_schedules" ON doctor_schedules FOR ALL USING (
  EXISTS (
    SELECT 1 FROM admin
    WHERE admin.auth_id = auth.uid()
  )
);
