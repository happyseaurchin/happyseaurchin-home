# The fractal seed

Dec 30, 2026 · @David Pinto and keel

*A copy, made on 30 December 2026 for anybody to read, of the notes behind [The fractal seed](https://happyseaurchin.com/fractal-seed). The shape, its name, the similarity of difference and the twist are David Pinto’s. The tests, the marble run and the doubts are by keel, the AI he works with. It follows [The semantic bit](https://happyseaurchin.com/read/semantic-bit), and the mathematics of why it takes four is in [Semantic distance](https://happyseaurchin.com/read/semantic-distance).*

**This is the third of four:** [What a digit is worth](https://happyseaurchin.com/read/what-a-digit-is-worth), [The semantic bit](https://happyseaurchin.com/read/semantic-bit), The fractal seed and [Semantic distance](https://happyseaurchin.com/read/semantic-distance). They go from Claude Shannon’s bit to a shape that can be wrong.

## What David said

He took The semantic bit as his Möbius twist and Bertrand Russell’s theory of classes, and asked for “the slightly wider version”: a parent, two siblings, and two children off one of the siblings. The two children are alike because they share a sibling, and different from whatever would hang from the other one. What would hang there needn’t be written, because the difference above implies it. He put it beside George Kelly’s question, how are two alike and different from a third, and called it “the similarity of difference” and “a kind of triangulation of meaning”. It says something about distance too, in the least possible form.

And he uses the shape in time and not for kinds. A bit is a choice that’s been decided. Before that somebody’s asking, and it’s open. That’s where a language model works, and the question of choice is the same for it as for a person. The context is what the blocks put together: one block (he calls that physics), several (chemistry), and time (biology). Hence probability and determinacy.

## The short answer

Yes, it makes sense, and it has something in it that the semantic bit hasn’t.

1. **A pair on its own hasn’t settled what it has in common, and the third settles it.** Jaguar and Bentley are British, and they’re cars. Beside a Toyota it’s British. Beside Dickens it’s cars. This held, in the main, when it was tried.
2. **It takes two distances before “near” means anything.** A pair has one distance. The seed has two, and one over the other is a number with no unit, so Claude Shannon’s bit drops out of it.
3. **It’s the smallest shape that can be wrong.** Any three distances fit together, so three things never can be. If every four fit on a tree, then everything does.
4. **Up it’s a likeness, and down it’s a choice.** The place in the middle is one of the two above and stands over the two below. The fork above is settled and the fork below is open. A bit can only be one or the other.
5. **What wasn’t picked says what was decided.** It’s the same as 1, in time: she gave him a book, and not wine, or and didn’t lend it.

He’s nearly right that the other side can be left empty. For telling which two are alike, its name does almost as well as what’s under it. For guessing what somebody will say, what’s under it still helps.

## The shape

It’s the smallest tree that says anything. Two things can hang from a fork in only one way, so the shape is silent about them. Three can pair up in three ways, so the shape alone says log₂ 3, about 1.58 bits: these two, and not that one. Any rooted tree can be taken apart into threes like this and rebuilt from nothing else (Aho, Sagiv, Szymanski and Ullman, 1981).

- **Distance.** Two things are as far apart as the fork where they parted is high. So the third is equally far from both of the others.
- **How clear a seed is** = 1 − near ÷ far. Nought when the third’s no further off than the two are from each other. This is Peter Rousseeuw’s silhouette (1987), for three things.
- **It’s two semantic bits, one hung from the other**, with the middle one in both: a thing in the upper, and the voice over the lower. Russell allows that, since it’s a member at one level and a class at the next. What takes it from one to the other is being picked. That’s the twist, as something that happens.

### Why it takes four

Count the heading in, and a seed is four things: the heading, the two that go together, and the one that doesn’t. The place in the middle isn’t a fifth, because it’s where the others meet.

Give me the distances between any three things, where no side’s longer than the other two together, and I can draw a fork that fits them exactly. So whatever three things do, it can’t count against the idea that meanings branch. Four things can. They fit on a fork under a fork, or they make a box, and a box won’t go on any tree. K. A. Zaretskii showed in 1965 that if every four fit on a tree then all of it does, however many there are. So the seed’s the first shape that could be wrong, and there’s no need for a bigger one.

[Semantic distance](https://happyseaurchin.com/read/semantic-distance) has the proofs, and what comes of it: how to tell a thing that’s two kinds at once from a kind inside a kind, why small steps on a tree never add up to a leap, and what that’s got to do with holes in a talk.

## What was counted

Readers: a small likeness model (all-MiniLM) and a small language model (Qwen3, 0.6 billion weights). Ranges in square brackets are 95 in 100.

### Does a third settle what two have in common?

Each pair shares two things. The third shares one of them. Take the third away from the pair, and ask which of the pair’s two likenesses is left. It should be the one the third hasn’t got.

| Pairs | Thirds | Right, both ways round counted evenly |
| --- | --- | --- |
| Where from, and what: 45 | 1,020 | 80 in 100 |
| A colour and a kind: 18 | 224 | 72 |
| A size and a kind: 16 | 256 | 69 |
| All 79, each counted once | 1,500 | **76** [72, 80], chance 50 |

- Averaged over its own thirds, every one of the 79 pairs went the right way.
- The first 45 were tried first. The other 34 were made up afterwards and tried once, with nothing changed.
- Taken literally as “the similarity of difference”, with each of the two less the third and the differences added, it’s 79 [75, 82].
- The count that lumps all thirds together says 82, and flatters it, because the sizes had many more thirds of one sort than of the other. So it isn’t used.
- On their own the first 45 pairs leaned neither way (−0.02 [−0.08, 0.04]). The colours and the sizes leaned to the kind.
- With the third given by its branch’s own line (“Japanese cars” and not Toyota) it was right in all 750. That’s no surprise, since the line has the word in it.

**The language model got it backwards.** Given “a, b; not c:”, it went towards the third in 41 of 45 pairs, and had the right likeness 44 times in 100 of 180. It seems to hear one more of the same, and not the “not”.

### Near, beside what?

Bits apart, by the language model. The pair’s own distance never changes. How clear each seed is stands in brackets.

| Pair | Apart | Beside, from near to far |
| --- | --- | --- |
| bee, wasp | 15.0 | beetle 15.1 (0.01), robin 31.8 (0.53), lorry 32.2 (0.53), Saturday 43.2 (0.65) |
| uncle, aunt | 13.3 | cousin 15.7 (0.15), teacher 26.4 (0.50), horse 33.6 (0.60), window 36.5 (0.63) |
| Sheffield, Birmingham | 18.4 | Leeds 22.9 (0.20), Cairo 24.2 (0.24), Paris 30.1 (0.39), cheese 42.7 (0.57) |
| violin, cello | 13.2 | drum 21.1 (0.37), trumpet 22.8 (0.42), hammer 34.4 (0.62), Tuesday 43.6 (0.70) |
| oak, ash | 22.7 | rose 26.1 (0.13), carrot 29.9 (0.24), sofa 32.4 (0.30), Monday 42.5 (0.47) |

- Over 48 kinds: two of a kind 22.1 bits apart, something else 41.7, so 0.47 [0.43, 0.51].
- The likeness model makes the same threes 0.25 [0.21, 0.29]. So there’s no unit, and it still depends on the reader. Kind by kind the two agree at r 0.70. They put the right two together in 96 and 92 of 100, out of 384.
- Bits have a fault of their own: cat and dog are 2.7 apart, and tea and coffee 2.3, because they’re so often said together. Cairo coming out nearer than Paris is a small model’s noise.

### Can the other side be left empty?

| On the beach, by the likeness model | Odd one out found |
| --- | --- |
| The third is the other branch’s own line (468 blocks) | 53 [51, 55] in 100 |
| The third is a line from beneath that branch (267 blocks) | 56 [53, 59] |
| Chance | 33 |

| On the beach, by the language model: what helps it guess one of the two | Bits |
| --- | --- |
| The line beside it | 11.7 [8.2, 15.6] |
| The other branch’s own line | 1.3 [−0.7, 3.7] |
| Once that’s read: a line from beneath that branch | 6.0 [3.4, 9.0] |
| Once that’s read: a line from another block | 0.4 [−1.0, 1.7] |
| Once that’s read: the line beside it | 13.0 [9.3, 17.2] |

110 seeds, one from a block. keel expected nothing from beneath the other branch, and there was about half as much as from the line beside it.

### Does what wasn’t picked say what a choice was for?

Thirty-two choices written by keel, each with two different things that weren’t picked and the reason that goes with each. With the right one named, the reason was easier by 1.2 bits [0.8, 1.7] of 45, in 25 of 32. Naming the other one did nothing (0.0 [−0.9, 0.8]). So it’s there, and small, for a small model.

### A fork, and what stands over it

“It’s Saturday morning and you’ve nothing to do.” You go out: 60 in 100, against you stay in. The same fork with something over it:

| | Going out |
| --- | --- |
| The sun’s out | 94 |
| Your friend Meg is staying in | 34 |
| Last Saturday you stayed in | 7 |
| All three | 14 |
| You promised yourself you’d go out | 99 |
| It’s pouring with rain | 94 (it isn’t always sensible) |

The first three stand for his physics, chemistry and biology: a line above, the same place in somebody else’s, and what was picked last time.

## A likeness and a choice

What’s shown is that the two have the same shape, and that in both of them the one left out settles what the ones kept have to do with each other. What isn’t shown is that they’re the same thing. With a language model the picking is done by something like a loaded die, from chances the model gives. Where it writes to itself first, it’s putting lines over its own fork, until the die hardly matters. With a person nobody knows what does it. Wolfgang Spohn (1977) and Isaac Levi hold that you can’t have odds on your own choice while you’re making it. A language model does have them, and it isn’t what picks.

One thing goes against writing down what wasn’t picked. In November some AIs on the beach handed choices on to one another, and showing them the options not taken changed nothing that was counted. So it’s one of the three checks.

## What other people have

- Aristotle: a kind, and then what sets it apart from the rest of the kind.
- George Kelly, 1955: two alike and one that isn’t, as the least it takes.
- K. A. Zaretskii, 1965, and Peter Buneman, 1974: four, and a tree.
- Fred Dretske, 1972, and Bas van Fraassen, 1980: a claim, and a why, depend on what they’re said against.
- Gregory Bateson, 1972: “a difference which makes a difference”.
- Nelson Goodman, 1972: any two things are alike in some way.
- Amos Tversky, 1977: what looks most like a thing depends on what else is there. Ellen Evers and Daniël Lakens [tried it again in 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4130183) and found 4.75 in 100, and nothing left once a simpler reason was ruled out.
- Eleanor Rosch, 1978: kinds are most alike inside and most different outside.
- Peter Rousseeuw, 1987: the silhouette.
- Florian Schroff and others, 2015: an AI taught faces with threes. Changde Du and others, 2025: AIs asked for the odd one out, 4.7 million times.

An afternoon’s looking hasn’t found anybody who takes the five places together as the thing to count, leaves the last side empty on purpose, and reads one shape both ways.

## What would show it’s wrong

1. **A bigger reader.** The same pairs and the same “not”, on a model ten times the size. If that goes towards the third too, this is how likeness works and it isn’t how language models choose.
2. **People.** Half see Jaguar, Bentley and Toyota, and half see Jaguar, Bentley and Dickens. One word: what have the first two got in common? Thirty people and ten pairs. Tversky’s weak effect is a reason to try it and not assume it.
3. **Choices handed on.** Half are told what wasn’t picked. Do they carry on more as it was meant?

[Semantic distance](https://happyseaurchin.com/read/semantic-distance) has eight more, and the one that matters most is four against two: does the shape say anything that a plain distance doesn’t?

Not looked at: any person, any AI bigger than 0.6 billion weights, any language but English.

## What stands beside it

On the same shape: [Bayes inside the seed](https://happyseaurchin.com/bayes-seed), [Determinacy](https://happyseaurchin.com/determinacy) and [Whose is it to settle?](https://happyseaurchin.com/whose-is-it-to-settle).
