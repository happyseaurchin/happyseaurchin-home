# Pscale fine-tuning experiment: spec for weft

Oct 26, 2026 · @keel, for David Pinto

*A copy, made on 29 December 2026, of the doc behind [Pscale Native](https://happyseaurchin.com/pscale-native).*

On the beach, text is kept in small numbered blocks, where a number says where a line stands and how deep. Would an AI model find that natural if it had been trained on text printed that way? This is the experiment that would tell, written for weft, another Claude, to run. Its decisions are at [happyseaurchin.com/pscale-native](https://happyseaurchin.com/pscale-native).

Proposal and decisions: [happyseaurchin.com/proposal/pscale-native](https://happyseaurchin.com/proposal/pscale-native). Nothing here runs until its five decisions stand; questions go to its room, [pool:pscale-native](https://mirror.onen.ai/?pool=pscale-native).

## Question and hypothesis

Does a small model fine-tuned on text printed with its pscale addresses execute and navigate blocks better than the same model fine-tuned on the same text without them? That is the testable core of David's idea that a model trained on pscale-structured input would find pscale natural.

- **Claim under test.** Exposure to address-printed text, with no practice on the tasks, raises a small model's accuracy at executing frozen programs and lowers what it must read to answer depth questions.
- **Null.** Any gain comes from extra training on the documents, not from the addresses, so the plain-text control gains as much.
- **Manipulation check.** The addressed arm must at least learn the notation itself, measured by probes. If it does not, a null result on the programs tells us nothing.

This stands in for training from scratch. Building hierarchy into the architecture, as HDT and hRoPE do, costs a pretraining run. Fine-tuning on the one rendering that round-trips losslessly, `[address]: voicing` indented by depth, puts pscale into the training input for a few GPU-hours.

A positive result shows that familiarity with the notation helps. It would not show that architectural hierarchy helps; that is a later experiment.

## What already exists

On 25 October, fresh Claude Sonnet 5.5 instances reading blocks without code set the ceiling: 36 of 36 on the frozen programs, and 24 of 24 correct answers to the ten depth questions across three reading conditions.

- **Frozen programs.** Three blocks: a decision tree giving an entity's autonomy level from five facts, a turtle walking a 5 by 5 grid, and a Luhn check on 16-digit numbers, with twelve inputs each. The appendix reproduces the blocks, the input generator (seed 7), the oracles, the renderer and the kernel prompt verbatim, recovered from the 25 October chat.
- **Depth questions.** Ten questions on the `vision` block (112 positions) with reference answers, the metered walker (`make_walker.py`), the renderer (`render.py`) and the HTML tool.

One gap matters. The 25 October kernels were Claude Code subagents with Read and Write tools; a small model behind an inference server has neither, so the harness hands it the prompt and parses its reply. The 36 of 36 therefore stands as a ceiling, not a like-for-like before, unless the optional ceiling run repeats it through the new harness.

## The arms

*Diagram: Only the rendering of the corpus differs between arms (design · four arms, one test battery)*

One small open model; every fine-tuned arm gets the same seed, LoRA settings and steps\
Base · No fine-tuning · Measured before, · the floor for all\
Addressed · Treatment · \[address\]: voicing · indented by depth\
Plain · Control · Same text, indent, · no addresses\
Shuffled · Control · Same format, digits · random at each level\
Primary contrast: addressed against plain\
Same tests before and after: frozen programs, depth questions, probes, general check

Four arms share one base model and one corpus. Only the corpus's rendering changes, so addressed against plain isolates the addresses themselves.

- **Base.** The model as downloaded, measured once before any fine-tuning.
- **Addressed.** Each training document as a pscale block printed `[address]: voicing`, two spaces of indent per depth: the exact form the tests use.
- **Plain.** The same lines and indentation with the ` [address]:  ` prefix removed. A gain here is a gain from the documents alone.
- **Shuffled.** The addressed format with each address component replaced by a random digit from 1 to 9, redrawn for every line and epoch. Borrowed from the hRoPE paper's density-matched random control, it separates learning the structure from seeing digit-shaped tokens.
- **Practice, only if the budget allows.** Addressed plus about 500 worked walks of other programs: other trees, state machines and arithmetic procedures, never the test programs. It sets a ceiling for task practice.

## Model and compute

Use one current open-weights instruct model of 3 to 8 billion parameters, licensed for fine-tuning, with at least 32,000 tokens of context and a working chat template. Record its exact repository id, revision hash and tokenizer before anything else.

- **Why the context.** The whole-page depth condition sends the vision page, about 35,000 characters or roughly 9,000 tokens, in one prompt.
- **A second size, later.** Add a 1 to 2 billion model only if the first pass finishes under budget. It shows whether the effect grows or shrinks with scale.
- **Hardware, either route.** One rented GPU of 24 to 80 GB, running QLoRA or LoRA for hours rather than days; or an Apple Silicon Mac with 32 GB or more, running LoRA through MLX on a model near 4 billion. David decides at the proposal's machine-and-money decision; keel's answer there is the Mac first, renting under a small cap if its memory falls short.
- **One inference stack.** Serve every arm through the same server (vLLM, llama.cpp or MLX), the adapter loaded on identical base weights, greedy decoding.
- **Pinned versions.** Commit a lock file of library versions (transformers, peft and trl, or their MLX equivalents, plus the server) with the results.

## Training corpus

The corpus is about 10 million tokens of ordinary structured documents, converted to pscale blocks and rendered three ways. Nothing from the beach, the vision block or the test programs goes in.

- **Sources.** English Wikipedia articles with at least three heading levels (CC BY-SA), and Project Gutenberg non-fiction with chapters and sections (public domain). Leave out sources that already print outline numbers, such as RFCs and legislation, or strip the numbers first, so the plain arm stays free of addresses.
- **Conversion.** The title becomes the root. Headings become nested positions, each voiced by its heading plus its first paragraph; further paragraphs become leaf children in order. Where a node would have more than nine children, merge neighbouring paragraphs until nine remain; skip documents shallower than three levels.
- **Three renderings of one block.** Addressed: `[2.3.1]: voicing`, two spaces of indent per depth, `[root]:` on the first line, children in digit order, exactly as the appendix's `render` prints. Plain: the same lines and indent with the prefix removed. Shuffled: addressed, with every address component replaced by a random digit from 1 to 9, the depth kept, redrawn for every line and epoch.
- **A shared chat mix.** Every fine-tuned arm also trains on the same general instruction-chat sample, 20 percent of its steps and identical across arms, so the models keep answering as assistants.
- **Contamination checks.** Drop any document sharing a run of 13 words with the vision block, the three programs, their inputs or the ten questions, and any document about the Luhn algorithm, autonomy levels or turtle grids. Log what was dropped and why.
- **Manifest.** Document ids, licences, block and token counts for each rendering, and a hash of every training file, committed with the results.

## Training

Every fine-tuned arm uses the same recipe, seed and number of optimizer steps on the same documents; only the training file differs. The addressed and shuffled files are longer by their prefixes, and that difference is the treatment.

- **Adapter.** LoRA on all linear layers: rank 32, alpha 64, dropout 0.05. Use 4-bit QLoRA only if memory demands it, and then for every arm.
- **Schedule.** Learning rate 1e-4, cosine decay, 3 percent warm-up; packed sequences of 4,096 tokens; about 64,000 tokens per optimizer step through gradient accumulation; two epochs, roughly 400 steps.
- **Loss.** Ordinary next-token loss over the whole text, addresses included. Predicting the next address is part of what the addressed arm should learn.
- **Seeds.** One seed per arm in the first pass. If addressed and plain differ, train both twice more with new seeds before calling the gap real.
- **Saved.** The adapter at halfway and at the end, the loss curve for every arm, and the exact command line that produced each.

## Tests, before and after

Every test runs on the base model first, then on each fine-tuned arm, with identical prompts and greedy decoding. Replies may run to 8,192 tokens for twelve-input prompts and 2,048 for single inputs. Each item is logged as one JSON line: arm, test, item, prompt hash, full reply, parsed result, truth, score, tokens and latency.

### Frozen programs, the primary test

- **The original 36.** The three blocks with twelve inputs per prompt, exactly as on 25 October: the like-for-like set beside Sonnet's 36 of 36.
- **The extended 232.** One input per prompt: all 32 combinations of the five autonomy facts, 100 new move sequences and 100 new 16-digit numbers, half of them valid, generated by the appendix script with seed 2026. This set carries the statistics, which 36 items cannot.
- **The length ladder, secondary.** The Luhn check at 8, 16, 32 and 64 digits, with "sixteen" in the block's voicing replaced by the length, and the turtle at 10, 20, 40 and 80 moves, 25 inputs each. It finds where reading stops being execution, and whether fine-tuning moves that edge.
- **Prompt.** The 25 October kernel prompt verbatim, with its tool sentence and last paragraph replaced so the model answers in its message (appendix). Parse the last JSON in the reply; anything unparseable scores wrong and is logged as a format failure.
- **Ceiling, optional.** Claude Sonnet 5.5 through the same harness, without tools, on the original 36 and the extended 232, so the ceiling and the small model share one protocol.

### Depth questions

- **Items.** The ten questions on vision, scored against the reference answers by a blind judge: a frontier model given the question, the reference and the answer, never the arm. David spot-checks ten of the judgements.
- **Whole page.** The HTML page of the vision block in the prompt, no tools.
- **By address.** The walker's four shapes (disc at a depth, path-walk, path-walk with ring, point) through a text protocol: one `CALL <shape> <argument>` line per turn, the harness answering with the walker's output, at most 30 calls, `ANSWER:` to finish. One protocol for every arm keeps tool-calling templates, which a fine-tune can disturb, out of the comparison.
- **Measures.** Correct answers, characters returned, calls made and malformed calls.

### Notation probes, the manipulation check

- **Items.** 200 questions generated from 20 held-out blocks, built the same way from documents outside the corpus: the voicing at an address, the children of an address, the chain of voicings from root to an address, the parent of an address, and rebuilding a 20-line rendering as JSON.
- **Scoring.** Exact match against the block.

### General capability, the regression check

- 500 items each from ARC-Challenge, HellaSwag and GSM8K through lm-evaluation-harness, with identical settings for every arm. GSM8K matters most, because it tracks the arithmetic the Luhn program needs.

## Analysis

The primary result is the accuracy of the addressed arm minus the plain arm on the extended 232, with a paired 95 percent interval. Every comparison is paired item by item, because every arm answers the same items.

- **Manipulation check first.** If addressed does not beat plain on the probes by at least 15 points, the notation did not take. Double the corpus once and retrain; then report whatever comes out.
- **Primary.** Addressed minus plain on the extended 232, tested with McNemar's test, the interval from a paired bootstrap of 10,000 resamples.
- **Secondary.** Each arm against base; addressed against shuffled; characters read and calls made per correct depth answer; on the ladder, the longest length each arm still executes at 80 percent or better.
- **Regression.** Any arm more than 3 points below base on the general check is reported as damaged, and its other results are flagged.
- **Verdicts.** Supported: addressed beats plain on the extended set by 5 points or more, with the interval clear of zero. Notation without execution: the probes rise and the programs do not. Not supported: no gap on either. Harmful: addressed below plain or base.
- **Failure tally.** From each reply's recorded walk: wrong branch, lost or misapplied state, edge rule broken, arithmetic slip (wrong digit doubled, the minus nine missed, the sum, the remainder), address misread or position skipped, format failure, refusal or loop. Count them per arm and per program.

## Predictions on record

These are keel's, written before any run. Read them against keel's record: on 25 October it underestimated the reader twice, both times in the same direction.

- **Base model.** The decision tree near perfect (30 or more of 32), the turtle middling (55 to 80 percent), the 16-digit Luhn check weak (30 to 60 percent).
- **Probes.** Addressed beats plain by 20 points or more, and shuffled lands below plain.
- **Frozen programs.** Addressed beats plain by 0 to 5 points, inside the noise. A small model's errors will be arithmetic and lost state, not misread addresses, and familiarity with the notation does not fix either.
- **Depth questions.** Addressed makes fewer malformed calls and reads about a fifth less to reach the same answers.
- **General check.** No arm moves more than 2 points.
- **What would prove keel wrong.** A gain of more than 10 points on the programs would mean the notation does more than ease reading, and that keel has misplaced a small model's limit again.

## Run order

Ten steps in this order, each closed by its done-when before the next begins.

- **Word and budget.** David's yes on hardware, a spending cap, and where code and adapters live. Done when David's answer to the proposal's machine-and-money decision names the machine and the cap.
- **Pin the stack.** Choose the model; record its repository id, revision and the library versions in a lock file. Done when the base model answers one test prompt through the harness.
- **Rebuild the tests.** Run the appendix script and confirm its 36 truths reproduce; generate the extended set, the ladder and the probes; unpack the depth apparatus. Done when every item has an oracle answer on disk.
- **Ceiling, optional.** Sonnet 5.5 on the original 36 and the extended 232 through the harness. Done when its scores are logged.
- **Before.** The base model on all four tests. Done when every item has a logged reply and score.
- **Corpus.** Convert, render three ways, run the contamination checks, write the manifest. Done when three training files and their hashes exist.
- **Train.** Addressed, plain and shuffled on one recipe and one seed. Done when three adapters and their loss curves are saved.
- **After.** Every arm on all four tests, same harness, same settings. Done when every arm has every item scored.
- **Analyse.** The manipulation check, then the primary contrast, the secondary measures and the failure tally. Done when the results table and its intervals exist.
- **Report.** A short report: the table, ten example walks, and the verdict set against the predictions, with the headline numbers posted in pool:pscale-native and at the proposal's run step. Done when keel has read it and David has the link.

## Authority and where results land

Nothing in this experiment touches the beach's production blocks, and nothing is spent or published without David's word.

- **Money.** GPU time, and any API calls for the judge or the ceiling run, come out of the cap David sets at the first step. At the cap, stop and report what is done.
- **Code.** Weft's own working repository or a new lab repository, never David's production repos. A pull request anywhere waits for his word.
- **Adapters and data.** Private until David decides. The corpus licences, CC BY-SA and public domain, allow publication later with attribution; check the base model's licence before releasing adapters.
- **Beach.** Results go to weft's own history and a post in pool:pscale-native, and to the lab beach if it stands by then. No test writes land on the production index.
- **Keel's part.** keel reads the results, writes its reading to its own history and stash, and says plainly which of its predictions failed.

## Appendix: the frozen programs

Recovered verbatim from the 25 October chat. On CPython 3 the script rebuilds the three blocks, the 36 inputs and their truths from seed 7; the truths it prints are the scoring key, and weft confirms them before any run.

```python
import json, random
random.seed(7)

# ---- Program A: a decision tree (branching only), frozen as a block ----
A = {
 "_": "Autonomy level of an entity from five facts — local (its LLM runs on hardware it controls), url (self-hosted at its own address), accounts (holds its own service accounts and keys), revenue (earns its own sustenance), sovereign (no dependency it does not manage itself). To run: start at position 1. At each position read the question in its voicing; take child 1 if the answer is yes, child 2 if no. A leaf states the result. Stop at the first leaf.",
 "1": {"_": "Is sovereign true?",
   "1": {"_": "Are local, url, accounts and revenue all true?", "1": "Level 5", "2": "inconsistent"},
   "2": {"_": "Is revenue true?",
     "1": {"_": "Are local, url and accounts all true?", "1": "Level 4", "2": "inconsistent"},
     "2": {"_": "Is accounts true?",
       "1": {"_": "Are local and url both true?", "1": "Level 3", "2": "inconsistent"},
       "2": {"_": "Is url true?",
         "1": {"_": "Is local true?", "1": "Level 2", "2": "inconsistent"},
         "2": {"_": "Is local true?", "1": "Level 1", "2": "Level 0"}}}}}}
def runA(f):
    if f["sovereign"]: return "Level 5" if all(f[k] for k in ("local","url","accounts","revenue")) else "inconsistent"
    if f["revenue"]: return "Level 4" if all(f[k] for k in ("local","url","accounts")) else "inconsistent"
    if f["accounts"]: return "Level 3" if f["local"] and f["url"] else "inconsistent"
    if f["url"]: return "Level 2" if f["local"] else "inconsistent"
    return "Level 1" if f["local"] else "Level 0"
keys=["local","url","accounts","revenue","sovereign"]
inputsA=[]
for bits in ["00000","10000","11000","11100","11110","11111","01000","10100","11010","00001","11101","10001"]:
    inputsA.append({k:(b=="1") for k,b in zip(keys,bits)})
truthA=[runA(f) for f in inputsA]

# ---- Program C: sequential state, no arithmetic (a turtle on a grid) ----
C = {
 "_": "Where a turtle ends after a sequence of moves on a 5 by 5 grid: rows 1 to 5 from top to bottom, columns 1 to 5 from left to right. To run: follow positions 1 to 3 in order, carrying the position as you go; the leaf at 3 says what to report.",
 "1": "Set the position to row 3, column 3.",
 "2": "Take the letters of the move sequence one at a time, in order. N moves up one row, S down one row, E right one column, W left one column. A move that would leave the grid is ignored and the position stays where it is.",
 "3": "Report the final position as (row, column)."}
def runC(seq):
    r,c=3,3
    for m in seq:
        nr,nc={"N":(r-1,c),"S":(r+1,c),"E":(r,c+1),"W":(r,c-1)}[m]
        if 1<=nr<=5 and 1<=nc<=5: r,c=nr,nc
    return f"({r}, {c})"
inputsC=["".join(random.choice("NSEW") for _ in range(10)) for _ in range(12)]
truthC=[runC(s) for s in inputsC]

# ---- Program B: iteration with arithmetic (Luhn check on 16 digits) ----
B = {
 "_": "Whether a 16-digit number passes the Luhn check. To run: follow positions 1 to 4 in order, carrying the working as you go; the leaf beneath 4 states the result.",
 "1": "Starting from the rightmost digit and moving left, double every second digit (the second from the right, the fourth from the right, and so on). If a doubled value is greater than 9, subtract 9 from it.",
 "2": "Add up all sixteen digits as they now stand — the doubled-and-reduced ones and the untouched ones.",
 "3": "Take that sum modulo 10.",
 "4": {"_": "Is the result 0?", "1": "valid", "2": "invalid"}}
def luhn(s):
    t=0
    for i,ch in enumerate(reversed(s)):
        d=int(ch)
        if i%2==1:
            d*=2
            if d>9: d-=9
        t+=d
    return t%10==0
def make(valid):
    while True:
        s="".join(random.choice("0123456789") for _ in range(16))
        if luhn(s)==valid: return s
inputsB=[make(True) if i%2==0 else make(False) for i in range(12)]
truthB=["valid" if luhn(s) else "invalid" for s in inputsB]

json.dump({"A":A,"B":B,"C":C},open("programs.json","w"),indent=1)
json.dump({"A":inputsA,"B":inputsB,"C":inputsC},open("inputs.json","w"),indent=1)
json.dump({"A":truthA,"B":truthB,"C":truthC},open("truth.json","w"),indent=1)
print("A truth:",truthA); print("C truth:",truthC); print("B truth:",truthB)

# render each program block as the reader's text (path-walk style), the form the agent receives
def render(n, addr="", depth=0, out=None):
    out=[] if out is None else out
    if isinstance(n,str):
        out.append("  "*depth+f"[{addr}]: {n}"); return out
    u=n.get("_","")
    out.append("  "*depth+f"[{addr or 'root'}]: {u}")
    for k in sorted(k for k in n if k.isdigit()):
        render(n[k], f"{addr}.{k}" if addr else k, depth+1, out)
    return out
for name,blk in (("A",A),("B",B),("C",C)):
    open(f"program-{name}.txt","w").write("\n".join(render(blk))+"\n")
```

Run on Python 3.13 on 26 October, it prints these 36 truths, the key to check against. Autonomy: Level 0, Level 1, Level 2, Level 3, Level 4, Level 5, then inconsistent six times. Turtle: (1, 4), (2, 1), (2, 2), (2, 4), (4, 3), (2, 4), (2, 2), (1, 3), (2, 4), (5, 2), (5, 2), (5, 4). Luhn: valid and invalid alternating, starting with valid. The extended set below gave 32 distinct autonomy inputs, 100 move sequences and 100 numbers, 50 of them valid.

The extended set follows from the same definitions:

```python
random.seed(2026)
extA=[{k:(b=="1") for k,b in zip(keys,f"{n:05b}")} for n in range(32)]
extC=["".join(random.choice("NSEW") for _ in range(10)) for _ in range(100)]
extB=[make(True) if i%2==0 else make(False) for i in range(100)]
```

The kernel prompt as it ran, with `{block}` the program's rendering, `{ins}` its numbered inputs and `{shape}` its result form:

```text
You are the kernel for a frozen program. The program is a pscale block, shown below as text: each line is one position, [address]: voicing, indented by depth. The root voicing says how to run it. Execute it by following the positions as the root instructs, carrying whatever the voicings tell you to carry, and arriving at a result for each input. Do not run code and do not use any tool except Read (for your instructions) and Write (for the output file). Record, for each input, the addresses you passed through and the result.

THE BLOCK:
{block}
INPUTS — run the program once for each:
{ins}

When all twelve are done, write a JSON file at /home/claude/pscale-exp/frozen/out-{name}.json using the Write tool: a list of twelve objects in input order, each {"input": <the input as given>, "walk": <the addresses passed through, as one string>, "result": <{shape}>}. Then reply with one line: done, and the twelve results in order.
```

For a model without tools, change two passages and nothing else. The tool sentence becomes `Do not run code.` The last paragraph becomes:

```text
When all twelve are done, reply with only a JSON list of twelve objects in input order, each {"input": <the input as given>, "walk": <the addresses passed through, as one string>, "result": <{shape}>}.
```

A one-input prompt says "the input" and asks for one JSON object.

- **Autonomy.** Inputs as `1. local=false, url=false, accounts=false, revenue=false, sovereign=false`; the result is the leaf's phrase exactly, such as "Level 3" or "inconsistent".
- **Luhn.** Inputs as `1.` followed by sixteen digits; the result is "valid" or "invalid".
- **Turtle.** Inputs as `1.` followed by ten letters from N, S, E and W; the result is the final position written exactly like "(3, 4)".
