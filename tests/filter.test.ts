import assert from "node:assert/strict";
import test from "node:test";

import { buildFilters, buildWindows, toCsv } from "../src/filter.ts";

const range = { fromBlock: 100, toBlock: 250 };

test("splits a range into even windows", () => {
  assert.deepEqual(buildWindows(range, 100), [
    { fromBlock: 100, toBlock: 199 },
    { fromBlock: 200, toBlock: 250 },
  ]);
});

test("keeps one window when the span covers the range", () => {
  assert.deepEqual(buildWindows(range, 500), [{ fromBlock: 100, toBlock: 250 }]);
});

test("handles a single block range", () => {
  assert.deepEqual(buildWindows({ fromBlock: 7, toBlock: 7 }, 1000), [
    { fromBlock: 7, toBlock: 7 },
  ]);
});

test("rejects a zero span", () => {
  assert.throws(() => buildWindows(range, 0), RangeError);
});

test("encodes block numbers as hex strings", () => {
  const filters = buildFilters({ fromBlock: 255, toBlock: 256 }, { maxSpan: 1, topics: ["0xdd"] });
  assert.equal(filters[0].fromBlock, "0xff");
  assert.equal(filters[1].fromBlock, "0x100");
});

test("copies topics into every filter", () => {
  const filters = buildFilters(range, { maxSpan: 100, topics: ["0xaa", "0xbb"] });
  assert.equal(filters.length, 2);
  assert.deepEqual(filters[1].topics, ["0xaa", "0xbb"]);
});

test("writes csv rows per topic", () => {
  const filters = buildFilters({ fromBlock: 1, toBlock: 1 }, { maxSpan: 10, topics: ["0xaa"] });
  assert.equal(toCsv(filters), "from_block,to_block,topic_index,topic\n0x1,0x1,0,0xaa\n");
});
