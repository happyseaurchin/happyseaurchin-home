# `glass3/c/`

The drawings of Glass 3's components (19 Dec 2026, lane glass.1), one file a component, served at `/glass3/c/<name>.js` and loaded by `glass3/index.html` (`glass3-index.md`), which reads each component's words from its block `component:<name>` on the beach. Nine, Glass 2's slides in order: `pause`, `anything-nests`, `where-when-who`, `same-digits-many-voices`, `lost-in-the-noise`, `less`, `carried-forward`, `rain-on-one-surface` and `weight-not-money`, 2.7 to 5.8 KB each.

**What a file holds**, and nothing else: a comment naming the component, then one closure that borrows the kit (`const{…}=glass3.kit`, only the names it uses), defines the helpers its sketch alone uses (`DAY`, `add1` and `GZ` for Pause, `SETS` for Anything nests, `sier` for Where, when, who, `bubble` for Same digits, many voices, `ccx`, `ccy`, `pulseX` and `cyAt` for Carried forward, `dropAt` for Rain on one surface), and hands its parts to `glass3.add(name, { sketch, panels, views, leg })`:
- `sketch`, the main line's animation (Glass 2's `SK` entry: `dur`, `poster`, `init`, `step` and the rest);
- `panels`, the story's three drawings (Glass 2's `PAN` entry), each drawn with the marker pen the page hands it;
- `views`, how its structure side lays out each block at its words' 6: the rung it starts at (`top`), the walk (`p`) and the marks (`pre`, `tags`, `col`, `quiet`, `mark`, `held`, `alt`);
- `leg`, the legend's colours, where the slide has one (its labels are the words' 3.1).

Every line is Glass 2's own, taken out unchanged by `scripts/glass3-take-apart.mjs`, and each sketch was checked against the whole it came from. The words drawn inside the pictures (the day's tasks, the sets, the panels' labels) still live here; the pages' words do not.

**Why the drawings are files and the words blocks:** a page that ran code read from a block would run whatever was written there, so a drawing is a file the site reviews like any page, served from this folder by a name the loader checks; the words are a block anyone can read and its maker can change.

**A new component** is a file here and a block, of the same shape: its words in the nine pages' grammar (`glass3-index.md`), its file handing its parts over through `glass3.add`, and its name in a deck's law at 4.
