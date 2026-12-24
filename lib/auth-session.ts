import { cookies } from "next/headers";
import { readSessionCookie } from "./session-signing";

export type SessionUser = {
  id: string;
  email: string;
};

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  return readSessionCookie(cookieStore.get("wildfolk-session")?.value);
}
