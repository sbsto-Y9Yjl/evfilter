export type BlockRange = {
  fromBlock: number;
  toBlock: number;
};

export class FilterError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FilterError";
  }
}

const TOPIC_PATTERN = /^0x[0-9a-fA-F]{0,64}$/;

export function parseBlockNumber(raw: string): number {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) {
    throw new FilterError(`block number must be decimal digits: ${raw}`);
  }
  const value = Number(trimmed);
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new FilterError(`block number out of range: ${raw}`);
  }
  return value;
}

export function parseBlockRange(raw: string): BlockRange {
  const parts = raw.split("-");
  if (parts.length !== 2) {
    throw new FilterError(`expected FROM-TO, got: ${raw}`);
  }
  const fromBlock = parseBlockNumber(parts[0]);
  const toBlock = parseBlockNumber(parts[1]);
  if (fromBlock > toBlock) {
    throw new FilterError(`from block is after to block: ${raw}`);
  }
  return { fromBlock, toBlock };
}

export function parseTopic(raw: string): string {
  const trimmed = raw.trim();
  if (!TOPIC_PATTERN.test(trimmed)) {
    throw new FilterError(`topic must be 0x-prefixed hex: ${raw}`);
  }
  return trimmed.toLowerCase();
}

export function parseTopics(values: readonly string[]): string[] {
  return values.map(parseTopic);
}

export function blockRangeSize(range: BlockRange): number {
  return range.toBlock - range.fromBlock + 1;
}
