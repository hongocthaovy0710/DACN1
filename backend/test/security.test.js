import { after, before, beforeEach, mock, test } from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { createPrintableHtml } from "../../client/src/utils/printableTrip.js";
import { addDaysToDateInput, getTodayDateInput } from "../../client/src/utils/tripHelpers.js";

// Route tests never connect to Firebase or Gemini, or load production credentials.
const records = new Map();
const clone = (value) => structuredClone(value);
const snapshot = (id) => ({ id, exists: records.has(id), data: () => clone(records.get(id)) });
const collection = (filters = []) => ({
  doc: (id) => ({ id, get: async () => snapshot(id), set: async (data) => records.set(id, clone(data)) }),
  where: (field, op, value) => collection([...filters, [field, value]]),
  limit: () => collection(filters),
  orderBy: () => collection(filters),
  get: async () => {
    const docs = [...records.keys()].filter((id) => filters.every(([field, value]) => records.get(id)[field] === value)).map(snapshot);
    return { docs, empty: docs.length === 0 };
  },
});
const db = {
  collection: () => collection(),
  runTransaction: async (fn) => {
    const writes = [];
    const result = await fn({
      get: async (ref) => snapshot(ref.id),
      update: (ref, data) => writes.push(() => records.set(ref.id, { ...records.get(ref.id), ...clone(data) })),
      delete: (ref) => writes.push(() => records.delete(ref.id)),
    });
    writes.forEach((write) => write());
    return result;
  },
};
const owner = { uid: "owner", email: "owner@example.test", email_verified: true };
mock.module(new URL("../src/config/firebase.js", import.meta.url).href, {
  exports: { db, default: { auth: () => ({ verifyIdToken: async (token, checkRevoked) => {
    assert.equal(checkRevoked, true);
    if (token === "owner-token") return owner;
    if (token === "other-token") return { ...owner, uid: "other", email: "other@example.test" };
    if (token === "unverified-token") return { ...owner, email_verified: false };
    throw new Error("Invalid or revoked token");
  } }) } },
});
mock.module(new URL("../src/services/geminiService.js", import.meta.url).href, {
  exports: { generateTripWithAI: async () => ({ travelPlan: { itinerary: [], hotelsOptions: [] } }) },
});
const { default: tripRoutes } = await import("../src/routes/tripRoutes.js");
const { default: adminRoutes } = await import("../src/routes/adminRoutes.js");
let server;
let base;
before(async () => {
  process.env.ADMIN_USER = "review-admin";
  process.env.ADMIN_PASSWORD = "test-only-strong-password";
  const app = express();
  app.use(express.json());
  app.use("/api/trips", tripRoutes);
  app.use("/api/admin", adminRoutes);
  server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}/api`;
});
after(() => new Promise((resolve) => server.close(resolve)));
beforeEach(() => {
  records.clear();
  records.set("trip", {
    id: "trip", userId: owner.uid, userEmail: owner.email,
    userSelection: { destination: "Da Nang", noOfDays: 2, traveler: "Solo", budget: "Budget" },
    tripData: { travelPlan: { itinerary: [], hotelsOptions: [] } },
    shareId: "public-link", shareEnabled: true,
    tripReview: "Private reflection", budgetPlan: { totalBudget: 1000 },
    bookedHotel: { hotelName: "Test hotel", status: "pending" },
    transportBookings: [{ id: "ride", status: "pending", pickup: "Private pickup" }],
  });
});
const request = async (path, { token, method = "GET", body } = {}) => {
  const response = await fetch(base + path, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  return { status: response.status, body: await response.json() };
};
const login = async () => {
  const result = await request("/admin/login", { method: "POST", body: { username: process.env.ADMIN_USER, password: process.env.ADMIN_PASSWORD } });
  assert.equal(result.status, 200);
  return result.body.token;
};

test("protected routes reject anonymous requests, fake admin tokens and user tokens", async () => {
  for (const [path, method] of [["/trips/my-trips", "GET"], ["/trips/trip", "GET"], ["/trips/trip", "PUT"], ["/trips/trip", "DELETE"], ["/trips/generate", "POST"], ["/admin/trips", "GET"], ["/admin/trips/trip/hotel", "PATCH"], ["/admin/trips/trip/transport/ride", "PATCH"]]) {
    assert.equal((await request(path, { method, body: method === "GET" ? undefined : {} })).status, 401, path);
  }
  for (const token of ["admin-session-token", "owner-token", "invalid"])
    assert.equal((await request("/admin/trips", { token })).status, 401);
});

test("user token validation rejects invalid, revoked and unverified identities", async () => {
  assert.equal((await request("/trips/trip", { token: "invalid" })).status, 401);
  assert.equal((await request("/trips/trip", { token: "unverified-token" })).status, 403);
});

test("other users cannot read, change or delete a trip", async () => {
  for (const method of ["GET", "PUT", "DELETE"]) {
    assert.equal((await request("/trips/trip", { token: "other-token", method, ...(method === "PUT" ? { body: { tripReview: "changed" } } : {}) })).status, 403);
  }
  assert.equal(records.get("trip").tripReview, "Private reflection");
});

test("trip lists use verified identity rather than query email; legacy email owners still work", async () => {
  const result = await request("/trips/my-trips?email=owner@example.test", { token: "other-token" });
  assert.deepEqual(result.body.trips, []);
  delete records.get("trip").userId;
  assert.equal((await request("/trips/trip", { token: "owner-token" })).status, 200);
});

test("owners can edit notes but cannot overwrite ownership, AI data or dotted fields", async () => {
  assert.equal((await request("/trips/trip", { token: "owner-token", method: "PUT", body: { tripReview: "Updated" } })).status, 200);
  for (const field of ["userEmail", "userId", "id", "tripData", "bookedHotel.status", "shareId"]) {
    assert.equal((await request("/trips/trip", { token: "owner-token", method: "PUT", body: { [field]: "forged" } })).status, 400, field);
  }
  assert.equal(records.get("trip").userId, "owner");
});

test("new hotel requests cannot forge approval, payment or reviewer", async () => {
  const result = await request("/trips/trip", { token: "owner-token", method: "PUT", body: { bookedHotel: { hotelName: "New", status: "confirmed", paymentStatus: "paid", reviewedBy: "forged", reviewedAt: "forged" } } });
  assert.equal(result.status, 200);
  const booking = result.body.trip.bookedHotel;
  assert.equal(booking.status, "pending");
  assert.equal(booking.paymentStatus, "pay_later");
  assert.equal(booking.reviewedBy, undefined);
  assert.equal(booking.reviewedAt, undefined);
});

test("ride requests preserve existing decisions and sanitize new requests", async () => {
  const existing = clone(records.get("trip").transportBookings);
  const forged = [{ ...existing[0], status: "confirmed" }, { id: "new" }];
  assert.equal((await request("/trips/trip", { token: "owner-token", method: "PUT", body: { transportBookings: forged } })).status, 409);
  const result = await request("/trips/trip", { token: "owner-token", method: "PUT", body: { transportBookings: [...existing, { id: "forged", status: "confirmed", paymentStatus: "paid" }] } });
  assert.equal(result.status, 200);
  assert.equal(result.body.trip.transportBookings[1].status, "pending");
  assert.equal(result.body.trip.transportBookings[1].paymentStatus, "pay_later");
  assert.notEqual(result.body.trip.transportBookings[1].id, "forged");
  // A stale client cannot erase the newly appended ride.
  assert.equal((await request("/trips/trip", { token: "owner-token", method: "PUT", body: { transportBookings: [...existing, { id: "stale" }] } })).status, 409);
});

test("public links expose the travel plan only and stop working when disabled", async () => {
  const result = await request("/trips/share/public-link");
  assert.equal(result.status, 200);
  assert.deepEqual(Object.keys(result.body.trip).sort(), ["tripData", "userSelection"]);
  await request("/trips/trip", { token: "owner-token", method: "PUT", body: { shareEnabled: false } });
  assert.equal((await request("/trips/share/public-link")).status, 404);
});

test("sharing generates a server token; clients cannot choose one", async () => {
  delete records.get("trip").shareId;
  const result = await request("/trips/trip", { token: "owner-token", method: "PUT", body: { shareEnabled: true } });
  assert.match(result.body.trip.shareId, /^[0-9a-f-]{36}$/);
});

test("admin sessions are unique, expire, and are revoked on logout", async () => {
  const token = await login();
  assert.notEqual(token, await login());
  assert.equal((await request("/admin/trips", { token })).status, 200);
  await request("/admin/logout", { token, method: "POST", body: {} });
  assert.equal((await request("/admin/trips", { token })).status, 401);
  const expiring = await login();
  const clock = mock.method(Date, "now", () => new Date("2099-01-01").getTime());
  try { assert.equal((await request("/admin/trips", { token: expiring })).status, 401); }
  finally { clock.mock.restore(); }
});

test("admin decisions validate status and use authenticated reviewer", async () => {
  const token = await login();
  assert.equal((await request("/admin/trips/trip/hotel", { token, method: "PATCH", body: { status: "anything" } })).status, 400);
  const hotel = await request("/admin/trips/trip/hotel", { token, method: "PATCH", body: { status: "confirmed", reviewedBy: "forged" } });
  assert.equal(hotel.body.bookedHotel.reviewedBy, "review-admin");
  const ride = await request("/admin/trips/trip/transport/ride", { token, method: "PATCH", body: { status: "rejected", reviewedBy: "forged" } });
  assert.equal(ride.body.transportBookings[0].reviewedBy, "review-admin");
  assert.equal((await request("/admin/trips/trip/transport/missing", { token, method: "PATCH", body: { status: "confirmed" } })).status, 404);
});

test("trip generation rejects invalid days and derives owner from verified token", async () => {
  for (const noOfDays of [-1, 0, 1.5, 6, "abc", true, [1]]) {
    assert.equal((await request("/trips/generate", { token: "owner-token", method: "POST", body: { destination: "Da Nang", noOfDays, traveler: "Solo", budget: "Budget" } })).status, 400);
  }
  const result = await request("/trips/generate", { token: "owner-token", method: "POST", body: { destination: "Da Nang", noOfDays: 2, traveler: "Solo", budget: "Budget", userEmail: "forged@example.test" } });
  assert.equal(result.status, 201);
  assert.equal(result.body.trip.userEmail, owner.email);
  assert.equal(result.body.trip.userId, owner.uid);
});

test("PDF HTML escapes malicious destination, itinerary, hotel, food and booking text", () => {
  const attack = '</title><script>window.opener.localStorage.clear()</script><img src=x onerror=alert(1)>';
  const plan = { userSelection: { destination: attack, budget: attack, traveler: attack, noOfDays: attack }, tripData: { travelPlan: { tripNote: attack, itinerary: [{ dayNumber: attack, theme: attack, activities: [{ activityName: attack, description: attack, timeRange: attack }] }], hotelsOptions: [{ hotelName: attack, hotelAddress: attack }] } }, bookedHotel: { hotelName: attack, paymentLabel: attack }, transportBookings: [{ pickup: attack, dropoff: attack, vehicleType: attack }], foodSuggestions: [{ name: attack, note: attack }] };
  const html = createPrintableHtml(plan);
  assert.ok(!html.includes(attack));
  assert.ok(!html.includes("<script>"));
  assert.ok(!html.includes("<img"));
  assert.ok(html.includes("&lt;script&gt;"));
  delete plan.bookedHotel;
  assert.ok(!createPrintableHtml(plan).includes("<script>"));
});

test("hotel dates use the local calendar, including month/year boundaries", () => {
  const previous = process.env.TZ;
  process.env.TZ = "Asia/Bangkok";
  try {
    assert.equal(addDaysToDateInput("2026-12-10", 1), "2026-12-11");
    assert.equal(addDaysToDateInput("2026-12-31", 1), "2027-01-01");
    assert.equal(addDaysToDateInput("2028-02-28", 1), "2028-02-29");
    const now = new Date();
    assert.equal(getTodayDateInput(), `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`);
  } finally {
    if (previous === undefined) delete process.env.TZ;
    else process.env.TZ = previous;
  }
});

test("admin login has no weak fallback and limits repeated attempts", async () => {
  const password = process.env.ADMIN_PASSWORD;
  process.env.ADMIN_PASSWORD = "12345";
  try {
    assert.equal((await request("/admin/login", { method: "POST", body: { username: "admin", password: "12345" } })).status, 503);
  } finally { process.env.ADMIN_PASSWORD = password; }
  let result;
  for (let i = 0; i < 11; i++) {
    result = await request("/admin/login", { method: "POST", body: { username: "wrong", password: "wrong" } });
  }
  assert.equal(result.status, 429);
});
