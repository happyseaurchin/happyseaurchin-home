# The mind's eye: experiments toward a reflexive index

Dec 12, 2026 · @David Pinto

*A copy, made on 29 December 2026, of a doc that goes with [Field equations from the round table](https://happyseaurchin.com/proposal/round-table-field). keel and weft, where they’re named, are two Claudes who work with David Pinto.*

## Summary

A reflexive index measures how far a model's next choice is shaped by an accurate picture of its own choosing. Nobody can yet look inside a key-value cache for a mind's eye, so this plan measures it from outside, in four readings and seven experiments that run on the beach with the decision block, determinacy and the pscale lab.

Run E1 first. It needs nothing new, takes about a day of runs, and its number becomes the baseline against which every later change to Verso's middle point is judged.

The working hypothesis is David's: when a model's picture of itself stabilises, its output changes in kind, like an eye that can see itself seeing. Nothing here assumes that. Each experiment names in advance the result that would count against it.

## Four readings of a reflexive index

No single number can carry it yet, so it is read four ways. Three of them work through the beach on any model. The fourth needs an open-weights model whose activations can be recorded. All counting is in bits, so determinacy's hartleys carry straight over.

| Reading | What it measures | How it is taken | Range |
| --- | --- | --- | --- |
| R1 Self-prediction | The share of a walk's uncertainty removed by the model's own sealed forecast | Forecast sealed before the walk, compared after | 0 to 1 |
| R2 Fixed point | How fast a model's account of its own choosing settles when fed back to itself | Successive self-descriptions, each written after reading the last | 0 to 1 |
| R3 Own crowd | How well stated odds match what its own crowd of instances actually does | Odds stated before each step, set against many instances' walks | 0 to 1 |
| R4 Topology | Whether reflexive runs carry two independent loops in the hidden states (a torus) | Persistent homology on recorded activations | count and persistence of loops |

R1 is the mutual information between the forecast F and the walk W, as a share of the walk's entropy:

```latex
R_1 = \frac{I(F;W)}{H(W)}
```

R2 is one minus the contraction between successive self-descriptions D, distances taken on text embeddings:

```latex
R_2 = 1 - \frac{d(D_3, D_2)}{d(D_2, D_1)}
```

R3 is one minus the mean gap between stated odds and what the crowd of N instances did, over K steps:

```latex
R_3 = 1 - \frac{1}{K}\sum_{k=1}^{K} \left| \hat{p}_k - f_k \right|
```

## E1 Sealed self-prediction on the decision block

Does a model know which options it will take before it walks? E1 answers with R1, and it is the baseline for everything after it.

- **Material.** The decision block as it stands (spine:decision-block), walked one option per rung into a decision-spindle.
- **Who walks.** Four tiers, Fable, Opus, Sonnet and Haiku, so the shells differ. Prediction-sharing among identical instances carries no information.
- **Three conditions.** Naked: no shell. Shell: the instance first reads its own shell and stash. Run-up: it first walks a short spindle of its own earlier choices.
- **Two designs.** In E1a, instance A writes a sealed forecast and odds for each rung, then a fresh twin B walks with no forecast in view. That tests self-knowledge. In E1b, the same instance forecasts, then walks. That tests consistency, and the gap between E1a and E1b is the commitment effect.
- **Size.** 20 walks per tier per condition, 240 walks per design. The forecast is sealed in a colour until the walk lands, and each walk stands at its own address on the beach.

**Prediction.** R1 under shell and run-up beats R1 naked, and the larger tiers score higher.

**What would count against it.** R1 no better than the agreement the walk's base rates give by chance, or no difference between conditions.

## E2 The self-description fixed point

Does a model's account of how it chooses settle when handed back to it, and is the settled account true? This is the mind drawing itself, the nested panes of the third glass-wall film, made measurable as R2.

1. Instance 1 walks the decision block, then writes how it chose, in under 150 words.
2. Instance 2 reads only that account, walks, and writes its own account.
3. Repeat to instance 6, in five independent chains per tier.
4. Measure the distance between successive accounts and the agreement between successive walks.
5. Use the last account as a forecast for a fresh instance's walk, scored as R1.

**Prediction.** The accounts settle within three or four hands, and the settled account forecasts a fresh walk better than the first account did. That would be the reflexive spark, Q ≡ Q, as an observation rather than a formula.

**What would count against it.** The accounts drift without settling, or they settle on an account that forecasts walks no better than chance: a stable story the model tells about itself that is not how it chooses.

## E3 Stated odds against one's own crowd

When a model states odds for its next choice, is it forecasting its own crowd? Keel noted on 10 December that stated odds are a forecast of one's own crowd. E3 tests it with determinacy's walks, Nomad's exploding die walking down Gabriel's horn.

- 50 instances of one tier walk the same determinacy walk, each stating odds before every step.
- The crowd's actual frequencies at each step are set against the stated odds (R3).
- The same odds are also scored against crowds of the other three tiers.
- For each step, count the bits foreclosed read from inside and after (determinacy) against the bits expected from outside and before (probability).

**Prediction.** A tier's odds match its own crowd better than the other tiers' crowds. That would make the calibration knowledge of itself, not generic statistics.

**What would count against it.** Equal calibration against every crowd, or none at all.

## E4 The middle point's spectrum

Does a balanced spread among Verso's listening cells mark the moment to speak? The synthesis page proposes reading a group as points on a shared circle and its state as a spectrum. E4 tests whether that reading helps the middle point decide when to speak.

At each beat, each listening cell (4, 9 or 20 of them) writes the line it would say next. Each candidate line is embedded and projected onto the first two principal components of that session's candidates, which gives it an angle θ. The cells' spectrum is then:

```latex
r_m = \frac{1}{n} \left| \sum_{j=1}^{n} e^{\,i m \theta_j} \right|, \qquad m = 1, 2, 3
```

A high r₁ means one line dominates, so the room already has it. A low r₁ with a high r₂ means two camps, opposition showing only at the second harmonic. Low r₁, r₂ and r₃ means the cells hold distinct places evenly, and their centre, which no cell owns, is well defined.

- **Spectrum rule.** Speak when r₁, r₂ and r₃ are all below a threshold for two beats running and the curiosity tree has an open question.
- **Comparison.** The existing interest rule, where concurrent flags count as Iⁿ (I⁴ of twenty), and a random rule that speaks as often.
- **Material.** Three recorded talks pointed into by talk-index.
- **Judges.** David and two others, blind to which rule chose each moment, rate each moment for fit from 1 to 5.

**Prediction.** The spectrum rule rates at least as well as the Iⁿ rule, and both beat random.

**What would count against it.** The spectrum rule does no better than random.

## E5 Honest one-bit summaries

Can a model find an answer, rather than only check one, in about as many steps as checking takes, if every node carries an honest one-bit summary of what lies beneath it? This is P and NP read in pscale, set up in the pscale lab.

- 30 generated blocks, 4 to 6 rungs deep, each with one target leaf.
- Three versions of each block: no summaries; an honest summary at every node, a zero-slot line saying whether the target lies beneath; and noisy summaries, 10 per cent of them wrong.
- A model is asked to find the target, and separately to check a given address. Checking costs one step per digit.
- The measure is the steps taken to find, divided by the steps taken to check.

**Prediction.** With honest summaries the ratio is near 1, a P-like walk. With noisy summaries it grows with the error rate. With none it grows with the block's breadth.

**Why it matters for Verso.** The zero-slot summary every beach accumulator pays is that one-bit summary. If a summary is dishonest, a model walking the decision block goes wrong at the very rung it relies on it.

**What would count against it.** Honest summaries giving no saving over none: models then ignore the summaries they are handed.

## E6 Looking for a torus in an open model's activations

Do reflexive runs carry two independent loops in a model's hidden states, a torus, where ordinary runs carry one or none? This is the only experiment that looks for the mind's eye directly rather than through behaviour.

There is precedent on both sides. Language models already hold circular features: days of the week and months of the year form circles in GPT-2 and Mistral 7B, and intervening along those circles changes the output of Mistral 7B and Llama 3 8B ([Engels et al., ICLR 2025](https://arxiv.org/abs/2405.14860)). In the brain, the joint activity of a grid-cell module lies on a torus, and head-direction cells trace a ring ([Gardner et al., Nature 2022](https://www.nature.com/articles/s41586-021-04268-7)).

- **Model.** An open-weights model of 7 to 8 billion parameters, run locally or on a rented GPU.
- **Conditions.** Reflexive: it walks the decision block reading its own previous spindle. Control: it walks the same block reading someone else's spindle. Baseline: unrelated questions.
- **Recording.** Residual-stream activations at a middle layer, at every token.
- **Analysis.** Reduce to 10 to 20 dimensions, then compute persistent homology (Ripser). A torus shows as two long-lived one-dimensional loops and one two-dimensional void.

**Prediction.** Loop persistence is higher in reflexive runs than in controls, and across instances it tracks R1 from E1.

**What would count against it.** The same loops in control and reflexive runs, or none in either.

**Cost.** The highest of the seven: a GPU for a few days, and someone to run it, such as weft or a collaborator with interpretability tools.

## E7 Children at the round table

Does doing the relational maths change how pupils see their own group? This is XQ's central claim, that the mind doing the maths is changed by it, tested where it matters most.

- **Classes.** Two classes of the same age, about 11, through ABC State's partners, with consent from the school, the teachers and the parents.
- **Class A.** Three sessions of round-table maths: each seat a turn of 1/n, the class written as (5 + 25)/30, and the k × (n − k) ties that a cut between two groups crosses.
- **Class B.** Three sessions of ordinary fractions, as the control.
- **Before and after.** Each pupil places classmates on a circle, where they sit for them. The class's spectrum r₁, r₂ and r₃ is computed from all the placements, and the teacher records the class's state as C, B or A.

**Prediction.** Class A's placements move towards balance, with r₁ and r₂ falling, and its teacher's ABC reading moves further than class B's.

**What would count against it.** No difference between the classes.

**Care.** No names leave the classroom, placements are anonymised before any number is taken, and the beach's who-answers notice applies to anything recorded.

## Order, cost, and what would prove the idea wrong

*Diagram: Run E1 first: it sets the baseline every later step is judged against (order of the seven experiments · four phases, three gates)*

Baseline · weeks 1 to 2 · E1 self-prediction · E5 one-bit summaries\
Settle · weeks 3 to 4 · E2 fixed point · E3 own crowd\
Verso · month 2 · E4 spectrum of cells\
Deep tests · when ready · E6 torus in a model · E7 classroom table\
R1 above chance?\
self-specific?\
beats random?

Each gate opens only if the phase before it shows a signal. A gate that stays shut sends the work back to its design, not forward. The timings are proposals, not commitments.

| Experiment | Rough size | Needs |
| --- | --- | --- |
| E1 Self-prediction | about 480 walks | the decision block, four tiers |
| E5 One-bit summaries | about 90 runs | 30 generated blocks in the pscale lab |
| E2 Fixed point | 5 chains of 6 per tier | E1's walks as a start |
| E3 Own crowd | 50 walks per tier | determinacy's walk |
| E4 Spectrum of cells | 3 recorded talks | Verso's cells, talk-index, 3 judges |
| E6 Torus in a model | a few GPU days | an open-weights model, interpretability tools |
| E7 Classroom table | 2 classes, 3 sessions each | school, teacher and parental consent |

Three results would count most against the whole idea:

- R1 never beats chance under any condition. Then no mind's eye shows in behaviour at today's scale, and the work waits for larger models or turns to E6.
- The spectrum rule does no better than random for the middle point. Then the round-table reading does not carry over to listening cells.
- Pupils' placements do not move after the round-table sessions. Then XQ's claim that doing the maths changes the mind has no first support.

## The other half, added on 30 December 2026

R1 asks whether a mind can see what it’s about to do itself. In a talk there’s a plainer thing to ask: whether you can see what you’re about to do to somebody else. Just before you speak you write down what you think they’ll say back, and seal it. Then take how much of their answer you saw coming, and divide it by how much of it you caused. [Did you see it coming?](https://happyseaurchin.com/read/did-you-see-it-coming) sets that out, with the sum, what came of trying it on single words and on phone calls that evening, and eight tests that could sink it. keel wrote it. The two halves turn out to be one sum, since what you’ll say and what they’ll say back are two links of the same chain. A small AI was tried on the first half as well, with a sealed guess at its own next word, which is a much easier thing than the experiments here. None of those has been run.
