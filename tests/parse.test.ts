import assert from "node:assert/strict";
import test from "node:test";

import { FilterError, blockRangeSize, parseBlockRange, parseTopic } from "../src/parse.ts";

test("parses a decimal block range", () => {
  assert.deepEqual(parseBlockRange("18000000-18001000"), {
    fromBlock: 18000000,
    toBlock: 18001000,
  });
});

test("rejects an inverted range", () => {
  assert.throws(() => parseBlockRange("20-10"), FilterError);
});

test("rejects a missing separator", () => {
  assert.throws(() => parseBlockRange("18000000"), FilterError);
});

test("rejects a hex block number", () => {
  assert.throws(() => parseBlockRange("0x10-0x20"), FilterError);
});

test("lowercases topics", () => {
  assert.equal(parseTopic("0xDD"), "0xdd");
});

test("rejects a topic without the 0x prefix", () => {
  assert.throws(() => parseTopic("dd"), FilterError);
});

test("counts inclusive blocks", () => {
  assert.equal(blockRangeSize({ fromBlock: 5, toBlock: 5 }), 1);
});
