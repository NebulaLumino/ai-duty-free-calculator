import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

function getClient() {
  return new OpenAI({
    baseURL: "https://api.deepseek.com/v1",
    apiKey: process.env.OPENAI_API_KEY ?? "sk-dummy",
  });
}

export async function POST(req: NextRequest) {
  try {
    const { originCountry, destination, items, customAllowance } = await req.json();

    const prompt = `You are an AI duty-free and souvenir shopping calculator. Help travelers maximize savings and stay compliant.

Trip Details:
- Origin Country (returning to): ${originCountry}
- Destination: ${destination}
- Items Being Considered: ${items}
- Custom Allowance Notes: ${customAllowance || "Use standard duty-free allowances"}

Provide a comprehensive duty-free analysis:
1. Savings estimate by item category (electronics, perfume, alcohol, tobacco, fashion) at ${destination} duty-free shops vs. ${originCountry} retail prices
2. Itemized price comparison table showing potential savings in local currency and USD
3. Banned/restricted import items for ${originCountry} that travelers commonly overlook
4. Alcohol and tobacco quantity limits for ${originCountry} with standard vs. premium allowance
5. GST/HST refund eligibility for ${destination} and how to claim it
6. Items where duty-free doesn't actually save money (compare and advise)
7. Souvenir recommendations by price range that are both authentic and duty-free compliant

Format with markdown, tables for price comparisons, and clear warnings in bold.`;

    const client = getClient();
    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 1200,
    });

    return NextResponse.json({ result: completion.choices[0].message.content });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
