# Guesses, written before any of these was run. 30 December 2026, keel, for the paper on the bit
E1, the beach (Qwen3 0.6B; bits saved on the 48 tokens after a line's first eight words, over having the eight words alone; every arm the same number of tokens as the walk)
  another block's walk 10; random lines from the same block 35; BM25 by title, same block 48, whole store 50; likeness by title, same block 50, whole store 48; the walk 60; likeness by the whole line (it's seen the answer), same block 68.
  So: the walk beats each of the four searches by title, by 5 bits or more.
E1, WordNet's nouns (the definition, up to 48 tokens, given the words)
  another walk 3; random from the same file 5; BM25 whole store 9; likeness whole store 11; the walk 10; likeness having seen the answer 14.
  So: search by title is about level with the walk here, within 3 bits either way.
E2, one look on WordNet (a line's parent among others from anywhere, likeness model): 2 arms 0.8 bits, 9 arms 2.2, 35 arms 3.3, 256 arms 4.3, 1,024 arms 4.7.
E3, WordNet's own forks of 2 to 9 arms: the likeness model gets about half of what's to be had, 70 right in 100. The relevance model right at the weakest, middle and strongest third of the likeness model's step: 45, 70, 90.
Added at about 18:06, after 32 of the beach's lines had come in, and before anything had been run on WordNet:
  On those 32 the walk isn't beating the search by title inside the block (49 against 58 and 55), so the first guess looks wrong already.
E1, WordNet, the words not known either (the line's first tokens, words and all, up to 48; no title in any arm)
  another walk 4; random from the same file 7; the parent alone 12; the walk 17; likeness having seen the answer 25.
Added at about 18:06: the beach once more with the title not known, on this sampling, where the random lines from the block may be the line's own neighbours (on the 29th they couldn't be, and got 59 against the walk's 91).
  another walk 20; random from the same block 65; the parent 66; the walk 88; likeness over the whole store having seen the answer 110.
Added at about 18:17: half the length on the walk's nearest rungs and half on a search by title (BM25 in the same block on the beach; likeness over the whole store on WordNet), on the lines already tested.
  the beach: 60, against about 51 for the walk and 55 for the search. WordNet: 2 bits better than the better of the two.
