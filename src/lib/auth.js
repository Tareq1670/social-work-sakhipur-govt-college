import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGODB_URI);
await client.connect();
// Prefer an explicit database name from the URI when present; fall back to
// the driver default so a comma-separated Atlas host list (which WHATWG
// `new URL()` rejects) never breaks startup.
let dbName = "";
try {
  dbName = new URL(process.env.MONGODB_URI).pathname.replace(/^\//, "");
} catch {
  dbName = "";
}
const db = dbName ? client.db(dbName) : client.db();

export const auth = betterAuth({
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    requireEmailVerification: false,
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
      "/forget-password": { window: 60, max: 3 },
      "/reset-password": { window: 60, max: 5 },
      "/change-email": { window: 60, max: 5 },
    },
  },
  // Local standalone Mongo (and the memory-server fallback) has no replica
  // set, so transactions are unavailable — keep them off.
  database: mongodbAdapter(db, { client, transaction: false }),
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
          const isTeacher = Boolean(user.designation);
          return {
            data: {
              ...user,
              role: isTeacher ? "teacher" : "student",
              isApproved: !isTeacher,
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