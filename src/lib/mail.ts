import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendConfirmation(to: string, name: string, startsAt: string) {
  await resend.emails.send({ from: "bookings@example.com", to, subject: "Your booking", text: `Hi ${name}, see you ${startsAt}.` });
}
