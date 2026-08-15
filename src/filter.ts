import type { BlockRange } from "./parse.ts";
import { blockRangeSize } from "./parse.ts";

export type LogFilter = {
  fromBlock: string;
  toBlock: string;
  topics: string[];
};

export type BuildOptions = {
  maxSpan: number;
  topics: readonly string[];
};

export const DEFAULT_MAX_SPAN = 1000;

export function buildWindows(range: BlockRange, maxSpan: number): BlockRange[] {
  if (!Number.isSafeInteger(maxSpan) || maxSpan < 1) {
    throw new RangeError(`span must be a positive integer: ${maxSpan}`);
  }
  const windows: BlockRange[] = [];
  let cursor = range.fromBlock;
  while (cursor <= range.toBlock) {
    const end = Math.min(cursor + maxSpan - 1, range.toBlock);
    windows.push({ fromBlock: cursor, toBlock: end });
    cursor = end + 1;
  }
  return windows;
}

export function toHex(block: number): string {
  return `0x${block.toString(16)}`;
}

export function buildFilters(range: BlockRange, options: BuildOptions): LogFilter[] {
  const topics = [...options.topics];
  return buildWindows(range, options.maxSpan).map((window) => ({
    fromBlock: toHex(window.fromBlock),
    toBlock: toHex(window.toBlock),
    topics: [...topics],
  }));
}

export function escapeCsv(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function toCsv(filters: readonly LogFilter[]): string {
  const rows: string[] = ["from_block,to_block,topic_index,topic"];
  for (const filter of filters) {
    if (filter.topics.length === 0) {
      rows.push(`${filter.fromBlock},${filter.toBlock},,`);
      continue;
    }
    filter.topics.forEach((topic, index) => {
      rows.push(`${filter.fromBlock},${filter.toBlock},${index},${escapeCsv(topic)}`);
    });
  }
  return `${rows.join("\n")}\n`;
}

export function summarize(filters: readonly LogFilter[], range: BlockRange): string {
  const blocks = blockRangeSize(range);
  const label = filters.length === 1 ? "filter" : "filters";
  return `built ${filters.length} ${label} for ${blocks} blocks`;
}
