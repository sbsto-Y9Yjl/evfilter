import { buildFilters, DEFAULT_MAX_SPAN, summarize, toCsv } from "./filter.ts";
import type { BuildOptions } from "./filter.ts";
import { FilterError, parseBlockRange, parseTopics } from "./parse.ts";

export type CliOptions = {
  range: string;
  topics: string[];
  maxSpan: number;
  csv: boolean;
  help: boolean;
};

export const USAGE = [
  "usage: evfilter FROM-TO [options]",
  "",
  "options:",
  "  --topic VALUE   topic to match, repeatable",
  "  --span N        blocks per filter window (default 1000)",
  "  --csv           print rows as csv instead of json",
  "  --help          show this message",
].join("\n");

export function parseArgs(argv: readonly string[]): CliOptions {
  const topics: string[] = [];
  let range = "";
  let maxSpan = DEFAULT_MAX_SPAN;
  let csv = false;
  let help = false;
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--help" || arg === "-h") {
      help = true;
      continue;
    }
    if (arg === "--csv") {
      csv = true;
      continue;
    }
    if (arg === "--topic") {
      const value = argv[index + 1];
      if (value === undefined) {
        throw new FilterError("--topic needs a value");
      }
      topics.push(value);
      index += 1;
      continue;
    }
    if (arg === "--span") {
      const value = argv[index + 1];
      if (value === undefined) {
        throw new FilterError("--span needs a value");
      }
      maxSpan = Number(value);
      index += 1;
      continue;
    }
    if (arg.startsWith("-")) {
      throw new FilterError(`unknown option: ${arg}`);
    }
    if (range !== "") {
      throw new FilterError(`unexpected argument: ${arg}`);
    }
    range = arg;
  }
  return { range, topics, maxSpan, csv, help };
}

export function main(argv: readonly string[]): number {
  try {
    const options = parseArgs(argv);
    if (options.help) {
      process.stdout.write(`${USAGE}\n`);
      return 0;
    }
    if (options.range === "") {
      throw new FilterError("missing block range");
    }
    const range = parseBlockRange(options.range);
    const build: BuildOptions = {
      maxSpan: options.maxSpan,
      topics: parseTopics(options.topics),
    };
    const filters = buildFilters(range, build);
    if (options.csv) {
      process.stdout.write(toCsv(filters));
    } else {
      process.stdout.write(`${JSON.stringify(filters, null, 2)}\n`);
    }
    process.stderr.write(`${summarize(filters, range)}\n`);
    return 0;
  } catch (error) {
    if (error instanceof FilterError || error instanceof RangeError) {
      process.stderr.write(`evfilter: ${error.message}\n`);
      return 2;
    }
    throw error;
  }
}

const entry = process.argv[1] ?? "";
if (entry.endsWith("cli.ts")) {
  process.exitCode = main(process.argv.slice(2));
}
