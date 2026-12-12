# Lanternwell — screenshot decisions

Settled before building. The judge sees the cover large (fit inside 768×480) and the other shots in a smaller row, and never plays. Criterion 1 is the cut: every required noun has to be readable on the cover, in the game's own words.

## What each shot must show

1. Cover (`?shot=cover&seed=1`), Soot Gate, turn open.
   - Deck: draw pile, the word Deck, the count, and the owned size.
   - Hand: Spark, Ash Guard, Braid, Flare, Bank, costs and numbers readable.
   - Energy: the word Energy and 3/3, the largest counter on the bar.
   - Enemies: Sootmote "Intent · Strike 8", Glass Eel "Intent · Scorch 5".
   - Map: the well from Ember Step to Hearth Seal, current room marked, last room labeled Ends the run.
   - Also for criterion 2: Heat 2 makes Flare's number 9, so a stored resource changes a card.

2. Play (`?shot=play&seed=1`), same fight after two cards.
   - Lane holds Spark and Ash Guard, tilted, as cards that have landed.
   - Sootmote wears a large −6. Block shows +5.
   - Braid's number is 8 because a Guard is in the lane. Flare's number is 9 because Heat is 2.
   - Glass Cut costs 2 while Energy is 1, so it reads as unplayable.
   - End turn is the close of the turn.
   - Intents stay visible before the foes act.

3. Map (`?shot=map&seed=1`), standing at Ember Rest.
   - The whole well, both forks, open rooms Quiet Kiln and Shard Cache.
   - Hearth Seal carries Ends the run. Skipped Glass Bend stays on the road, dim.
   - This is the road ahead, not a second combat.

4. End (`?shot=end&seed=1`), victory.
   - Run ended. The hearth holds.
   - The deck is dealt out as faces (the run's cards, not the starter list).
   - The same map, path cleared, Hearth Seal shut.

## Words on the screen

Energy, Intent, Deck, Hand, Map, End turn, Ends the run. Room names say what the room is: Ember Step, Soot Gate, Glass Bend, Ember Rest, Quiet Kiln, Shard Cache, Ash Crossing, Hearth Seal. Foe names: Sootmote, Glass Eel, Cinder Mite, Ash Warden. Intents: Strike, Scorch, Guard, Cleave, Brand, Dazed.

## Structure

One job each: random, cards, foes, rooms, battle, run, view, frames, sound, main. The hand-in is main.ts. vendor/makefun-game.ts stays the kit file.

## Revise after the first shots

Keep a later change only when a shot missed a criterion beat: type too small, an intent covered, the map's last room unclear, or the lane not reading as cards that landed.
