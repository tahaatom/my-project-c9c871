import { db } from "@/db";
import { trades, setups, accounts } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function getUserTradesWithSetup(userId: number) {
  const rows = await db
    .select({ trade: trades, setupName: setups.name, accountName: accounts.name })
    .from(trades)
    .leftJoin(setups, eq(trades.setupId, setups.id))
    .leftJoin(accounts, eq(trades.accountId, accounts.id))
    .where(eq(trades.userId, userId))
    .orderBy(desc(trades.entryDate));

  return rows.map((r) => ({ ...r.trade, setupName: r.setupName, accountName: r.accountName }));
}
