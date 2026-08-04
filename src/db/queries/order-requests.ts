import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orderRequestItems, orderRequests } from "@/db/schema";

export async function getOrderRequestByNo(requestNo: string) {
  const [request] = await db.select().from(orderRequests).where(eq(orderRequests.requestNo, requestNo)).limit(1);
  if (!request) return null;

  const items = await db.select().from(orderRequestItems).where(eq(orderRequestItems.requestId, request.id));

  return { request, items };
}
