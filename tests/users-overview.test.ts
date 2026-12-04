import { describe, expect, it } from "vitest";
import { deviceKind, isActiveDevice, summarizeUser } from "@/lib/users";

const now = new Date("2026-12-04T15:00:00Z");
const day = 86_400_000;
const dev = (over: Partial<Parameters<typeof deviceKind>[0]> & { revokedAt?: Date | null; refreshExpiresAt?: Date; lastSeenAt?: Date }) => ({
  deviceType: null,
  platform: null,
  revokedAt: null,
  refreshExpiresAt: new Date(now.getTime() + 30 * day),
  lastSeenAt: new Date(now.getTime() - day),
  ...over,
});

describe("deviceKind", () => {
  it("tells the watch, the iPhone and the Claude connector apart", () => {
    expect(deviceKind({ deviceType: "apple_watch", platform: "watchos" })).toBe("watch");
    expect(deviceKind({ deviceType: null, platform: "watchos" })).toBe("watch");
    expect(deviceKind({ deviceType: "iphone", platform: "ios" })).toBe("iphone");
    expect(deviceKind({ deviceType: "mcp", platform: null })).toBe("claude");
    expect(deviceKind({ deviceType: null, platform: null })).toBe("other");
  });
});

describe("isActiveDevice", () => {
  it("counts a device until it is revoked or its refresh window closes", () => {
    expect(isActiveDevice(dev({}), now)).toBe(true);
    expect(isActiveDevice(dev({ revokedAt: now }), now)).toBe(false);
    expect(isActiveDevice(dev({ refreshExpiresAt: new Date(now.getTime() - 1) }), now)).toBe(false);
  });
});

describe("summarizeUser", () => {
  const user = {
    id: "u1",
    displayName: "Owner",
    email: null,
    role: "owner",
    createdAt: new Date("2026-12-01T00:00:00Z"),
    lastLoginAt: new Date("2026-12-03T00:00:00Z"),
  };

  it("says watch yes only for a live watch token, and takes last use from the latest signal", () => {
    const latestWatch = new Date("2026-12-04T14:00:00Z");
    const row = summarizeUser(
      user,
      [
        dev({ deviceType: "apple_watch", platform: "watchos", lastSeenAt: latestWatch }),
        dev({ deviceType: "mcp", revokedAt: new Date("2026-12-02T00:00:00Z") }),
      ],
      new Date("2026-12-04T10:00:00Z"),
      1.234,
      now
    );
    expect(row.watchConnected).toBe(true);
    expect(row.claudeConnected).toBe(false);
    expect(row.iphoneConnected).toBe(false);
    expect(row.activeDevices).toBe(1);
    expect(row.lastUseAt).toBe(latestWatch.toISOString());
    expect(row.lastLoginAt).toBe("2026-12-03T00:00:00.000Z");
    expect(row.aiSpendThisMonthUsd).toBe(1.23);
  });

  it("reports never-used people plainly", () => {
    const row = summarizeUser({ ...user, lastLoginAt: null }, [], null, 0, now);
    expect(row.lastUseAt).toBeNull();
    expect(row.watchConnected).toBe(false);
  });
});
