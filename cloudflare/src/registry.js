import { DurableObject } from "cloudflare:workers";
import { randomInt } from "node:crypto";

/**
 * Registry — globaler Index ueber alle Raeume.
 *
 * Ersetzt die beiden globalen Maps aus server.ts:
 *   rooms: Map<code, room>            -> hier: Set der vergebenen Codes
 *   Suche nach state.hostKey          -> hier: hostKey -> code
 *
 * Ausserdem das Limit von 200 gleichzeitigen Raeumen.
 */
export class Registry extends DurableObject {
  async create() {
    const rooms = (await this.ctx.storage.get("rooms")) ?? {};
    const keys = (await this.ctx.storage.get("keys")) ?? {};
    const now = Date.now();
    const expired = new Set(
      Object.entries(rooms)
        // Migrate entries created by the earlier registry version, which
        // only stored createdAt and otherwise occupied slots forever.
        .filter(([, room]) => {
          const expiresAt = room.expiresAt ?? (room.createdAt ? room.createdAt + 120_000 : 0);
          return expiresAt > 0 && expiresAt <= now;
        })
        .map(([code]) => code),
    );
    for (const code of expired) delete rooms[code];
    for (const [key, code] of Object.entries(keys)) {
      if (expired.has(code)) delete keys[key];
    }
    if (expired.size) {
      await this.ctx.storage.put("rooms", rooms);
      await this.ctx.storage.put("keys", keys);
    }
    if (Object.keys(rooms).length >= 200) return null;

    let code;
    do {
      code = String(randomInt(100000, 1000000));
    } while (rooms[code]);

    rooms[code] = { createdAt: now, expiresAt: now + 120_000 };
    await this.ctx.storage.put("rooms", rooms);
    return code;
  }

  async hasRoom(code) {
    const rooms = (await this.ctx.storage.get("rooms")) ?? {};
    const room = rooms[code];
    if (!room) return false;
    const expiresAt = room.expiresAt ?? (room.createdAt ? room.createdAt + 120_000 : 0);
    if (expiresAt > 0 && expiresAt <= Date.now()) {
      delete rooms[code];
      await this.ctx.storage.put("rooms", rooms);
      const keys = (await this.ctx.storage.get("keys")) ?? {};
      for (const [key, roomCode] of Object.entries(keys)) {
        if (roomCode === code) delete keys[key];
      }
      await this.ctx.storage.put("keys", keys);
      return false;
    }
    return true;
  }

  async touch(code) {
    const rooms = (await this.ctx.storage.get("rooms")) ?? {};
    if (!rooms[code]) return false;
    rooms[code].expiresAt = Date.now() + 120_000;
    await this.ctx.storage.put("rooms", rooms);
    return true;
  }

  async claimHostKey(hostKey, code) {
    const keys = (await this.ctx.storage.get("keys")) ?? {};
    if (keys[hostKey]) return false;
    keys[hostKey] = code;
    await this.ctx.storage.put("keys", keys);
    return true;
  }

  async resolveHostKey(hostKey) {
    const keys = (await this.ctx.storage.get("keys")) ?? {};
    const code = keys[hostKey];
    return code && await this.hasRoom(code) ? code : null;
  }

  async releaseHostKey(hostKey) {
    const keys = (await this.ctx.storage.get("keys")) ?? {};
    delete keys[hostKey];
    await this.ctx.storage.put("keys", keys);
  }

  async release(code, hostKey) {
    const rooms = (await this.ctx.storage.get("rooms")) ?? {};
    delete rooms[code];
    await this.ctx.storage.put("rooms", rooms);
    if (hostKey) await this.releaseHostKey(hostKey);
  }
}
