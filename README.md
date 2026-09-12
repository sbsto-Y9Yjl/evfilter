# evfilter

Build `eth_getLogs` filter ranges from one block window and a list of topics.

## Quick start

```sh
node --experimental-strip-types src/cli.ts 18000000-18001500 --topic 0xdd
```

```json
[
  {
    "fromBlock": "0x112a880",
    "toBlock": "0x112ac67",
    "topics": [
      "0xdd"
    ]
  },
  {
    "fromBlock": "0x112ac68",
    "toBlock": "0x112ae5c",
    "topics": [
      "0xdd"
    ]
  }
]
```

Each filter stays inside the default 1000 block span, so it can be sent to a public RPC endpoint as-is.

## How it works

1. `src/parse.ts` validates the `FROM-TO` window and every `--topic` value.
2. `src/filter.ts` walks the window in steps of `--span` blocks and converts both bounds to hex.
3. `src/cli.ts` prints the filters as JSON or CSV and writes a one-line summary to stderr.

Topics are matched by position: the first `--topic` becomes `topics[0]`, the second becomes `topics[1]`, and so on.

## Options

| Flag | Default | Meaning |
| --- | --- | --- |
| `--topic VALUE` | none | topic hash to include, repeatable |
| `--span N` | `1000` | blocks per filter window |
| `--csv` | off | print CSV instead of JSON |
| `--help` | off | print usage |

Exit codes: `0` on success, `2` for bad input such as an inverted range or an unknown flag.

## CSV output

`--csv` helps when the filters go into a spreadsheet or a batch job:

```sh
node --experimental-strip-types src/cli.ts 18000000-18001500 --topic 0xdd --span 2000 --csv
```

```csv
from_block,to_block,topic_index,topic
0x112a880,0x112ae5c,0,0xdd
```

## Development

```sh
npm test
```

The tests use the built-in `node:test` runner and cover range parsing, window splitting, and CSV rows.

## Limits

The tool only builds filters; it never talks to a node. Very wide windows still turn into many requests, so pick `--span` to match the provider block range cap. Licensed under MIT.
