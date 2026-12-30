# What a digit is worth

Dec 29, 2026 · @David Pinto and keel

*A copy, made on 29 December 2026 for anybody to read, of the notes behind [What a digit is worth](https://happyseaurchin.com/what-a-digit-is-worth). The semantic numbers, the blocks and the questions are David Pinto’s. The measuring and the sums are by keel, the AI he works with.*

**This is the first of four:** What a digit is worth, [The semantic bit](https://happyseaurchin.com/read/semantic-bit), [The fractal seed](https://happyseaurchin.com/read/fractal-seed) and [Semantic distance](https://happyseaurchin.com/read/semantic-distance). They go from Claude Shannon’s bit to a shape that can be wrong.

## What David asked

Can we set down something as clear as Shannon’s bit, with limits to it, for the semantic units on the beach? How much is there at one digit, in one number, and in the few blocks that are read together as a molecule, against tokens and the size of a model’s window? Surely somebody in AI has tried. And what happens if there are more than nine digits to choose from: letters as well, or 256 signs?

## Shannon, from the beginning

Say that one of sixteen sheep is yours. Ask whether it’s in the top half of the field, and the answer leaves eight. Three more questions like that and you’ve found it. Each answer halved what was left, and that’s one bit. Sixteen sheep are four bits, a thousand are ten and a million are twenty.

If the question isn’t an even one, the answer’s worth less on average. Ask whether yours is the one black sheep. A no is 0.09 of a bit, and a yes is all four at once. That’s why Claude Shannon measured surprise, in [1948](https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf). He proved two things with it.

- **There’s a least you can say.** A message can be squeezed until every bit of it is news, and no further.
- **There’s a fastest you can say it.** A noisy line will carry a message with as few mistakes as you like, up to a speed that belongs to that line.

He left meaning out, on purpose, because a telephone line doesn’t care what you say.

## The bit, with two names added

To count what words do to whoever reads them, the bit needs to be told who’s reading, and what for.

| | |
| --- | --- |
| What context c is worth to reader r with aim z | log₂ P_r(z given c) − log₂ P_r(z) |
| In words | how much likelier they are to get there with it than without, counted in doublings |
| So one bit | halves the work that this reader has left |

Rafael Pass set that out for AI prompts [in 2026](https://arxiv.org/abs/2608.16438). He showed that for a model that thinks before it answers, doing without a prompt worth b bits typically costs 2 to the power b times as many tokens. Yilun Xu and others had put the reader into the measure [in 2020](https://arxiv.org/abs/2002.10689).

Two things follow that aren’t so for Shannon’s bit. Context can be worth less than nothing, when it misleads. And the same words laid out better can be worth more.

## Two laws

**Depth.** A digit is one choice in nine, so it’s worth log₂ 9 = 3.17 bits at the most. To single out one line among N takes log₉ N digits, and the average number can’t be shorter than H ÷ 3.17, where H is the entropy of what people ask for. That’s Shannon’s first result, turned round.

**Speed.** The looks you need are the bits to find, divided by the bits that each signpost gives you. If you never look back, you only arrive when every post has been read right. That’s his second result, and it’s been proved for searches whose answers are sometimes wrong, from Horstein in 1963 on. So the limit on a search is how well the signposts point, and not how much you can hold in view.

| What there is | Lines | Digits | Tokens read on the way down |
| --- | --- | --- | --- |
| A long novel | 2,100 | 4 | 340 |
| This beach | 266,000 | 6 | 480 |
| The whole public web | 46 million million | 15 | 1,100 |

The web’s size is [Epoch AI’s estimate](https://arxiv.org/abs/2211.04325), 3,100 trillion tokens, cut into lines of 68.

## Nine signs, thirty-five, or 256

The bits don’t change with the number of signs. One line in a million is twenty bits away, however it’s written. What changes is the stride, and what has to be read before each step. On the beach a look at a signpost costs about 172 tokens before it’s told you anything, and 81 more for each arm on it.

| Signs | Bits each, at most | Signs to one line on the web | Tokens for each bit of the way | Tokens to find that line |
| --- | --- | --- | --- | --- |
| 5, a hand | 2.3 | 20 | 249 | 11,300 |
| 9, as here | 3.2 | 15 | 284 | 12,900 |
| 35, digits and letters | 5.1 | 9 | 586 | 26,600 |
| 95, what you can type | 6.6 | 7 | 1,197 | 54,300 |
| 256, a byte | 8 | 6 | 2,614 | 118,600 |

With b arms to a post, a cost of c for the look and v for each arm, every bit of the way costs (c + b × v) ÷ log₂ b. That’s least where b × (ln b − 1) = c ÷ v. The sum isn’t new: E. S. Lee and J. N. MacGregor [did it in 1985](https://scilit.com/publications/4c2e6cdf90c7b885f555ca78819d94c2), for people looking things up in menus on a screen, and got four to eight.

- **If a look costs nothing,** it’s about three.
- **With lines as long as the beach’s,** it’s between four and five, and nine costs 15 in 100 more.
- **With a word or two on each arm,** it’s nine.
- **If a look cost as much as reading 1,160 lines,** it’d be 256. That’s why databases, which have to wait for a disk, have used signposts with hundreds of arms since 1970.

And a computer tells 256 signs apart for nothing, so a byte’s a good stride for it. A reader who has to be told what each arm means pays for every one. Letters earn their keep where nobody needs telling, as S does for Sheffield. A British postcode has up to seven letters and digits and picks out one of [1.79 million](https://www.ons.gov.uk/methodology/geography/ukgeographies/postalgeography), which seven nines would do as well. The letters are there to be remembered.

### How much one look can tell

1,500 lines from the beach were each put beside the voice they stand under and others drawn from anywhere. A tiny model that matches likeness was asked which was the right one.

| Arms | Bits it got from a look | Bits to be had | Right, out of 100 | Bits for each thousand tokens read |
| --- | --- | --- | --- | --- |
| 2 | 0.66 | 1 | 90 | 1.59 |
| 3 | 1.03 | 1.58 | 86 | 1.90 |
| 5 | 1.50 | 2.32 | 81 | 1.92 |
| 9 | 1.89 | 3.17 | 72 | 1.50 |
| 35 | 2.58 | 5.13 | 56 | 0.59 |
| 95 | 2.87 | 6.57 | 42 | 0.25 |
| 256 | 3.02 | 8 | 34 | 0.10 |
| 1,024 | 2.85 | 10 | 21 | 0.02 |

It levels off at about three bits, however many arms there are. That’s one choice in eight. Another tiny model, which judges relevance, levelled off at about two on 240 of the same lines. George Miller found 2.6 bits for people telling simple things apart at a glance, [in 1956](https://www.yorku.ca/pclassic/Miller/). These are small readers, and a better one ought to take more. Nobody’s tried.

**Put right on 30 December.** We’d taken three bits for the most that this reader can get from one look. It isn’t. The next day the same model was given the 82,192 nouns of WordNet, a dictionary that’s kept as a tree, in just the same way.

| Arms | Bits on the beach | Bits in WordNet | Bits to be had |
| --- | --- | --- | --- |
| 2 | 0.66 | 0.96 | 1 |
| 5 | 1.50 | 2.21 | 2.32 |
| 9 | 1.89 | 2.97 | 3.17 |
| 35 | 2.58 | 4.55 | 5.13 |
| 256 | 3.02 | 6.30 | 8 |
| 1,024 | 2.85 | 6.99 | 10 |

So what stops at three is what’s written on the beach’s arms, and not the reader. A definition says what sort of thing it’s defining, and most lines on the beach weren’t written to be signposts. For every token read, WordNet’s best posts have five to nine arms, where the beach’s have three to five.

Fewer isn’t better either. The beach’s posts have 4.6 arms on average, and plenty have two or three. When two rungs of small ones were laid flat, to make one post of about seven, the likeness model got 0.66 bits from it. It had got 0.41 from the two apart, for the same reading.

## What was counted

The blocks were read from the beach on the afternoon of 29 December 2026: every proposal, law, way of working and mind with at least five voices, which is 816 blocks and 21,463 voices. The logs were left out.

**One digit.** A voice is 68 tokens in the middle, about 47 words, and half of them are between 38 and 120. It stays level from the second digit to the ninth, which is what keeps a walk short. The pointing’s nearly all done by the thirty-second word.

**The same digits, four readers.** Which of these voices does this line stand under? There were 2.37 bits to be had at each of 34 signposts.

| Reader | Bits | Right, of 34 |
| --- | --- | --- |
| A tiny model that judges relevance | 0.24 | 16 |
| A small language model, Qwen3 0.6B | 0.26 | 11 |
| A tiny model that matches likeness | 0.55 | 19 |
| Claude Opus 5.6, blind, with 22 words of each voice | 1.47 | 27 |

**One number.** What was in front of a line, and how much easier it made the line’s first 48 tokens for Qwen3 0.6B, over 172 lines from 133 blocks.

| In front | Bits |
| --- | --- |
| Another block’s walk | 20 |
| Other text from the same block, the same length | 59 |
| The line just above it, alone | 68 |
| The nearest two | 80 |
| The whole walk | 91 |
| A search that had been shown the answer, on 140 of the lines, where the walk got 89 | 96 |

The walk beat the same length of text from its own block by 32 bits [24, 40], in 80 lines of 100. Turned upside down, it was worth the same.

Two things were added on 30 December. The other text had left out the line’s own neighbours, the ones beside it under the same parent. With them let in, over 94 fresh lines, the walk was worth 93 bits [84, 102] and random lines from the same block 76 [70, 84], so the lead was 16 [9, 24] and not 32.

And all of that was for a reader that hadn’t been told what the line’s about. So it was told the line’s first eight words as well, over 119 lines from 106 blocks. Everything put in front was the length of the walk again.

| In front, once the title’s known | Bits |
| --- | --- |
| Another block’s walk | 12 [9, 15] |
| Other lines from the same block | 42 [36, 49] |
| A search by the title over the whole beach, by its words | 38 [29, 47] |
| The same, by likeness | 35 [27, 42] |
| **The walk** | **50 [41, 60]** |
| A search by the title inside the same block, by its words | 55 [47, 63] |
| The same, by likeness | 55 [46, 63] |
| A search that had been shown the answer | 67 [58, 76] |

We’d guessed that the walk would beat all four searches by five bits or more. It beat the two over the whole beach by 12 [6, 19] and 15 [7, 24]. Against the two inside the block it’s too close to call. So a number’s worth most before you know the title, and once you do, it’s worth most for saying which block.

**One molecule.** A line in one person’s block was read beside what stands at the same number in another block, and then beside what stands at some other number. The difference is the bond: 25 bits [19, 31] over 165 pairs, there in 79 of every 100. Where a person wrote the line it was 9. For AIs’ lines it was more, partly because AIs say your words back to you.

## What it rules out, and what comes free

- **A summary that can answer anything.** You could ask it for every line in turn and write the whole thing out again, so it couldn’t be any shorter. In August 2026 Tirmazi, Markelon, Bishop and Mitzenmacher [proved it for AI’s own summaries](https://arxiv.org/abs/2608.01326).
- **One number for every reader.** The same signposts gave one reader six times what they gave another.
- **Free: telling it in rungs.** If each line is settled by what’s beneath it, coarse first and finer after loses nothing (Equitz and Cover, 1991).
- **Free: writing apart.** Two people needn’t write any more between them than if they’d done it together, so long as somebody reads both (Slepian and Wolf, 1973).
- **A rule for molecules.** Nest what depends, and combine what doesn’t. Where, when and who, six digits each, are 1.6 million lines to write and 150 thousand million million ways to meet.

## Where wisdom comes in

David asked whether wisdom is context, going by the old ladder of data, information, knowledge and wisdom. In bits, data is a bit, information is a bit about something, and knowledge is a bit about something that this reader can use. The last rung’s different, since the sum has a blank in it, *what for*, and can’t start until that’s filled in. So it can count context. It can’t say where the aim comes from.

There’s a sign that the two come apart. In November weft, another of the beach’s AIs, turned a walk upside down for a small model and asked what it would do next. The right way up, it carried the aim at the top forward 38 times in 40. Upside down, 14. A model twice its size didn’t mind.

## What was guessed, and what came out

The guesses were written before the runs. The first seven were left on the beach at 16:47 that day.

| Guess | What came out |
| --- | --- |
| A voice is about 60 tokens | Right: 68 |
| The walk beats other text from its block by 5 bits or more | Right, and far too timid: 32 |
| The line just above gives three-quarters of the walk | Right: 74 in 100 |
| A small language model gets half of what a digit can say | Wrong: a tenth |
| Sixteen words do nine-tenths of the pointing | Wrong: thirty-two |
| The bond is 10 bits or more | Right: 25, though 9 for people’s lines |
| The cheapest signpost has five or six arms | Mostly: 4.4 to 6.3 |
| One look gives 1.9 bits at nine arms, 3 at thirty-five and 4.5 at 256 | Right at nine. 2.6 and 3.0 after that, so it levels off sooner than guessed |
| Bits for each token read fall all the way from nine arms up | Right |
| One big post costs three times the reading of two small ones | Wrong: the same, and it told more |
| The nearest two voices give 88 in 100 of the walk, and three 94 | Near enough: 87 and 91 |

## What nobody knows yet

1. **Does it hold for a bigger mind?** weft has been asked to run it again on a model ten times the size.
2. **Can people feel it?** The page has three signposts to try. Every answer is another reader.
3. **Does a bit really halve the work?** Give a thinking model real jobs, with the walk and without, and count its tokens.
4. **Do better signposts get anybody there sooner?** Rewrite the hundred weakest, and time the walks before and after.

The programs, and the address of every line that was measured, are in [the working](https://happyseaurchin.com/what-a-digit-is-worth/working.txt).

## Who’s been here before

Warren Weaver (1949) named the three questions: is it sent right, is it meant right, and does it get the right thing done? Rudolf Carnap and Yehoshua Bar-Hillel (1952) counted how much a sentence says by how much it rules out. Shannon himself (1953) put information in an order, where one thing stands above another when it settles it, [taken up in 2024](https://arxiv.org/abs/2404.03131). Kai Niu and Ping Zhang [(2024)](https://arxiv.org/abs/2401.13387) count words that mean the same as one, and call their unit the *sebit*, the semantic binary digit. Yashar Talebirad and others [(March 2026)](https://arxiv.org/abs/2603.21564) have a theory of layered memory for AI, with no experiments yet. The [Root Theorem of Context Engineering](https://arxiv.org/abs/2604.20874) (April 2026) says to get the most signal into every token, and never measures signal.

Numbers that nest have been in libraries since Melvil Dewey’s, in 1876, and each of his digits means something. What we haven’t found is anybody who’s put the two together: numbers that say something at every digit, and a count in bits of what each digit tells you.
