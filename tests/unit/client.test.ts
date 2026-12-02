import { afterEach, expect, test, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  adapter: { kind: "adapter" },
  client: { kind: "client", $queryRaw: vi.fn() },
  PrismaPg: vi.fn(),
  PrismaClient: vi.fn(),
}));

vi.mock("@prisma/adapter-pg", () => ({ PrismaPg: mocks.PrismaPg }));
vi.mock("@/generated/prisma", () => ({
  PrismaClient: mocks.PrismaClient,
}));

const databaseUrl =
  "postgresql://local-only:local-only@127.0.0.1:5432/windri_test";

function removeDatabaseUrl() {
  vi.stubEnv("DATABASE_URL", "");
  delete process.env.DATABASE_URL;
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetAllMocks();
  vi.useRealTimers();
  vi.resetModules();
});

test("rejects missing DATABASE_URL before creating the adapter", async () => {
  removeDatabaseUrl();
  await expect(import("@/lib/client")).rejects.toThrow("DATABASE_URL");
  expect(mocks.PrismaPg).not.toHaveBeenCalled();
});

test("rejects blank DATABASE_URL before creating the adapter", async () => {
  vi.stubEnv("DATABASE_URL", "   ");
  await expect(import("@/lib/client")).rejects.toThrow("DATABASE_URL");
  expect(mocks.PrismaPg).not.toHaveBeenCalled();
});

test("exports the configured Prisma client", async () => {
  prepareHealth();
  const { prisma } = await import("@/lib/client");
  expect(prisma).toBe(mocks.client);
  expect((await import("@/lib/client")).prisma).toBe(prisma);
  expect(mocks.PrismaPg).toHaveBeenCalledTimes(1);
  expect(mocks.PrismaPg).toHaveBeenCalledWith({
    connectionString: databaseUrl,
  });
  expect(mocks.PrismaClient).toHaveBeenCalledTimes(1);
});

test("serializes BIGINT values as exact decimal strings", async () => {
  const { bigintJsonReplacer } = await import("@/lib/serialize");
  const json = JSON.stringify({ id: 9007199254740993n }, bigintJsonReplacer);

  expect(json).toBe('{"id":"9007199254740993"}');
});

test("handles root-level and negative BIGINT values", async () => {
  const { bigintJsonReplacer } = await import("@/lib/serialize");
  expect(JSON.stringify(0n, bigintJsonReplacer)).toBe('"0"');
  expect(JSON.stringify(-9007199254740993n, bigintJsonReplacer)).toBe(
    '"-9007199254740993"',
  );
});

test("serializes nested BIGINT values and preserves other JSON values", async () => {
  const { bigintJsonReplacer } = await import("@/lib/serialize");
  const json = JSON.stringify(
    {
      ids: [1n, 9223372036854775807n],
      label: "windri",
      active: true,
    },
    bigintJsonReplacer,
  );

  expect(json).toBe(
    '{"ids":["1","9223372036854775807"],"label":"windri","active":true}',
  );
});

function prepareHealth() {
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("DATABASE_URL", databaseUrl);
  mocks.PrismaPg.mockImplementation(function () {
    return mocks.adapter;
  });
  mocks.PrismaClient.mockImplementation(function () {
    return mocks.client;
  });
}

test("returns 200 only after a real probe result and disables caching", async () => {
  prepareHealth();
  mocks.client.$queryRaw.mockResolvedValue([{ ok: 1 }]);
  const { GET } = await import("@/app/api/health/route");
  const response = await GET();
  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(await response.json()).toEqual({ status: "ok", database: "up" });
  expect(mocks.client.$queryRaw).toHaveBeenCalledTimes(1);
});

test("returns 503 without leaking connection error details", async () => {
  prepareHealth();
  mocks.client.$queryRaw.mockRejectedValue(
    new Error("private test diagnostic"),
  );
  const { GET } = await import("@/app/api/health/route");
  const response = await GET();
  expect(response.status).toBe(503);
  expect(await response.json()).toEqual({
    status: "unavailable",
    database: "down",
  });
});

test("fails closed if the probe returns an unexpected result", async () => {
  prepareHealth();
  mocks.client.$queryRaw.mockResolvedValue([]);
  const { GET } = await import("@/app/api/health/route");
  expect((await GET()).status).toBe(503);
});

test("returns 503 when the probe exceeds its deadline", async () => {
  prepareHealth();
  vi.useFakeTimers();
  mocks.client.$queryRaw.mockReturnValue(new Promise(() => {}));
  const { GET } = await import("@/app/api/health/route");
  const pending = GET();
  await vi.waitFor(() => expect(mocks.client.$queryRaw).toHaveBeenCalled());
  await vi.advanceTimersByTimeAsync(5000);
  expect((await pending).status).toBe(503);
});

test("is unavailable outside development without querying the database", async () => {
  prepareHealth();
  vi.stubEnv("NODE_ENV", "production");
  const { GET } = await import("@/app/api/health/route");
  expect((await GET()).status).toBe(404);
  expect(mocks.PrismaClient).not.toHaveBeenCalled();
});
