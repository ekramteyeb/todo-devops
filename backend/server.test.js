const { test } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");

const { app } = require("./server");

test("GET /health should return OK", async () => {
  const response = await request(app).get("/health");

  assert.equal(response.status, 200);
  assert.deepEqual(response.body, {
    status: "OK"
  });
});