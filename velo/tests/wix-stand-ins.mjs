// Pretend versions of the Wix parts (data, email, payment links, media, members, secrets), held in memory.
// Nothing here touches the internet. Import this file before any backend file.
import { registerHooks } from "node:module";
import { existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const backend = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../backend");

export const world = {};
export function reset() {
  Object.assign(world, {
    tables: {}, seq: 0,
    emails: [], emailFails: null, emailAnswerLost: false, emailKeys: new Map(),
    links: new Map(), linkFails: null, linkCheckFails: null, switchOffFails: null,
    before: null, afterRead: null, afterLinkCheck: null, afterLinkMade: null,
    uploads: [],
    secrets: { businessAlertEmail: "jack.private@example.com" },
    member: null, admin: false
  });
}
reset();
globalThis.__wix = world;

const copy = (x) => structuredClone(x);
const table = (name) => (world.tables[name] = world.tables[name] || new Map());
const num = (v) => (v instanceof Date ? v.getTime() : v);

// every field any test has saved, so the set up guide can be checked against it
export const fieldsSeen = {};
const noteFields = (name, item) => Object.entries(item).forEach(([k, v]) => {
  if (v !== undefined && v !== null && !k.startsWith("_")) (fieldsSeen[name] = fieldsSeen[name] || {})[k] = Array.isArray(v) ? "Array" : v instanceof Date ? "Date and time" : { string: "Text", number: "Number", boolean: "Boolean", object: "Object" }[typeof v];
});

function checkOpts(o) {
  // every collection is admin only, so forgetting suppressAuth would break on the real site
  if (!o || o.suppressAuth !== true) throw new Error("WDE0027: permission denied, suppressAuth is missing");
}

function query(name) {
  const tests = [];
  let max = 50, from = 0, order = null;
  const q = {
    eq: (f, v) => (tests.push((r) => num(r[f]) === num(v)), q),
    ne: (f, v) => (tests.push((r) => num(r[f]) !== num(v)), q),
    ge: (f, v) => (tests.push((r) => num(r[f]) >= num(v)), q),
    lt: (f, v) => (tests.push((r) => num(r[f]) < num(v)), q),
    gt: (f, v) => (tests.push((r) => num(r[f]) > num(v)), q),
    hasSome: (f, vs) => (tests.push((r) => (Array.isArray(r[f]) ? r[f] : [r[f]]).some((x) => vs.includes(x))), q),
    ascending: (...f) => ((order = [f, 1]), q),
    descending: (...f) => ((order = [f, -1]), q),
    limit: (n) => {
      if (n > 1000) throw new Error("WDE0092: the limit is 1000");
      max = n;
      return q;
    },
    skip: (n) => ((from = n), q),
    async find(o) {
      checkOpts(o);
      let items = [...table(name).values()].filter((r) => tests.every((t) => t(r)));
      if (order) items.sort((a, b) => {
        const f = order[0].find((x) => num(a[x]) !== num(b[x]));
        return f ? (num(a[f]) > num(b[f]) ? 1 : -1) * order[1] : 0;
      });
      const found = copy(items.slice(from, from + max));
      if (world.afterRead) await world.afterRead(name, found);
      return { items: found, hasNext: () => false };
    },
    async count(o) {
      checkOpts(o);
      return [...table(name).values()].filter((r) => tests.every((t) => t(r))).length;
    }
  };
  return q;
}

export const wixData = {
  query,
  async get(name, id, o) {
    checkOpts(o);
    const r = table(name).get(id);
    const found = r ? copy(r) : null;
    if (world.afterRead) await world.afterRead(name, found ? [found] : []);
    return found;
  },
  async insert(name, item, o) {
    checkOpts(o);
    if (world.before) await world.before(name, item);
    const _id = item._id || `id-${++world.seq}`;
    if (table(name).has(_id)) throw new Error("WDE0074: An item with _id already exists");
    const row = Object.assign({}, copy(item), { _id, _createdDate: new Date(), _updatedDate: new Date() });
    noteFields(name, item);
    table(name).set(_id, row);
    return copy(row);
  },
  async bulkInsert(name, items, o) {
    checkOpts(o);
    if (items.length > 1000) throw new Error("WDE0092: bulkInsert takes up to 1000 items");
    const inserted = [];
    for (const item of items) inserted.push((await wixData.insert(name, item, o))._id);
    return { inserted: inserted.length, insertedItemIds: inserted, errors: [] };
  },
  async update(name, item, o) {
    checkOpts(o);
    if (world.before) await world.before(name, item);
    if (!table(name).has(item._id)) throw new Error("WDE0073: item does not exist");
    const row = Object.assign({}, copy(item), { _updatedDate: new Date() });
    noteFields(name, item);
    table(name).set(item._id, row);
    return copy(row);
  },
  async remove(name, id, o) {
    checkOpts(o);
    table(name).delete(id);
  }
};

const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export const elevated = new WeakSet();
export const auth = {
  elevate(fn) {
    return async (...args) => fn.call({ elevated: true }, ...args);
  }
};

export const emailTransmissions = {
  async sendEmailTransmission(mail, options) {
    if (!this || !this.elevated) throw new Error("Not allowed without elevate");
    if (!GUID.test(options.idempotencyKey)) throw new Error("idempotencyKey must be a GUID");
    for (const f of ["emailSubject", "emailHtmlContent", "toRecipients", "type"]) if (!mail[f]) throw new Error(`${f} is required`);
    if (mail.emailSubject.length > 200 || mail.senderName.length > 50) throw new Error("too long");
    if (world.emailFails) {
      const e = world.emailFails(mail);
      if (e) throw e;
    }
    // Wix remembers a key for about an hour
    if (!(Date.now() - world.emailKeys.get(options.idempotencyKey) < 36e5)) {
      world.emailKeys.set(options.idempotencyKey, Date.now());
      world.emails.push({ to: mail.toRecipients[0].emailAddress, replyTo: mail.replyTo.emailAddress, sender: mail.senderEmailAddress, subject: mail.emailSubject, html: mail.emailHtmlContent, text: mail.emailTextContent });
    }
    if (world.emailAnswerLost) throw new Error("The answer from Wix never came back");
    return { emailTransmission: { _id: `email-${world.emails.length}`, status: "ACCEPTED" } };
  }
};

export const paymentLinks = {
  async createPaymentLink(p) {
    if (!this || !this.elevated) throw new Error("Not allowed without elevate");
    if (world.linkFails) throw new Error(world.linkFails);
    const item = p.ecomPaymentLink.lineItems[0];
    if (p.type !== "ECOM" || item.type !== "CUSTOM" || !/^\d+\.\d\d$/.test(item.customItem.price) || !(p.expirationDate instanceof Date)) throw new Error("INVARIANT_VIOLATION");
    const _id = `link-${world.links.size + 1}`;
    const link = { ...copy(p), _id, status: "ACTIVE", totalReceived: { amount: "0", paymentCount: 0 }, links: { url: `https://pay.example/${_id}` } };
    world.links.set(_id, link);
    if (world.afterLinkMade) await world.afterLinkMade(_id);
    return copy(link);
  },
  async getPaymentLink(id) {
    if (!this || !this.elevated) throw new Error("Not allowed without elevate");
    if (world.linkCheckFails) throw new Error(world.linkCheckFails);
    const l = world.links.get(id);
    if (!l) throw new Error("PAYMENT_LINK_NOT_FOUND");
    if (l.status === "ACTIVE" && l.expirationDate < new Date()) l.status = "EXPIRED";
    const answer = copy(l);
    if (world.afterLinkCheck) await world.afterLinkCheck();
    return answer;
  },
  async deactivatePaymentLink(id) {
    if (!this || !this.elevated) throw new Error("Not allowed without elevate");
    if (world.switchOffFails) throw new Error(world.switchOffFails);
    if (world.links.get(id).status !== "ACTIVE") throw new Error("INVALID_ACTION_NOT_ACTIVE");
    world.links.get(id).status = "INACTIVE";
  }
};

// The business pays. amount lets a test pretend the wrong sum arrived.
export function payLink(id, amount) {
  const l = world.links.get(id);
  l.status = "PAID";
  l.totalReceived = { amount: amount || l.ecomPaymentLink.lineItems[0].customItem.price, paymentCount: 1 };
}

export const currentMember = {
  async getMember() {
    return world.member;
  },
  async getRoles() {
    return world.admin ? [{ title: "Admin" }] : [];
  }
};
export const mediaManager = {
  async upload(folder, buffer, name) {
    world.uploads.push({ folder, name, size: buffer.length });
    return { fileUrl: `wix:image://v1/${name}/${name}` };
  }
};
export async function getSecret(name) {
  if (!(name in world.secrets)) throw new Error("Secret not found");
  return world.secrets[name];
}
export const Permissions = { Anyone: "Anyone", SiteMember: "SiteMember", Admin: "Admin" };
export const webMethod = (permission, fn) => fn;

const me = import.meta.url;
const SPECIAL = {
  "wix-data": `export { wixData as default } from ${JSON.stringify(me)};`,
  "wix-web-module": `export { Permissions, webMethod } from ${JSON.stringify(me)};`,
  "wix-members-backend": `export { currentMember } from ${JSON.stringify(me)};`,
  "wix-media-backend": `export { mediaManager } from ${JSON.stringify(me)};`,
  "wix-secrets-backend": `export { getSecret } from ${JSON.stringify(me)};`,
  "wix-crm-backend": `export const triggeredEmails = { emailMember: async () => {}, emailContact: async () => {} }; export const contacts = { appendOrCreateContact: async () => ({ contactId: "c" }) };`,
  "@wix/email-transmissions": `export { emailTransmissions } from ${JSON.stringify(me)};`,
  "@wix/get-paid": `export { paymentLinks } from ${JSON.stringify(me)};`,
  "@wix/essentials": `export { auth } from ${JSON.stringify(me)};`
};

registerHooks({
  resolve(specifier, context, next) {
    if (SPECIAL[specifier]) return { url: "data:text/javascript," + encodeURIComponent(SPECIAL[specifier]), shortCircuit: true, format: "module" };
    if (specifier.startsWith("backend/")) {
      const file = path.join(backend, `${specifier.slice(8)}.js`);
      if (!existsSync(file)) throw new Error(`No such backend file: ${specifier}`);
      return { url: pathToFileURL(file).href, shortCircuit: true, format: "module" };
    }
    return next(specifier, context);
  }
});
