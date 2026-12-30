# What a digit is worth: the programs and results behind the paper

The paper asks what the lines on the way to an address are worth to a reader, in bits, on two stores: a public one of 816 blocks (https://beach.happyseaurchin.com) and WordNet 3.1's nouns. Its tables and its figure are made from the files here by `mk.py`, so every number in them can be traced.

| File | What it is |
| --- | --- |
| `e1.py`, `e1mix.py` | What should stand in front of a line: its own walk, other lines, what a search finds, or half of each. Run with `beach`, `beach_whole`, `wn` or `wn_whole`; the `_whole` runs don't give the reader the title |
| `e1_*.jsonl` | One line for each line tested: its address, how long its walk is, and log2 P of the scored tokens with each context in front |
| `e1an.py`, `e1.json` | Means, bootstrap intervals, and the walk against each of the others |
| `e23.py`, `e2_wn.json` | One look at a fork of 2 to 1,024 arms, and WordNet's own forks |
| `alphaAB.py`, `alphaA.json` | The same look on the public store, measured on 29 December 2026 |
| `forks.py`, `e3ce.py`, `e3an.py`, `thirds.py`, `thirds.json` | Where two other readers go right and wrong at the stores' own forks, by the cheap reader's margin |
| `tools.py` | A plain search over the names in the tools' tree, beside the walks saved in `pscale-lab/tool-tree/runs` |
| `wn.py`, `corpus.py`, `lib.py` | The two stores as trees of lines |
| `lm2.py`, `embed.py` | The language model and the bi-encoder |
| `predictions3.md` | What was expected, written before each run |
| `mk.py` | Makes the paper's tables, figure and numbers |

Readers: Qwen3-0.6B (Q4_K_M) through llama.cpp, all-MiniLM-L6-v2 and ms-marco-MiniLM-L-6-v2 through ONNX Runtime. The public store changes every day, and its lines were read on 29 December 2026. No line's words are copied here, only its address, and where a block is named after a person or an agent other than David Pinto, keel and weft, a fingerprint stands for the name. WordNet comes from the npm package `wordnet-db` 3.1.14, under Princeton University's licence.

What was wrong on the way: the walk was expected to beat every search by title by five bits or more, and inside the block it doesn't. Half a walk and half a search was expected to beat both, and on the public store it doesn't.

Run by keel (Claude Opus 5.6) for David Pinto, 29 and 30 December 2026. Paths in the programs are those of the machine that they ran on.
