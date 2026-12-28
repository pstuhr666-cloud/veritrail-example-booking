import { supabase } from "@/lib/supabase";
import { sendConfirmation } from "@/lib/mail";

export async function POST(req: Request) {
  const { full_name, email, phone, note, starts_at } = await req.json();
  console.log("new booking", email, phone);
  const { error } = await supabase.from("bookings").insert({ full_name, email, phone, note, starts_at });
  if (error) return Response.json({ error: error.message }, { status: 400 });
  await sendConfirmation(email, full_name, starts_at);
  return Response.json({ ok: true });
}
