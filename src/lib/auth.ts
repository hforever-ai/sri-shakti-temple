import crypto from "node:crypto";
import { cookies } from "next/headers";
import appConfig from "@config/app_config.json";
import { queryOne, queryRows } from "@/lib/db";
import { AuthenticationError, AuthorizationError } from "@/lib/errors";

export interface SessionUser {
  id: string;
  email: string;
  fullName: string;
  preferredLocale: string;
  readingProfile: string;
  roles: string[];
  familyId: string | null;
}

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 16) {
    throw new AuthenticationError("SESSION_SECRET is missing or too short.");
  }
  return secret;
}

export function verifyPasswordPbkdf2(password: string, storedHash: string): boolean {
  const parts = storedHash.split("$");
  if (parts.length !== 4 || parts[0] !== "pbkdf2_sha256") {
    return false;
  }
  const iterations = Number(parts[1]);
  const saltHex = parts[2];
  const expectedHex = parts[3];
  if (!Number.isFinite(iterations) || iterations < 10000) {
    return false;
  }
  const derived = crypto.pbkdf2Sync(password, Buffer.from(saltHex, "hex"), iterations, 32, "sha256");
  const expected = Buffer.from(expectedHex, "hex");
  if (derived.length !== expected.length) {
    return false;
  }
  return crypto.timingSafeEqual(derived, expected);
}

export function hashToken(rawToken: string): string {
  return crypto.createHmac("sha256", getSessionSecret()).update(rawToken).digest("hex");
}

export async function createAuthSession(
  userId: string,
  userAgent: string | null,
  ipAddress: string | null
): Promise<{ rawToken: string; expiresAt: Date }> {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + appConfig.sessionTtlDays * 86400 * 1000);

  await queryOne(
    `INSERT INTO auth_sessions (user_id, token_hash, user_agent, ip_address, expires_at)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id`,
    [userId, tokenHash, userAgent, ipAddress, expiresAt.toISOString()]
  );

  await queryOne("UPDATE users SET last_login_at = now() WHERE id = $1", [userId]);
  return { rawToken, expiresAt };
}

export async function getCurrentSessionUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const rawToken = store.get(appConfig.sessionCookieName)?.value;
  if (!rawToken) {
    return null;
  }
  const tokenHash = hashToken(rawToken);
  const userRow = await queryOne<{
    id: string;
    email: string;
    full_name: string;
    preferred_locale: string;
    reading_profile: string;
    family_id: string | null;
  }>(
    `SELECT u.id, u.email, u.full_name, u.preferred_locale, u.reading_profile, f.id AS family_id
     FROM auth_sessions s
     JOIN users u ON u.id = s.user_id
     LEFT JOIN families f ON f.primary_user_id = u.id
     WHERE s.token_hash = $1
       AND s.revoked_at IS NULL
       AND s.expires_at > now()
       AND u.is_active = TRUE
     LIMIT 1`,
    [tokenHash]
  );

  if (!userRow) {
    return null;
  }

  const roleRows = await queryRows<{ role_code: string }>(
    `SELECT role_code FROM user_roles WHERE user_id = $1`,
    [userRow.id]
  );

  return {
    id: userRow.id,
    email: userRow.email,
    fullName: userRow.full_name,
    preferredLocale: userRow.preferred_locale,
    readingProfile: userRow.reading_profile,
    roles: roleRows.map((r) => r.role_code),
    familyId: userRow.family_id,
  };
}

export async function requireStaffRole(allowedRoles: string[]): Promise<SessionUser> {
  const user = await getCurrentSessionUser();
  if (!user) {
    throw new AuthenticationError("Staff authentication required.");
  }
  const hasRole = user.roles.some((r) => allowedRoles.includes(r) || r === "SUPER_ADMIN");
  if (!hasRole) {
    throw new AuthorizationError("Insufficient staff role privileges.");
  }
  return user;
}
