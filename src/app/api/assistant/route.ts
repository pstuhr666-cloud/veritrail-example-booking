import OpenAI from "openai";

const openai = new OpenAI();

// Suggests a reply to a customer's booking note.
export async function POST(req: Request) {
  const { note, full_name } = await req.json();
  const res = await openai.chat.completions.create({
    model: "gpt-5-mini",
    messages: [{ role: "user", content: `Write a short, friendly reply to ${full_name}, who wrote: ${note}` }],
  });
  return Response.json({ reply: res.choices[0]?.message.content ?? "" });
}
