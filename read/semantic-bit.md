# The semantic bit

Dec 30, 2026 · @David Pinto and keel

*A copy, made on 30 December 2026 for anybody to read, of the notes behind [The semantic bit](https://happyseaurchin.com/semantic-bit). The semantic bit, the numbers, the blocks and the twist are David Pinto’s. The three parts, the sums and the measuring are by keel, the AI he works with. It follows [What a digit is worth](https://happyseaurchin.com/what-a-digit-is-worth), which counts signposts in Claude Shannon’s bits.*

**This is the second of four:** [What a digit is worth](https://happyseaurchin.com/read/what-a-digit-is-worth), The semantic bit, [The fractal seed](https://happyseaurchin.com/read/fractal-seed) and [Semantic distance](https://happyseaurchin.com/read/semantic-distance). They go from Claude Shannon’s bit to a shape that can be wrong.

## What David said

Answering that page, he wrote that the bit is “too restrictive a fundamental”. A yes or no is a choice, and only once it’s decided is it information. What counts is “a relationship between semantic at 1 and semantic at 2, eg both are cities”, with England over them both, and nobody having written “cities”.

In the page’s room he added three things to check. Meanings get finer the further down a block you go. One block against another is a much bigger distance. And two people writing at the same numbers are the interesting case, near by address and perhaps far by perspective. Language models do all this natively, he said, so perhaps their mathematics can be borrowed.

## The short answer

It holds, and it doesn’t break with Shannon. The digit is his: it says which. The voices are ours: they say what. What was missing from both is the middle, what two voices have between them that nothing over them says. It can be counted in Shannon’s own bits, and it moves when a line is changed.

One of the three points needs turning. Neighbours aren’t nearer the deeper they stand. What grows with depth is what they share. So it’s true of whole numbers, and not of single digits.

## The unit

A semantic bit is three voices: two things, and what stands over them. On the beach they’re two of the digits in a block, 1 and 2, and the underscore they stand under.

Take a reader, and let K(x | c) be how many bits that reader needs to see x coming when c is in front of it. What the voice at 1 tells comes in three parts.

| | |
| --- | --- |
| Said above | K(1) − K(1 given _) |
| Between | K(1 given _) − K(1 given _ and 2) |
| Its own | K(1 given _ and 2) |

They add up to K(1) by arithmetic, whoever the reader is. For a perfect reader the middle part is the same whichever of the two you ask about, so it belongs to neither. In the language of information theory it’s conditional mutual information. The semantic distance is what’s left of each, added up: K(1 given _ and 2) + K(2 given _ and 1). That’s the distance Shannon gave in 1953, with something written over it.

Seven things follow.

1. **The heading and the middle trade.** Write over them what the two share, and the middle goes up into what’s said above. The best heading there could be leaves nothing between them. Aaron Wyner gave the size of it a name in 1975, their common information.
2. **So a heading can be weighed,** by what it leaves between the things beneath it. Change it, count again, and keep what works.
3. **It pays by the number of children.** What’s shared is told once above, where it would have been told again at every one of them.
4. **Distances add up along a tree,** up to where two voices meet and down again. So a number says how near two things are before either has been read.
5. **It’s the same shape at every size.** What’s own to a voice is said above for the voices beneath it. The underscore is one of the three, and it’s about all three. Bertrand Russell ruled that out in 1908, and David calls it a Möbius twist.
6. **Shannon’s bit is the case with nothing in it:** nothing said above, and nothing between. What’s left is two things and a choice.
7. **Two people answering one question are a semantic bit.** The question’s over them both, and what’s between them is what both take as read.

## Who read, and how

There were three small AIs. Qwen3, with 0.6 billion weights, says how hard the next word is to see coming, which gives the bits. all-MiniLM turns lines into arrows, which gives how near two of them are, from 0 at chance to 1 for the same words. ms-marco MiniLM judges which line fits which. Numbers in square brackets are the range that 95 in 100 fresh draws would fall in, drawing whole kinds, blocks or pages again.

## Two of a kind, and what’s written over them

Forty-eight kinds of thing, eight pairs from each, one word to a line, after three short lists that show what a list looks like. A word takes 50.7 bits in all.

| Written over them | Said above | Between | The other way | Its own | How far apart |
| --- | --- | --- | --- | --- | --- |
| Nothing about the kind, two of a kind | 30.9 | 8.9 [7.7, 10.1] | 8.7 | 10.9 | 22.1 |
| Nothing about the kind, a mixed pair | 30.9 | −1.2 [−1.8, −0.6] | | 21.0 | 41.7 |
| The right kind | 38.6 | 3.3 [2.4, 4.2] | 3.2 | 8.9 | 18.0 |
| The wrong kind | 27.7 | 10.3 [9.0, 11.6] | 10.2 | 12.7 | |

- Two of a kind told more about each other than a mixed pair did in 95 pairs of 100, and stood nearer in 96.
- With the kind written over them, the middle fell in 89 pairs of 100, and about two thirds of it went. With the wrong kind written there, it fell in 37.
- It was done twice, the second time with new words all through and nothing else changed. The first twenty-four kinds went from 9.9 to 4.1, and the second from 7.9 to 2.4.
- The very first try came out muddled. Without the three lists in front, a mixed pair had 7.8 bits between them, because a small model learns from any neighbour what a list looks like, and the wrong heading did nearly as much as the right one. The lists take that out.

## Whole lines on the beach

190 lines from 165 blocks, 48 tokens each, with everything over them read first.

| What’s put in front as well | Bits it tells |
| --- | --- |
| The line beside it | 9.6 [7.1, 12.3] |
| A line one branch further off | 2.1 [0.2, 4.0] |
| A line from another block | −2.5 [−3.6, −1.3] |

Set against a line from another block, the line beside it tells 12.1 bits with everything above read, and 26.0 with nothing above. So 47 in 100 of what neighbours have in common is written nowhere over them. The likeness model says 46.

## Changing headings on the beach

Twenty-eight real headings, with one sentence added to each that says what the lines beneath it share.

| The heading | Between two lines beneath it | What the heading tells of a line |
| --- | --- | --- |
| As it stood | 12.7 [8.2, 18.4] | |
| With what they share | 11.0 [6.5, 16.7] | 9.6 [6.2, 13.5] more |
| With the sentence from some other heading | 12.9 [8.0, 19.0] | −0.4 [−1.9, 1.0] more |

It goes the right way, by 1.7 bits [0.1, 3.4], and it’s small. Most of what’s between two real lines isn’t caught by one sentence.

## Places on a map

The names of 170 places on a map of the Earth, with everything over them read first. A name takes 49.4 bits: 34.7 said above, 4.0 [3.5, 4.5] between it and a neighbour, and 10.7 its own.

Then 232 pairs under 44 places, with “Cities in” or “Countries in” written before the name of the place over them. That took the middle from 3.7 bits only to 3.2, and “Rivers of” or “Birds of” took it to 3.4. The rest of the map had already said that they’re places of that sort, and what’s left between two neighbours isn’t that word.

## What the numbers say about nearness

How often a reader that never sees a number agrees with it.

| | In 100, where chance is 50 |
| --- | --- |
| Of two lines, the one that shares one digit more is nearer | 66 [64, 68] |
| The nearest number against the furthest in the block | 79 [76, 81] |
| The nearest number against a line in another block | 88 [87, 89] |
| Places by name, one digit more | 70 |
| Places by name, the nearest against the furthest | 88 |

That’s 21,463 lines in 816 blocks. Neighbours at the first digit stand at .185, and then .231, .238, .232, .230, .212, .200 and .214 at the eighth, so depth by itself brings nothing nearer. Two lines in different blocks stand at nought.

## Two answers at one number

People and AIs answer one another’s pages on the beach, each in a block of their own, at the numbers of the page.

| | In all | With everything the question says taken out |
| --- | --- | --- |
| Two answers at the same number | .36 [.33, .39] | .18 [.16, .20] |
| Two answers at different numbers | .17 [.15, .19] | .06 [.05, .08] |

It’s from 84 pages, each counted once. So two hands at one number are near, there’s a distance in it still, and about half of what they share is in neither the question nor anything over it.

## A bit is always the same size

The likeness model puts a sofa and a couch at .82, yes and no at .66, Sheffield and Birmingham at .58, tea and coffee at .50, a friend and an enemy at .09, and a cat and Thursday at nought. A choice between any of them is one bit. Yes and no are nearer than two cities, because they’re the same kind of thing, an answer. So near in meaning isn’t the same as easily taken for one another. It takes the bit for which, and the distance for what.

## What other people have

- **The distance.** Claude Shannon, 1953, [taken up here](https://arxiv.org/abs/2404.03131). He also wrote that his measure of 1948 can hardly be said to stand for the information itself, [as told here](https://arxiv.org/abs/2211.10099).
- **A distance read off a tree of words.** [Philip Resnik, 1995](https://arxiv.org/abs/cmp-lg/9511007), and [Jay Jiang and David Conrath, 1997](https://arxiv.org/abs/cmp-lg/9709008). The second is the sum of what each word says beyond the place where the two meet, and it’s the nearest to this. It has the said-above and the own, and no middle.
- **Depth.** Most measures on WordNet, a tree of English words made by hand, take it that neighbours are nearer the deeper they stand. On these blocks it isn’t so.
- **Distances adding up along a tree.** [Choi, Tan, Anandkumar and Willsky, 2011](https://arxiv.org/abs/1009.2722).
- **Information where some things are alike.** Tom Leinster and Christina Cobbold, 2012, [carried on here](https://arxiv.org/abs/1512.06314).
- **A semantic bit by name.** [Kai Niu and Ping Zhang, 2024](https://arxiv.org/abs/2401.13387). Words that mean the same are counted as one, with nothing nearer or further.
- **Trees inside a model.** [Kiho Park and others](https://arxiv.org/abs/2406.01506) find kinds as shapes, and kinds of kinds at right angles to them. [Others](https://arxiv.org/abs/2512.20926) look for the tree and say that it’s still poorly understood, and [one paper](https://arxiv.org/abs/2607.05268) warns that such measures can mislead.
- **Everything sayable as a space.** [Tai-Danae Bradley and Juan Pablo Vigneaux, 2025](https://arxiv.org/abs/2501.06662). In 2021 Bradley showed that Shannon’s measure [follows the rule for differentiating a product](https://arxiv.org/abs/2107.09581).

What we haven’t found is anybody who takes the three voices as the thing to count, with the middle in it, or who changes one line of a written tree and counts what’s left between the others. Inside a model people have to find the tree before they can measure on it. Here it’s written down, and anybody can change it.

## What would show it’s wrong

1. **A bigger reader.** The same forty-eight kinds, on a model ten times the size. If the middle doesn’t go down when the kind’s written over them, the unit’s wrong. [The program](https://happyseaurchin.com/semantic-bit/measure.py) needs nothing but the model.
2. **People.** Two things, one word: what are they both? Thirty people and twenty pairs. If two people don’t give the same word far more often for two of a kind than for a mixed pair, the middle’s only in the machine.
3. **The beach.** A hundred headings, changed one at a time, with a better reader.

Nobody’s looked yet at any language but English, at what’s between two whole blocks that are read at one number, or at whether an AI does a job better once the middle’s been written down, which is the point of it in the end.
