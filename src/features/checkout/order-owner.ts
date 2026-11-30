import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { getServerSession } from "@/src/lib/auth-server";

export async function orderOwner(prepare = false) {
  const session = await getServerSession();
  if (session?.user.id) return { userId: session.user.id, guestHash: null };
  const jar = await cookies();
  const secure = process.env.NODE_ENV === "production";
  const name = secure ? "__Host-order-guest" : "order-guest";
  let token = jar.get(name)?.value;
  if (!token || !/^[0-9a-f]{64}$/.test(token)) {
    if (!prepare) return null;
    token = randomBytes(32).toString("hex");
    jar.set(name, token, {
      httpOnly: true,
      secure,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }
  return {
    userId: null,
    guestHash: createHash("sha256").update(token).digest("hex"),
  };
}
