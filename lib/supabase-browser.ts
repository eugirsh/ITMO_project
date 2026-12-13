import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const supabase = url && key ? createClient(url, key) : null;

export const depositFields = "id,annual_rate,ends_on,note";

export type DepositSettings = {
  id: string;
  annual_rate: number | null;
  ends_on: string | null;
  note: string | null;
};
