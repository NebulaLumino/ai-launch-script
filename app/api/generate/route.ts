import { NextRequest, NextResponse } from 'next/server';

function buildPrompt(fields: Record<string, string>): string {
  const details = Object.entries(fields)
    .filter(([, v]) => v)
    .map(([k, v]) => `  ${k}: ${v}`)
    .join('\n');
  return `You are an expert launch operations director. Generate a Launch Countdown Script and Contingency Plan based on:\n\n${details}\n\nInclude: 1) Mission Overview, 2) Pre-Launch Countdown Timeline (T-24h to T-0), 3) Go/No-Go Decision Points, 4) Launch Window Analysis, 5) Contingency Plans, 6) Range Safety, 7) Telemetry Coverage, 8) Post-Launch Handoff. Format as markdown with timestamps.`;
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: 'OPENAI_API_KEY not set' }, { status: 500 });
  const { default: OpenAI } = await import('openai');
  const client = new OpenAI({ apiKey, baseURL: 'https://api.deepseek.com/v1' });

  try {
    const body = await req.json();
    const { launchVehicle, payloadMass, targetOrbit, launchSite, launchDateTime, weatherConstraint, abortMode } = body;
    const fields = { launchVehicle, payloadMass, targetOrbit, launchSite, launchDateTime, weatherConstraint, abortMode };
    const completion = await client.chat.completions.create({
      model: 'deepseek-chat',
      messages: [
        { role: 'system', content: 'You are an expert launch operations director.' },
        { role: 'user', content: buildPrompt(fields) },
      ],
      temperature: 0.7,
      max_tokens: 2000,
    });
    return NextResponse.json({ output: completion.choices[0].message.content });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}