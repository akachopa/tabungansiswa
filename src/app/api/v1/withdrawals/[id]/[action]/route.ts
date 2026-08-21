import { jsonFail, jsonOk, requireApiSession } from "@/lib/api";
import { requireSchoolId } from "@/lib/tenant";
import { decideWithdrawal, payWithdrawal } from "@/services/withdrawal";

async function run(
  params: Promise<{ id: string }>,
  action: "approve" | "reject" | "pay",
) {
  const session = await requireApiSession();
  if (session instanceof Response) return session;
  const schoolId = requireSchoolId(session);
  const { id } = await params;
  try {
    if (action === "pay") {
      return jsonOk(await payWithdrawal({ schoolId, withdrawalId: Number(id), userId: session.userId }));
    }
    return jsonOk(
      await decideWithdrawal({
        schoolId,
        withdrawalId: Number(id),
        userId: session.userId,
        decision: action === "approve" ? "approved" : "rejected",
      }),
    );
  } catch (e) {
    return jsonFail(e instanceof Error ? e.message : "Error", 422);
  }
}

export async function POST(req: Request, ctx: { params: Promise<{ id: string; action: string }> }) {
  const { action, id } = await ctx.params;
  if (!["approve", "reject", "pay"].includes(action)) return jsonFail("Unknown action", 404);
  return run(Promise.resolve(id).then((v) => ({ id: v })), action as "approve" | "reject" | "pay");
}
