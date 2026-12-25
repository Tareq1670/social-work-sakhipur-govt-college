import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";
import { sendPasswordResetEmail } from "./passwordResetEmail.js";

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  throw new Error("MONGODB_URI is required by Better Auth (client/src/lib/auth.js).");
}

// Better Auth also reads these from the environment itself; passing them
// explicitly makes the deployed origin unambiguous for cookies and JWKS.
const AUTH_URL = (
  process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_BETTER_AUTH_URL || ""
).replace(/\/+$/, "");
const IS_PRODUCTION = process.env.NODE_ENV === "production";
const TRUSTED_ORIGINS = (process.env.BETTER_AUTH_TRUSTED_ORIGINS ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const client = new MongoClient(MONGODB_URI);
await client.connect();
// Prefer an explicit database name from the URI when present; fall back to
// the driver default so a comma-separated Atlas host list (which WHATWG
// `new URL()` rejects) never breaks startup.
let dbName = "";
try {
  dbName = new URL(MONGODB_URI).pathname.replace(/^\//, "");
} catch {
  dbName = "";
}
const db = dbName ? client.db(dbName) : client.db();

export const auth = betterAuth({
  ...(AUTH_URL ? { baseURL: AUTH_URL } : {}),
  ...(TRUSTED_ORIGINS.length ? { trustedOrigins: TRUSTED_ORIGINS } : {}),
  // Cross-site production sessions need Secure + SameSite=None. In dev the
  // browser is on http://localhost, where SameSite=None without TLS is
  // rejected, so keep the safer Lax default there. `useSecureCookies` also
  // adds the __Secure- prefix (proxy.js reads both prefixed and bare names).
  advanced: {
    useSecureCookies: IS_PRODUCTION,
    defaultCookieAttributes: {
      httpOnly: true,
      secure: IS_PRODUCTION,
      sameSite: IS_PRODUCTION ? "none" : "lax",
      path: "/",
    },
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    requireEmailVerification: false,
    resetPasswordTokenExpiresIn: 60 * 30,
    // Sends the real reset URL through Resend. Failures are logged server-side
    // and swallowed by Better Auth so the HTTP response stays identical for
    // registered and unregistered addresses.
    sendResetPassword: sendPasswordResetEmail,
  },
  // Throttle the credential endpoints (TASK 6.5). Defaults are deliberately
  // generous; only the abusable auth paths get tight rules. `enabled: true`
  // keeps it on in dev too so the behaviour is testable before Phase 7.
  rateLimit: {
    enabled: true,
    window: 60,
    max: 100,
    storage: "database",
    customRules: {
      "/sign-in/email": { window: 60, max: 5 },
      "/sign-up/email": { window: 60, max: 5 },
      "/change-password": { window: 60, max: 5 },
      // Better Auth exposes the request endpoint under this path; the old
      // "/forget-password" rule never throttled real requests.
      "/request-password-reset": { window: 60, max: 3 },
      "/reset-password": { window: 60, max: 5 },
      "/change-email": { window: 60, max: 5 },
    },
  },
  // Local standalone Mongo (and the memory-server fallback) has no replica
  // set, so transactions are unavailable — keep them off.
  database: mongodbAdapter(db, { client, transaction: false }),
  // Store reset/OTP lookup identifiers as SHA-256 hashes. The raw token only
  // exists in the emailed link; a database read cannot be replayed directly.
  verification: { storeIdentifier: "hashed" },
  user: {
    modelName: "users",
    additionalFields: {
      role: { type: "string", required: false, input: false },
      isApproved: { type: "boolean", required: false, input: false },
      isBlocked: { type: "boolean", required: false, input: false },
      phone: { type: "string", required: false },
      year: { type: "string", required: false },
      section: { type: "string", required: false },
      studentId: { type: "string", required: false },
      designation: { type: "string", required: false },
      // The department is a permanent institutional value: `input: false`
      // makes /update-user reject any attempt to change it (400), and the
      // `defaultValue` keeps sign-up working for callers that still send the
      // field — on create the default is applied instead of the sent value.
      department: {
        type: "string",
        required: false,
        input: false,
        defaultValue: "Social Work",
      },
      qualifications: { type: "string", required: false },
      teacherId: { type: "string", required: false },
      avatar: { type: "string", required: false },
      bio: { type: "string", required: false },
      address: { type: "string", required: false },
      semester: { type: "string", required: false },
      expertise: { type: "string", required: false },
      subjects: { type: "string[]", required: false },
      alsoStudent: { type: "boolean", required: false },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // Admins (and moderators) can temporarily pause new registrations from
          // their dashboards. Fail only when a pause is explicitly active; never
          // block sign-up if the settings lookup itself fails.
          let adminSettings = null;
          try {
            adminSettings = await db.collection("admin_settings").findOne(
              { key: "main" },
              {
                projection: {
                  "accessControls.pauseRegistrations": 1,
                  "accessControls.registrationPauseMessage": 1,
                  "portalDefaults.requireTeacherApproval": 1,
                },
              }
            );
          } catch {
            adminSettings = null;
          }

          let pauseDoc = null;
          try {
            pauseDoc = await db.collection("moderator_settings").findOne(
              { "accessControls.pauseRegistrations": true },
              { projection: { "accessControls.registrationPauseMessage": 1 } }
            );
          } catch {
            pauseDoc = null;
          }

          const adminPaused =
            adminSettings?.accessControls?.pauseRegistrations === true;
          if (adminPaused || pauseDoc) {
            const adminMessage = String(
              adminSettings?.accessControls?.registrationPauseMessage || ""
            ).trim();
            const moderatorMessage = String(
              pauseDoc?.accessControls?.registrationPauseMessage || ""
            ).trim();
            throw new Error(
              (adminPaused ? adminMessage : "") ||
                moderatorMessage ||
                "নতুন নিবন্ধন সাময়িকভাবে বন্ধ রয়েছে। অনুগ্রহ করে পরে আবার চেষ্টা করুন।"
            );
          }

          const isTeacher = Boolean(user.designation);
          // Admins can lift the manual-approval step for new teachers; the
          // default stays "teacher accounts need approval".
          const requireTeacherApproval =
            adminSettings?.portalDefaults?.requireTeacherApproval !== false;
          return {
            data: {
              ...user,
              role: isTeacher ? "teacher" : "student",
              isApproved: isTeacher ? !requireTeacherApproval : true,
              isBlocked: false,
              department: user.department || "Social Work",
            },
          };
        },
      },
      update: {
        before: async (user) => {
          const { role, isApproved, isBlocked, ...safe } = user;
          return { data: safe };
        },
      },
    },
  },
  session: {
    cookieCache: {
      enabled: true,
      strategy: "jwt",
      maxAge: 7 * 24 * 60 * 60,
    },
  },
  plugins: [jwt()],
});