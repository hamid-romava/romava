import type { MongoClient } from "mongodb";
import { defaultPricing, type PricingSettings, type PlanId } from "./pricing-plans";

export const defaultCalculatorSettings = { dollarToman: 300_000, monthlyExpenseToman: 0 };
export type CalculatorSettings = typeof defaultCalculatorSettings;

const recordId = "plan-pricing";
const planIds = Object.keys(defaultPricing) as PlanId[];

async function collection() {
  const { default: connection } = await import("@/lib/mongodb") as { default: Promise<MongoClient> | null };
  const client = await connection;
  if (!client) throw new Error("Pricing storage unavailable");
  return client.db("mydb").collection<{ _id: string; pricing: PricingSettings; calculator?: CalculatorSettings }>("studioSettings");
}

export async function getPricing(): Promise<PricingSettings> {
  return (await getStudioPricing()).pricing;
}

export async function getStudioPricing() {
  const row = await (await collection()).findOne({ _id: recordId });
  return { pricing: row?.pricing ?? defaultPricing, calculator: row?.calculator ?? defaultCalculatorSettings };
}

export function calculatorSettingsFromForm(form: FormData): CalculatorSettings | null {
  const dollarToman = integer(form.get("dollar-toman"));
  const monthlyExpenseToman = integer(form.get("monthly-expense-toman"));
  if (dollarToman < 1 || monthlyExpenseToman < 0) return null;
  return { dollarToman, monthlyExpenseToman };
}

export function pricingFromForm(form: FormData): PricingSettings | null {
  const pricing = { ...defaultPricing };
  for (const id of planIds) {
    const priceToman = integer(form.get(`${id}-price`));
    const discount = integer(form.get(`${id}-discount`));
    if (priceToman < 1 || priceToman > 1_000_000_000_000 || discount < 0 || discount > 100) return null;
    pricing[id] = { priceToman, discount };
  }
  return pricing;
}

function integer(input: FormDataEntryValue | null): number {
  if (typeof input !== "string") return -1;
  const normalized = input.trim().replace(/[۰-۹٠-٩]/g, digit => String("۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩".indexOf(digit) % 10));
  return /^\d{1,13}$/.test(normalized) ? Number(normalized) : -1;
}

export async function savePricing(pricing: PricingSettings, calculator: CalculatorSettings) {
  await (await collection()).updateOne({ _id: recordId }, { $set: { pricing, calculator } }, { upsert: true });
}
