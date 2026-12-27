import { promises as fs } from "node:fs";
import path from "node:path";
import type { Order } from "@/lib/types";

const DATA_DIR = path.join(process.cwd(), ".data");

async function readJSON<T>(file: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(path.join(DATA_DIR, file), "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJSON(file: string, value: unknown): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(path.join(DATA_DIR, file), JSON.stringify(value, null, 2), "utf8");
}

export async function saveOrder(order: Order): Promise<void> {
  const orders = await readJSON<Order[]>("orders.json", []);
  orders.unshift(order);
  await writeJSON("orders.json", orders.slice(0, 200));
}

export async function getOrder(id: string): Promise<Order | null> {
  const orders = await readJSON<Order[]>("orders.json", []);
  return orders.find((o) => o.id === id) ?? null;
}

export async function getOrders(): Promise<Order[]> {
  return readJSON<Order[]>("orders.json", []);
}

export async function saveSubscriber(email: string): Promise<boolean> {
  const list = await readJSON<string[]>("newsletter.json", []);
  const normalized = email.trim().toLowerCase();
  if (list.includes(normalized)) return false;
  list.push(normalized);
  await writeJSON("newsletter.json", list);
  return true;
}
