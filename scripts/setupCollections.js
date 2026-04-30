/**
 * Appwrite DB setup for node-appwrite v13 (positional arguments, not object params).
 * @see https://github.com/appwrite/sdk-for-node
 */
const { Client, Databases, Permission, Role } = require("node-appwrite");
require("dotenv").config({ path: ".env.local" });

const config = {
  endpoint:
    process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || "https://cloud.appwrite.io/v1",
  projectId: process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID || "",
  databaseId: process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID || "",
  collections: {
    users: process.env.NEXT_PUBLIC_USERS_COLLECTION_ID || "users",
    patients: process.env.NEXT_PUBLIC_PATIENTS_COLLECTION_ID || "patients",
    doctors: process.env.NEXT_PUBLIC_DOCTORS_COLLECTION_ID || "doctors",
    schedules: process.env.NEXT_PUBLIC_SCHEDULES_COLLECTION_ID || "schedules",
    appointments:
      process.env.NEXT_PUBLIC_APPOINTMENTS_COLLECTION_ID || "appointments",
    auditLogs: process.env.NEXT_PUBLIC_AUDIT_LOGS_COLLECTION_ID || "auditLogs",
  },
};

const schemas = {
  users: {
    name: { type: "string", size: 255, required: true },
    email: { type: "email", required: true },
    role: {
      type: "enum",
      elements: ["ADMIN", "DOCTOR", "REGISTRAR"],
      required: true,
    },
    isActive: { type: "boolean", required: false, default: true },
    phone: { type: "string", size: 30, required: false },
    createdAt: { type: "datetime", required: true },
  },
  patients: {
    fullName: { type: "string", size: 255, required: true },
    birthDate: { type: "datetime", required: true },
    gender: { type: "enum", elements: ["male", "female"], required: true },
    phone: { type: "string", size: 30, required: true },
    policyNumber: { type: "string", size: 50, required: true },
    notes: { type: "string", size: 1000, required: false },
    createdAt: { type: "datetime", required: true },
  },
  doctors: {
    userId: { type: "string", size: 36, required: true },
    fullName: { type: "string", size: 255, required: true },
    specialization: { type: "string", size: 255, required: true },
    cabinet: { type: "string", size: 20, required: true },
    isActive: { type: "boolean", required: false, default: true },
  },
  schedules: {
    doctorId: { type: "string", size: 36, required: true },
    date: { type: "datetime", required: true },
    /** HH:MM (5 символов); size ≥ 8 стабильнее на Cloud, чем ровно 5 */
    startTime: { type: "string", size: 32, required: true },
    endTime: { type: "string", size: 32, required: true },
    slotDuration: { type: "integer", required: true, min: 5 },
    isAvailable: { type: "boolean", required: false, default: true },
  },
  appointments: {
    patientId: { type: "string", size: 36, required: true },
    doctorId: { type: "string", size: 36, required: true },
    appointmentDateTime: { type: "datetime", required: true },
    status: {
      type: "enum",
      elements: ["scheduled", "completed", "cancelled", "rescheduled"],
      required: true,
    },
    reason: { type: "string", size: 500, required: true },
    notes: { type: "string", size: 1000, required: false },
    createdAt: { type: "datetime", required: true },
  },
  auditLogs: {
    actorId: { type: "string", size: 36, required: true },
    action: { type: "string", size: 255, required: true },
    entityType: { type: "string", size: 100, required: true },
    entityId: { type: "string", size: 36, required: true },
    timestamp: { type: "datetime", required: true },
  },
};

const indexes = {
  users: [
    { key: "email", type: "unique", attributes: ["email"] },
    { key: "role", type: "key", attributes: ["role"] },
  ],
  patients: [
    { key: "policyNumber", type: "unique", attributes: ["policyNumber"] },
    { key: "phone", type: "key", attributes: ["phone"] },
  ],
  doctors: [
    { key: "userId", type: "unique", attributes: ["userId"] },
    { key: "specialization", type: "key", attributes: ["specialization"] },
  ],
  schedules: [
    { key: "doctorId", type: "key", attributes: ["doctorId"] },
    { key: "date", type: "key", attributes: ["date"] },
  ],
  appointments: [
    { key: "doctorId", type: "key", attributes: ["doctorId"] },
    { key: "patientId", type: "key", attributes: ["patientId"] },
    { key: "status", type: "key", attributes: ["status"] },
  ],
  auditLogs: [
    { key: "actorId", type: "key", attributes: ["actorId"] },
    { key: "entityType", type: "key", attributes: ["entityType"] },
  ],
};

const defaultPermissions = [
  Permission.read(Role.any()),
  Permission.create(Role.users()),
  Permission.update(Role.users()),
  Permission.delete(Role.users()),
];

const client = new Client()
  .setEndpoint(config.endpoint)
  .setProject(config.projectId)
  .setKey(process.env.APPWRITE_API_KEY);

const databases = new Databases(client);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Appwrite: attribute status is usually processing → available (может занять минуты на Cloud). */
function isAttributeReady(status) {
  return status === "available";
}

async function waitAttributeAvailable(databaseId, collectionId, key, maxWaitSec = 600) {
  const started = Date.now();
  const deadline = started + maxWaitSec * 1000;
  let lastStatus = "";
  let lastLog = 0;
  let warnedSlow = false;
  while (Date.now() < deadline) {
    const attr = await databases.getAttribute(databaseId, collectionId, key);
    const status = attr && attr.status;
    if (isAttributeReady(status)) return;
    if (status === "failed") {
      throw new Error(`Attribute "${key}" failed to build in Appwrite`);
    }
    if (status === "stuck") {
      throw new Error(
        `Attribute "${key}" is stuck in Appwrite. Откройте консоль → Databases → коллекцию → атрибуты, удалите проблемный атрибут или пересоздайте коллекцию (npm run db:reset-setup).`
      );
    }
    const now = Date.now();
    const elapsed = Math.round((now - started) / 1000);
    if (!warnedSlow && status === "processing" && elapsed > 90) {
      warnedSlow = true;
      console.log(
        "    (на Appwrite Cloud атрибуты иногда висят в processing 2–10+ минут — это очередь сервера, не баг скрипта)"
      );
    }
    if (status !== lastStatus || now - lastLog > 8000) {
      console.log(
        `    … ожидание атрибута "${key}", статус=${status || "(нет)"} (${elapsed}s / max ${maxWaitSec}s)`
      );
      lastStatus = status || "";
      lastLog = now;
    }
    await sleep(2000);
  }
  throw new Error(
    `Timeout waiting for attribute "${key}" (>${maxWaitSec}s). В консоли Appwrite проверьте статус атрибута.`
  );
}

function isAlreadyExistsError(err) {
  const msg = (err && err.message) || "";
  return err && (err.code === 409 || msg.includes("already exists"));
}

async function ensureCollection(collectionId, displayName) {
  try {
    await databases.getCollection(config.databaseId, collectionId);
    console.log(`  Collection exists: ${collectionId}`);
  } catch {
    await databases.createCollection(
      config.databaseId,
      collectionId,
      displayName,
      defaultPermissions,
      false,
      true
    );
    console.log(`  Created collection: ${collectionId}`);
  }
}

async function createOneAttribute(databaseId, collectionId, key, schema) {
  const req = !!schema.required;
  const def = schema.default;

  console.log(`    → создаём атрибут "${key}" (${schema.type})…`);

  switch (schema.type) {
    case "string":
      await databases.createStringAttribute(
        databaseId,
        collectionId,
        key,
        schema.size || 255,
        req,
        def,
        false,
        false
      );
      break;
    case "email":
      await databases.createEmailAttribute(
        databaseId,
        collectionId,
        key,
        req,
        def,
        false
      );
      break;
    case "enum":
      await databases.createEnumAttribute(
        databaseId,
        collectionId,
        key,
        schema.elements,
        req,
        def,
        false
      );
      break;
    case "boolean":
      await databases.createBooleanAttribute(
        databaseId,
        collectionId,
        key,
        req,
        def === undefined ? undefined : def,
        false
      );
      break;
    case "datetime":
      await databases.createDatetimeAttribute(
        databaseId,
        collectionId,
        key,
        req,
        def,
        false
      );
      break;
    case "integer":
      await databases.createIntegerAttribute(
        databaseId,
        collectionId,
        key,
        req,
        schema.min,
        schema.max,
        def,
        false
      );
      break;
    default:
      throw new Error(`Unknown attribute type: ${schema.type}`);
  }
  await waitAttributeAvailable(databaseId, collectionId, key, 600);
}

async function setupCollectionAttributes(collectionName, collectionId) {
  const schema = schemas[collectionName];
  if (!schema) return;

  for (const [key, sch] of Object.entries(schema)) {
    try {
      await createOneAttribute(config.databaseId, collectionId, key, sch);
      console.log(`    Attribute ready: ${key}`);
    } catch (err) {
      if (isAlreadyExistsError(err)) {
        console.log(`    Attribute exists (skip): ${key}`);
        try {
          await waitAttributeAvailable(config.databaseId, collectionId, key, 600);
        } catch {}
      } else {
        console.error(`    Attribute error ${key}:`, err.message || err);
        throw err;
      }
    }
    /** Пауза снижает затор очереди атрибутов на Appwrite Cloud */
    await sleep(2000);
    if (sch.type === "datetime") await sleep(2500);
  }
}

async function setupIndexes(collectionName, collectionId) {
  const list = indexes[collectionName];
  if (!list) return;
  for (const idx of list) {
    try {
      await databases.createIndex(
        config.databaseId,
        collectionId,
        idx.key,
        idx.type,
        idx.attributes,
        idx.orders || idx.attributes.map(() => "ASC")
      );
      console.log(`    Index: ${idx.key}`);
    } catch (err) {
      if (isAlreadyExistsError(err)) {
        console.log(`    Index exists (skip): ${idx.key}`);
      } else {
        console.error(`    Index error ${idx.key}:`, err.message || err);
      }
    }
    await sleep(2000);
  }
}

async function setup() {
  if (!config.databaseId || !config.projectId) {
    throw new Error("Заполните NEXT_PUBLIC_APPWRITE_DATABASE_ID и NEXT_PUBLIC_APPWRITE_PROJECT_ID в .env.local");
  }
  if (!process.env.APPWRITE_API_KEY) {
    throw new Error("Заполните APPWRITE_API_KEY в .env.local");
  }

  console.log("Настройка коллекций и атрибутов...\n");

  for (const [name, collectionId] of Object.entries(config.collections)) {
    console.log(`\n[${name}] id=${collectionId}`);
    await ensureCollection(collectionId, name);
    await setupCollectionAttributes(name, collectionId);
    await setupIndexes(name, collectionId);
  }

  console.log("\nГотово: схема БД применена. Запустите npm run db:seed при необходимости.");
}

async function reset() {
  const order = [
    "appointments",
    "schedules",
    "doctors",
    "patients",
    "auditLogs",
    "users",
  ];
  for (const name of order) {
    const collectionId = config.collections[name];
    if (!collectionId) continue;
    try {
      await databases.deleteCollection(config.databaseId, collectionId);
      console.log(`Удалена коллекция: ${name} (${collectionId})`);
    } catch (err) {
      console.log(`Пропуск ${name}:`, err.message || err);
    }
  }
}

function checkEnv() {
  const missing = [
    "NEXT_PUBLIC_APPWRITE_ENDPOINT",
    "NEXT_PUBLIC_APPWRITE_PROJECT_ID",
    "NEXT_PUBLIC_APPWRITE_DATABASE_ID",
    "APPWRITE_API_KEY",
  ].filter((k) => !process.env[k]);
  if (missing.length) {
    console.error("Нет переменных в .env.local:", missing.join(", "));
    process.exit(1);
  }
}

async function main() {
  checkEnv();
  const cmd = process.argv[2] || "setup";

  if (cmd === "reset") {
    await reset();
    return;
  }
  if (cmd === "reset-setup") {
    await reset();
    console.log("Пауза 3 с перед созданием...");
    await sleep(3000);
    await setup();
    return;
  }
  if (cmd === "setup") {
    await setup();
    return;
  }

  console.log("Использование:");
  console.log("  node scripts/setupCollections.js setup        — создать/добавить атрибуты");
  console.log("  node scripts/setupCollections.js reset        — удалить коллекции");
  console.log("  node scripts/setupCollections.js reset-setup  — reset + setup");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
