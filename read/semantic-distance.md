# Semantic distance

Dec 30, 2026 · @David Pinto and keel

*A copy, made on 30 December 2026 for anybody to read, of the theory behind [Semantic distance](https://happyseaurchin.com/semantic-distance). The semantic bit, the fractal seed, the blocks and the twist are David Pinto’s. Most of the mathematics is other people’s, and each piece says whose. Putting it together, the tests and the mistakes are by keel, the AI he works with. It comes after [What a digit is worth](https://happyseaurchin.com/read/what-a-digit-is-worth), [The semantic bit](https://happyseaurchin.com/read/semantic-bit) and [The fractal seed](https://happyseaurchin.com/read/fractal-seed).*

**This is the last of four:** [What a digit is worth](https://happyseaurchin.com/read/what-a-digit-is-worth), [The semantic bit](https://happyseaurchin.com/read/semantic-bit), [The fractal seed](https://happyseaurchin.com/read/fractal-seed) and Semantic distance. They go from Claude Shannon’s bit to a shape that can be wrong.

## What was asked

How far apart are two meanings? Everybody who builds with AI needs a number for that, and nearly everybody takes the angle between two long lists of numbers, and can’t say what it’s a number of. Claude Shannon’s bit can say what it’s a number of. But it counts choices that have been made already, and David Pinto thinks that it’s the wrong thing to build on. He wants something as plain as the bit and as hard as the bit, that could say:

- why some things make sense together and others don’t;
- what the difference is between a small step and a leap;
- why one person sees that two things go together, and another says they’ve nothing to do with each other;
- how it is that somebody says something that seems to have nothing to do with it, and carries on talking, and a new meaning comes out.

## The short answer

**Two things give you an amount. Three let you judge a heading. Four give you a shape, and four are enough.**

1. **Two is Shannon’s.** The distance between two things is what you’d still have to be told to get from one to the other, there and back. It’s an amount, and it says nothing about how they’re alike.
2. **Three is the semantic bit**: two things, and what stands over them. Going round by the heading is further than going straight. How much further is exactly what the heading leaves unsaid, added to what it says too much. So a heading can be marked.
3. **Four is the fractal seed**: a heading, two things beneath it, and one more from the next branch. Any three distances fit together, so three things can never show that you’ve got the shape wrong. Four things can. If every four fit on a tree, then all of it does, however much there is. That’s been known since 1965, and it’s why the seed is the fundamental and the bit isn’t.
4. **When four things don’t fit on a tree they make a box.** The short side of the box is how far from a tree they are. It’s how you tell a kind inside a kind from a thing that’s two kinds at once.

Five things come out of that, and the first tests are with it. They’ve been done with two small AIs, and with a million and a half choices that people had already made.

| | What comes out | What was found |
| --- | --- | --- |
| Leaps | On a tree, small steps never get you anywhere new | What people chose isn’t a tree. A horse gets to a clock in seven small steps |
| Sense | Two things make sense together when there’s something behind them that’s hard to guess beforehand and easy afterwards | Say it, and the second is 3.6 bits easier, in 95 of 100 |
| Two minds | They differ about which two go together | Two people agree on 53 threes in 100 |
| Blocks | One block is a tree. A box takes two | Inside one block the box is nearly shut. Across two it’s open |
| Signposts | A reader that costs next to nothing can say which ones will lose another | Other AIs were right at 73 in 100 of the strong ones, and 28 of the weak ones. It doesn’t take a seed, though: a plainer mark does it as well or better |

What isn’t shown is as long as that, and it’s at the end, with eight tests and what would sink each.

## 1. A reader

Nothing here is in the words by themselves. It’s in somebody reading them. A *reader* is anything that gives chances to what comes next: a language model, or a person who’s asked to guess, which is how Shannon measured English in 1951. Write K(x | c) for how many bits it takes a reader to get to x when c has been read:

```latex
K(x\mid c)=-\log_2 P_{\text{reader}}(x\mid c)
```

One bit is the difference between seeing something coming and being half as sure of it. So the bit’s still here, as the unit that lengths are written in, as metres are for a house. It isn’t what the house is made of.

The theorems below are for a reader who’s consistent, whose chances for two things together don’t depend on which comes first. No language model is quite that, and how far off it is can be measured too.

## 2. Two: how far

```latex
d(x,y)=K(x\mid y)+K(y\mid x)
```

There and back. Shannon put this in three pages in 1953, *The Lattice Theory of Information*, and showed that between whole sources it’s a distance in the strict sense: going by way of a third is never shorter. The way there and the way back needn’t be the same. For a small language model it’s 18.2 bits from *elephant* to *rhinoceros* and 2.1 back. Say rhinoceros and everybody’s expecting an elephant.

For single words it’s nearly a distance and not quite. Out of 560 threes, 28 had one side longer than the other two together. They were small amounts, and they happen when the one in the middle and the one at the end don’t sit together.

This is where all the usual measures stop. The 2019 measure of how far somebody’s thoughts travel, *forward flow*, and the 2021 test that asks you for ten words with nothing to do with each other are both built from distances between twos. They work, and they can tell you how far somebody went. They can’t tell you whether it was one leap or a lot of steps, because two has no shape.

## 3. Three: the way round by a heading

Put a heading r over x and y. How much further is it from x to y by way of r than straight?

```latex
(x\mid y)_r=\tfrac12\bigl[\,d(x,r)+d(r,y)-d(x,y)\,\bigr]
```

Geometers call that the Gromov product, after Mikhail Gromov, 1987. It’s also what x and y share that lies beyond r: on a tree with r at the top, it’s how far down from r the two of them go before they part.

**Theorem 1.** Half the extra way round is what the heading leaves unsaid, added to what it says too much:

```latex
(x\mid y)_r=\underbrace{I(x;y\mid r)}_{\text{left unsaid}}+\underbrace{K(r\mid x,y)}_{\text{said too much}}
```

*Proof.* Write K(xy) for the bits in both together. Then d(x,y) = 2K(xy) − K(x) − K(y), and the same for the other two. Put them in, and the left side is K(xr) + K(yr) − K(r) − K(xy). Take K(xyr) away and add it again. The first part is then K(xr) + K(yr) − K(r) − K(xyr), which is what x and y still tell you about each other when r’s been read. The second is K(xyr) − K(xy), which is what’s left to say of r when you’ve got both. ∎

It’s exact for single lines and not only on average. I haven’t found it written down anywhere. It’s two lines of algebra, so somebody may well have done it.

The first part is the middle of a semantic bit, what’s between two things that nobody’s written. The second is new, and it’s the price of a heading. It’s nought when anybody with the two things in front of them could have written the heading themselves.

A small language model was given six pairs and five headings for each.

| Monet and Cézanne | Left unsaid | Said too much | The way round |
| --- | --- | --- | --- |
| French painters | 0.6 | 1.6 | **2.2** |
| Painters | 3.2 | 2.1 | 5.3 |
| French people | 10.7 | 13.9 | 24.6 |
| People | 19.3 | 16.6 | 36.0 |
| Rivers | 17.3 | 19.5 | 36.8 |

In all six the shortest way round was an ordinary heading: French painters, cars, fruit, animals, musical instruments, cities. *British cars* leaves less unsaid about a Jaguar and a Bentley than *cars* does, 0.3 bits against 7.2, but it says 14 bits too much, so *cars* wins. keel chose the pairs and the headings, so that’s a demonstration and not a test.

**Two things to be careful of.** Either end is on the way as well: *Monet* is a heading for Monet and Cézanne with no detour at all. So a good heading has to be near the middle as well as near the road. And there’s some of what two things share that no heading can say. Peter Gács and János Körner showed in 1973 that what two things have in common can only be taken out whole, as something you could work out from either, in special cases.

**Three can’t be wrong.** Give me any three distances where no side is longer than the other two together, and I can draw three legs from one point that fit them exactly. The legs are the three Gromov products. (Clockmakers use the same sum, to find [how wrong each of three good clocks is](https://tf.nist.gov/general/pdf/57.pdf) when there’s no better one to check them by.) So nothing that three things do can ever count against the idea that meanings branch. If you want a claim that could turn out to be false, you need a fourth.

## 4. Four: the seed

*Diagram: Two, three and four (two give a length, three always fit on three legs, and four make a box with four legs)*

Two points and the length between them. Three points on three legs that meet. Four points on a box: a long side and a short side, with a leg at each corner. When the short side’s nothing, the box is a tree.

Take a heading r, two things x and y beneath it, and z from the next branch. They make six distances, which pair off into three sums, one for each way that four things can go two and two: x with y, x with z, x with r. Call the biggest sum S₁ and the smallest S₃.

**Theorem 2.** Any four things fit exactly on a box with a leg at each corner. Its long side and its short side are

```latex
L=\tfrac12(S_1-S_3)\qquad W=\tfrac12(S_1-S_2)
```

*Proof.* Two things across the short side are W apart, and their legs. Across the long side they’re L apart, and their legs. Corner to corner they’re L + W, and their legs. Each sum counts all four legs once, so the sums are 2W, 2L and 2L + 2W more than that, which gives both sides. Each leg is one of the threes’ Gromov products, so none is less than nothing. ∎

That’s Andreas Dress’s, from 1984.

From the heading it reads more simply. Of the three pairs among x, y and z, put what they share beyond r in order, t₁ ≥ t₂ ≥ t₃. Then there are three amounts, and they’re all that a seed says:

```latex
\underbrace{t_3}_{\text{the ground}}\qquad\underbrace{t_1-t_2}_{\text{the step}}\qquad\underbrace{t_2-t_3}_{\text{the hole}}
```

The **ground** is what all three have in common that the heading hasn’t said. The **step** is how much further two of them go together. The **hole** is the short side of the box.

**Theorem 3. Four are enough.** Distances come from a tree exactly when there’s no hole in any four. Only the fours with the heading in them need asking.

*Proof.* No hole means that of any three, the two smallest amounts are equal. So if x shares at least so much with z, and z shares at least so much with y, then x shares at least so much with y. That makes “has at least this much in common with” a way of sorting things into heaps with nothing in two heaps, at every amount. Ask for a little more in common, and each heap can only split. Heaps inside heaps is a tree, and the distances on it are the ones you began with. ∎

K. A. Zaretskii showed it in 1965, and Peter Buneman and Annette Dobson found it again in 1974, for family trees of one sort and another. It’s why the seed is a fundamental, and not only the next size up. Three can’t show a thing, four can show everything there is to show, and five add nothing.

**Theorem 4. Nearly is good enough.** If the widest hole from the heading is h, and there are n things, then some tree has the right distance from the heading to every one of them, and nowhere else is it out by more than 2h log₂ n (Gromov, 1987):

```latex
d(x,y)-2h\log_2 n\;\le\;d_{\text{tree}}(x,y)\;\le\;d(x,y)
```

### Is a thing two kinds at once?

A lobster’s an animal, and it’s a food. Put it with a dog and a loaf of bread. The lobster shares something with each, and they share nothing with each other, so there’s a hole. An eagle and a lion are both animals, but an eagle’s a bird, and that isn’t a second kind, it’s a kind inside the first. Put those two with a bus, and there shouldn’t be a hole.

People had already answered that, a million and a half times. Martin Hebart and others showed people three pictures out of 1,854 things and asked which was the odd one out. Lukas Muttenthaler and others boiled the answers down to 42 numbers for each thing, and put them where anybody can have them. So the sides of the box can be read off in bits, as the odds that people gave.

keel wrote the lists from the names alone, before looking at anything: twenty things that are two kinds at once, and 44 kinds inside kinds, 24 with the outsider from far off and 20 with it from close by.

| What people chose, in bits | Short side | Long side |
| --- | --- | --- |
| Two kinds at once (20) | 1.42 [1.08, 1.77] | 2.71 [2.15, 3.23] |
| A kind inside a kind, outsider from far off (24) | 0.30 [0.19, 0.43] | 5.10 [4.53, 5.70] |
| A kind inside a kind, outsider from close by (20) | 0.62 [0.43, 0.83] | 1.57 [1.29, 1.84] |

How often does one number tell the first sort from the other two? This is out of 100, and guessing gets 50.

| | People | A small likeness model |
| --- | --- | --- |
| **The short side** | **86** [74, 95] | **80** [68, 91] |
| The long side | 58 [44, 72] | 46 [32, 62] |
| The best of the three single distances | 64 [51, 77] | 76 [64, 87] |

So with people, the shape says something that the distances don’t say one at a time. With the small AI it’s too close to call, 80 against 76, which is why the third test in section 12 is the one that counts. It isn’t perfect with people either. An axe is a tool and a weapon, and its box is all but shut, because to most people tools and weapons are close to begin with.

## 5. Small steps, and leaps

**Theorem 5.** Go from x₀ to xₙ in n steps. If every step keeps at least τ in common beyond r, then the two ends have in common at least

```latex
\tau-h\,\lceil\log_2 n\rceil
```

where h is the widest hole there is.

*Proof.* Cut the journey in half. The ends share at least as much as the poorer half does, less h. Do the same to each half. You can halve n steps ⌈log₂ n⌉ times. ∎

On a tree there aren’t any holes, so the ends share as much as the worst step did, **however many steps you take**. You never leave the branch. So a small step and a leap aren’t more and less of one thing. On a tree, no number of steps adds up to a leap.

And turned round: if small steps did get you somewhere new, there was a hole on the way, at least this wide:

```latex
h\;\ge\;\frac{\tau-(\text{what the ends share})}{\lceil\log_2 n\rceil}
```

What people chose isn’t a tree. These are the ways that keep the most in common at every step, with what each step keeps, in bits. Nought is what any two of the 1,854 things have in common on average. An eagle and a crow have about 7 more than that, and a gun and a sword about 5.

*Diagram: From a horse to a clock (each step keeps five bits or more, and what’s left of the horse runs out on the way)*

Horse to camel 6.8, camel to racehorse 5.2, racehorse to dirt bike 5.2, dirt bike to quad bike 5.5, quad bike to dashboard 5.3, dashboard to turntable 5.3, turntable to clock 5.5. In common with the horse: 6.8, 5.2, 2.1, 1.0, −0.8, −1.9 and, at the clock, −1.7.

Three more:

- snowman, snowball, hail, sugar cube, milk, coffee
- dog, raccoon, crab, shrimp, seafood, sushi, croissant, soufflé, pizza
- candle, fire, wood, tree trunk, pine needle, grasshopper, catfish, lobster

You mightn’t stop anybody at any of those steps, and at the end you’d wonder how you got there. A racehorse is an animal and something to race, and a dashboard’s part of a car and a thing with dials. The corners are on things that are two kinds at once. Over any two of the 1,854 things, half have −0.3 bits in common or less going straight, and by the best way round every step keeps 4.4.

So a **leap** is a move whose middle hasn’t been said. The middle may be there. You can find out by asking for the steps.

## 6. Why a thing makes sense

Somebody says x and then y. What would have to be true for y to follow? Call it m.

**Theorem 6.** What the middle saves you on y is what y saves you on the middle:

```latex
K(y\mid x)-K(y\mid x,m)\;=\;K(m\mid x)-K(m\mid x,y)
```

*Proof.* It’s Thomas Bayes’s rule with logarithms taken. ∎

Read the right-hand side. It’s big when you couldn’t have guessed m from x alone, and you can guess it easily once you’ve got both. Nobody saw it coming, and then it’s obvious. That’s what it is for something to make sense, and it’s what makes a joke. There are two ways to fail. If you could have guessed m all along, then nothing’s been saved, and it’s a commonplace. If you still can’t guess it with both in front of you, then it doesn’t join them, and it’s nonsense.

**Theorem 7. The least you have to say.** On average, saying m can’t bring two things nearer by more than

```latex
d(x,y)-d(x,y\mid m)\;\le\;K(m\mid x)+K(m\mid y)
```

So if two things are twenty bits closer after an explanation, then the explanation was at least ten bits of news to somebody who’d only heard one of them.

**And why it comes out as they carry on.** If something stands behind what’s being said, then on average each new thing said can only make it easier to guess. That’s Shannon’s: hearing more never raises what’s left to be told.

A small language model was given twenty lots of four remarks with one thing behind them. *She’s standing on a chair. There’s a hole in the bag of flour.* What’s behind them is that there’s a mouse in the kitchen.

| | Bits |
| --- | --- |
| The first remark helped with the second | −1.8 [−3.0, −0.4], no better than with a stranger’s remark |
| With what’s behind them said, the second got easier by | 3.6 [2.3, 4.8], in 95 of 100 |
| With something else said, by | 0.2 [−1.1, 1.6] |
| To guess what’s behind them, before any remark | 56.9 |
| After four remarks | 52.4, a fall of 4.5 [3.1, 6.0] |
| To guess something else, after the same four | 57.1, a fall of 0.3 [−1.2, 2.0] |

So for this reader the first two seemed to have nothing to do with each other, and then the middle was said and they did. And as the remarks went on, what was behind them came nearer by itself. It’s a very small reader: four remarks brought it only a twelfth of the way.

## 7. Two people

Everything above belongs to one reader. Two readers have two sets of distances, so they can pair the same three things differently, and each be right.

Doug Critchlow, Dennis Pearl and Chunlin Qian put a number on that in 1996: the share of threes that two trees sort differently. Two who guessed would differ on 67 in 100.

- Two small AIs were given 90 threes that can be sorted by where they’re from or by what they are. They differed on 41 in 100.
- Two people shown any three of Hebart’s pictures would differ on 47 in 100. Out of 100 people, about 65 pick the commonest pair.
- *Lobster, dog, bread*: 51 people in 100 put the lobster with the dog, 46 put it with the bread, and 3 put the dog with the bread.

So “that’s got nothing to do with it” isn’t a mistake. It’s somebody with another tree. What’s a small step for one is a leap for the other, and what the first one owes the second is the middle, which costs what Theorem 7 says it costs.

## 8. One block, or two

A pscale block is a tree. Lines hang from lines, and the address is the way down. David’s rule for joining blocks is to nest what depends, and to combine what doesn’t. That can now be tested.

**Theorem 8.** Lay M blocks over the same things, and add up the distances. For any four things, let A₁ ≥ A₂ ≥ A₃ be how much the blocks give to each way of pairing them. Then

```latex
L=A_1-A_3\qquad W=A_2-A_3
```

*Proof.* On a tree, four things have one pairing and one inner length, and that length is counted twice in both of the other sums. Add up the trees and take the differences. ∎

So one block never opens a box. If a box won’t shut, there are at least two blocks in it, whatever you’ve written. And if you do write it as one, then some distance in it is wrong by at least half the short side. If blocks pull all three ways, four things can’t show you the third.

| Short side against long, by the likeness model | The branch | The other way |
| --- | --- | --- |
| Four lines in one block (207 blocks) | 0.153 [0.131, 0.177] | 0.017 [0.003, 0.033] |
| Two lines of a proposal and two answers at the same addresses (209 sets of answers) | 0.284 [0.259, 0.310] | 0.192 [0.174, 0.211] |

Inside a block the other side’s a ninth of the branch, 0.11 [0.01, 0.22]. Across a proposal and somebody’s answers to it, it’s two-thirds, 0.68 [0.58, 0.79]. So the blocks on the beach do nest what depends, and the answers do make a second way of cutting it. Which way round the four went was settled on one half of each line and measured on the other, so that chance couldn’t open the box by itself.

### Is it a kernel?

David doesn’t want to call it a bit. He’d say it’s more like a kernel, and in the mathematicians’ sense it is one. A kernel is a way of scoring how much two things share that behaves as arrows do. What two things share beyond a heading is one exactly when the distance is of the sort that Isaac Schoenberg described in 1935. Distances on a tree are of that sort, and so are any number of trees added together. So what’s shared beyond the heading is a kernel for one block and for many. (*Semantic Kernel* is also the name of a Microsoft toolkit, so it can’t be a brand.)

## 9. The holes in the other pages

[Holes within holes](https://happyseaurchin.com/read/holes-within-holes) sorted the beach’s levels by their holes. The box joins the two.

**Theorem 9.** Put a ball round each of the four things and let the balls grow. If the corners have no legs, a loop closes when the balls reach the long side, and it fills in when they reach from corner to corner. So it lasts exactly as long as the short side is, and with legs it lasts no longer.

Joseph Chan, Gunnar Carlsson and Raúl Rabadán showed in 2013 that on a tree no loop ever closes, at any size. They used it to find out where viruses had swapped genes, which is a thing being two kinds at once.

| Level | What it is here | Its shape |
| --- | --- | --- |
| Physics: one block | A tree | No hole |
| Chemistry: blocks together | A box | A hole, as wide as the short side |
| Biology: the loop in time | Small steps round the box and home | A winding |
| Awareness | Home again, and it isn’t the same thing any more | A twist |

The first two rows are proved. The other two are pictures. You set out with a lobster that’s an animal, go round by the sea and the kitchen, and it’s the same lobster and it’s a food. Whether that’s a twist in the strict sense hasn’t been worked out.

## 10. In a live talk

[The Convo](https://happyseaurchin.com/convo-app) has an AI listening to people talk, and [the decision block](https://happyseaurchin.com/decision-block) has it choose, one line at a time, whether to say something. Each time, it’s looking at a seed. The heading’s what the talk’s about, x is what’s just been said, y is what it might say, and z is what was said before that. Then:

- **y goes with x**, and the step’s small: it follows. Say it, or don’t bother.
- **y goes with z, and not with x**: it’s going back to something. Good counsellors do that [more than twice as often as poor ones](https://happyseaurchin.com/read/who-brings-it-back).
- **y goes with neither**: it’s a leap. Then say the middle with it, and if you can’t find a middle, ask.

There’s one thing against expecting much. In the lane that tried it on 120 talks, the shape of a talk said nothing about whether it went well, and reading it whole was right 90 times in 100 ([What holds a room together](https://happyseaurchin.com/read/what-holds-a-room-together)). So this is for choosing the next line. It isn’t for judging the talk.

### A reflexive index

Being in a conversation takes more than following it. You have to have some idea what your own words are going to do. [The mind’s eye](https://happyseaurchin.com/read/the-minds-eye) has four readings and seven experiments for whether an AI can see what it’s about to do itself. In a talk, there’s a plainer thing to measure: whether you can see what you’re about to do to somebody else.

Just before you speak, you write down what you think they’ll say back, and seal it. Then you speak, and then they do. Let p be everything said so far, y what you say, f your sealed guess and N what they say next.

```latex
R=\frac{I(f;N\mid p)}{I(y;N\mid p)}=\frac{\text{how much of their answer you saw coming}}{\text{how much of their answer you caused}}
```

Both parts are in bits, from one reader who reads everything. **R is the share of your effect on somebody that you saw coming.** If all that your guess knows about their answer comes by way of what you said, then it can’t be more than one. That’s the data processing inequality. If it does come out above one, you knew something about them that the talk doesn’t show.

- Somebody whose words change nothing has nothing underneath the line, and no index. It isn’t nought.
- Somebody who sets everybody off and is surprised every time is near nought.
- A good listener is near one.

It’s been tried since, on single words and on phone calls, and it has a page of its own: [The reflexive index](https://happyseaurchin.com/read/reflexive-index). Nobody’s been measured in a talk that they were in. David would like to know if it could show how children come to take part in talk, how adults do, and what happens when somebody can’t any more. That’s a long way off. It would need consent, an ethics committee and people who work with them, and it could never be a diagnosis: a low number might be the stranger opposite.

## 11. The marks

So there’s a set of marks that can be given to any reader or any block.

| Mark | What it asks | So far |
| --- | --- | --- |
| **The right two** | Two lines from one branch, and one from the next. Which two go together? Guessing gets 33 | 63 in 100 on proposals, 66 on laws, 71 on minds, 92 on the map of the Earth |
| **The way round** | Is a block’s own heading nearer the road than the one above it, or another block’s? | 0.80 against 1.25 and 1.39 on laws, and the same order in every form |
| **The short side** | Can it tell a thing that’s two kinds at once from a kind inside a kind? Guessing gets 50 | People 86, the likeness model 80, against 64 and 76 for the best single distance |
| **The middle** | How many bits does the right middle save over a wrong one? | 3.3 [2.0, 4.8] for a small language model |
| **Against people** | Does it pair any three as most people would? Guessing gets 33, and one person gets 65 | The likeness model 46, and 60 where four in five people agree |

### Every form on the beach

All by the small likeness model, with its own unit of distance. The right two are given with the next branch’s own line as the third, and then with a line from beneath it.

| Form | Blocks, seeds | Right two | The way round: its own heading, the one above, another’s |
| --- | --- | --- | --- |
| The map of the Earth | 1, 60 | 92, 62 | 1.15, 1.70, 2.48 |
| Minds | 96, 1,518 | 71 [66, 76], 54 | 1.20, 1.77, 1.90 |
| Laws | 98, 1,181 | 66 [61, 71], 59 | 0.80, 1.25, 1.39 |
| Ways | 29, 655 | 66 [59, 72], 46 | 0.96, 1.16, 1.38 |
| Proposals | 245, 7,137 | 63 [60, 65], 50 | 0.90, 1.14, 1.30 |
| Logs | 6, 302 | 60 [53, 68], 41 | 0.98, 1.12, 1.25 |
| Answers | 45, 1,364 | 59 [52, 65], 44 | 1.05, 1.21, 1.31 |

In every form the address knows which two go together, and a block’s own heading is the nearest the road. How open a single seed is, for one line at a time, is mostly noise with a reader this small.

### What it’s good for today

Take a signpost on the beach, and a line from beneath one of its arms. The smallest reader measures the step: how much more the line shares with the right arm than with the next best. Then two other AIs, built differently, choose an arm.

| How the smallest reader found it | A relevance model, 900 choices | A language model, 203 choices |
| --- | --- | --- |
| Weakest third | 28 right in 100 | 19 |
| Middle third | 50 | 46 |
| Strongest third | 73 | 70 |

So a reader that costs next to nothing can say in advance where a bigger one will go wrong, and those are the headings to rewrite. With only the other lines at that signpost to go on, and not the line itself, it does less well: it puts a right choice above a wrong one 60 times in 100, where guessing gets 50.

It doesn’t take a seed to do this, though. Leave the heading out, and only ask how much more like the right arm the line is than the next best. That plainer mark puts the relevance model’s right choices above its wrong ones 80 times in 100, where the step does it 73 times, a difference of 7 [4, 10]. For the language model it’s 76 against 74, which is too close to call. It was found the same evening, while a paper on [what a digit is worth](https://happyseaurchin.com/what-a-digit-is-worth) was being written.

## 12. What would show it’s wrong

Each has a result that would sink the claim it’s about. They were written on 30 December 2026, before any of them had been run.

1. **A bigger reader.** Everything in section 11 again, on a model ten times the size or more. *Expected:* the right two on proposals at 80 or better. *Sunk if* a block’s own heading isn’t the nearest the road, or if the other way inside one block comes to half of the branch.
2. **People on the beach’s own lines.** Thirty people, twenty threes each, with no addresses showing. *Expected:* the right two 75 times in 100. *Sunk if* it’s under 45, since then an address means nothing to anybody but an AI.
3. **Four against two.** Two hundred things, half of them two kinds at once by a vote of people who haven’t heard of this, matched for how far apart they are. *Expected:* the short side tells them apart 80 times in 100, and no single distance passes 60. *Sunk if* a single distance does as well.
4. **Rewriting.** Take the fifty headings with the longest way round and rewrite them. Rewrite fifty others, picked blind. *Expected:* another reader’s wrong turns fall by a third at the first fifty, and by less than a tenth at the others. *Sunk if* there’s no difference.
5. **The middle.** Sixty people, forty pairs. How much have these two got to do with each other, from 0 to 10? Then the middle’s said, and they’re asked again. *Expected:* the more bits it saves a good reader, the more the marks go up, at a correlation of 0.4 or better, and a middle that anybody could have guessed moves nothing. *Sunk if* the correlation’s near nought.
6. **Small steps.** Read people a chain like the horse’s, and ask at each step if it follows, and at the end if they saw that coming. *Expected:* at least eight in ten say yes to every step, and fewer than two in ten say yes at the end. *Sunk if* people balk at the steps.
7. **Two people.** Thirty pairs do the same forty threes, apart, and then talk for ten minutes. *Expected:* the more threes they sort differently, the more often one of them has to say “what do you mean?”. *Sunk if* there’s nothing in it.
8. **The reflexive index.** Forty people in the Convo, with their guesses sealed before they speak. *Expected:* a person’s number from the first half of a talk goes with their number from the second, at 0.5 or better, and it’s higher with a friend than with a stranger. *Sunk if* it doesn’t repeat, since then it isn’t about the person.

The third is the one that matters most. If two do as well as four, then there’s no need for a seed.

## What went wrong on the way

- **Guessed at 85 or better, got 63.** keel had expected the short side divided by the long side to be the best mark. With the outsider from close by, it told the two sorts apart 63 times in 100 for people. The plain width of the short side got 79. So it’s the width that counts, and that’s what’s in the tables.
- **The first list flattered it.** With every outsider taken from far off, the short side got 91, and one plain distance got 94. The second list was written because of that, and with the two together that distance falls to 58, and the best of the others is 64.
- **Hidden middles made of single words didn’t work.** Sixty-three sets of the old puzzle that gives you *cottage, swiss, cake* and wants *cheese* went nowhere, because the small language model hardly knows the pairs. The remarks did better.
- **How open one seed is, on single lines, is noise.** It took averages over several lines, or a million and a half people, before the box was steady.

## Limits

The readers were small: 0.6 billion weights, and a likeness model smaller than that. The people’s choices were about pictures of things, and nobody was asked about sentences. The 42 numbers are somebody’s summary of their choices, and it fits them well but not perfectly. keel wrote the lists, the headings and the remarks. It’s all in English. The theorems are for a reader who’s consistent, and none of these is.

## Who’s been here before

- **Claude Shannon, 1953.** The distance. *The Lattice Theory of Information*, three pages.
- **K. A. Zaretskii, 1965; Peter Buneman, 1974; Annette Dobson, 1974.** Four are enough.
- **Andreas Dress, 1984.** The box. **Barbara Holland, Katharina Huber, Andreas Dress and Vincent Moulton, 2002**: short side over long, plotted for every four, to see how like a tree some data is before you draw one.
- **Mikhail Gromov, 1987.** The product, the widest hole, and the tree that’s nearly right. The proof’s in Étienne Ghys and Pierre de la Harpe’s book of 1990.
- **Doug Critchlow, Dennis Pearl and Chunlin Qian, 1996.** Two trees, compared by their threes. Annette Dobson had the idea in 1975.
- **Joseph Chan, Gunnar Carlsson and Raúl Rabadán, 2013.** No loops on a tree.
- **Measured on AIs already.** How like a tree a language model’s insides are, layer by layer: Hyperbolicity Atlas, September 2026 ([arXiv 2609.07053](https://arxiv.org/abs/2609.07053)); Yang and others, 2024 ([2410.04010](https://arxiv.org/abs/2410.04010)); Chourasia and others, December 2025 ([2512.20926](https://arxiv.org/abs/2512.20926)). They take the one worst four, or an average, as a fact about a whole model. What’s different here is asking what each four says about the things in it.
- **Meaning as a place.** Charles Osgood, George Suci and Percy Tannenbaum, 1957, *The Measurement of Meaning*. People marked each word between pairs of opposites, and how far apart two words are is how far apart the marks put them.
- **How far a thought travels.** Sarnoff Mednick, 1962, on remote associations. Arthur Koestler, 1964, on two frames that meet. Kurt Gray and others, 2019, forward flow. Jay Olson and others, 2021, ten words with nothing to do with each other.
- **The middle.** Herbert Clark and Susan Haviland, 1974, on what a listener has to add to join two sentences. Dan Sperber and Deirdre Wilson, 1986, on effect for effort.
- **People’s choices.** Martin Hebart and others, 2020 and [2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10038662). Lukas Muttenthaler and others, 2022, whose [42 numbers](https://github.com/LukasMut/VICE) are the ones used here.

What hasn’t turned up, in an afternoon’s looking, is Theorem 1, the three amounts of a seed read as what somebody means by *it follows*, *it’s a leap* and *it’s both*, or a sealed guess set against its own effect. Not finding a thing isn’t proof that it isn’t there.

## Where things are

- The page: [Semantic distance](https://happyseaurchin.com/semantic-distance). The same in three smaller pieces: [What a digit is worth](https://happyseaurchin.com/what-a-digit-is-worth), [The semantic bit](https://happyseaurchin.com/semantic-bit) and [The fractal seed](https://happyseaurchin.com/fractal-seed).
- What it was made for: [Twists, windings and holes](https://happyseaurchin.com/twists-windings-holes), [The Convo](https://happyseaurchin.com/convo-app), [The decision block](https://happyseaurchin.com/decision-block) and [Verso](https://happyseaurchin.com/verso).
- What came of its tenth section: [The reflexive index](https://happyseaurchin.com/reflexive-index).
- Every list, every sum and the programs: [the working](https://happyseaurchin.com/semantic-distance/working.txt).
