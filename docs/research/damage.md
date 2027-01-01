# How real boats were damaged and saved

**Status:** research and proposals, 1 Jan 2027. Decided by Harry the same day: he likes the heavy-boat decision and its options, the player must know the tradeoffs, and the diving officer gives a recommendation and the options. The rest is proposal. No game code. It feeds the damage decision in milestone 2 ([evasion.md](evasion.md)).

Almost everything comes from one source: the US Navy's War Damage Report 58, which studied 110 cases of damage to boats that survived.

## The short version

**The usual danger was getting heavy.** Water came in, the boat sank lower, and holding her up made noise. More than 25 wartime cases involved a marked loss of depth control [1]. That gives milestone 2 one strong damage decision: **how do you hold up a heavy boat without being heard?**

## The decision

| How to hold her up | What it costs | Who it happened to |
| --- | --- | --- |
| **Pump the water out** | Noise | Puffer's trim pump was too loud to use, so the crew held her other ways [2] |
| **Speed with the bow up** | Noise and battery | Sculpin took on about 20,000 lb near 250 ft in September 1942. She held depth at two-thirds speed with a 10 to 12 degree up angle, and stayed on patrol [2] |
| **Blow a tank with air** | High-pressure air, and maybe a bubble on the surface | Silversides put air in her safety tank in January 1943. It leaked out and gave away her position [2] |
| **Send men forward or aft** | Quiet, but easy to overdo | Whale sent 50 men forward and cut a 15 degree angle to 5 [2]. Tunny did it too, and it backfired when she tipped the other way [3] |
| **Let her sink** | Depth you may not get back | Haddock's conning tower began to bulge at 415 ft [2] |

The Navy's report names the problem directly: pumps, air and high speed all make noise, and raise the risk of being found [1]. So this damage pulls against the rule in evasion.md, "creep when he's quiet".

**Why it suits the game:** every option spends something the player already cares about (silence, battery, depth, position). None is always right. It depends on what the escort is doing now.

## Five cases worth learning from

**Sculpin, 28 September 1942.** Attacked by two escorts. The stern planes lost power and stuck in a dive, so the crew moved them by hand. She stayed on patrol [2]. *The model for a good result: hurt, but still in the fight.*

**Whale, 30 October 1942, southern Honshu.** Flooded piping made her heavy and she began to sink. She got control back at 360 ft and held it through about three hours of attacks. The patrol ended [2]. *Only weeks after the period of patrol 1, and off the same island.*

**Kingfish, 23 March 1943, north of Formosa.** Took 41 charges in eight patterns over about 7.5 hours. The last two drove her to the bottom at 350 ft. She lay silent, made quiet repairs, prepared to scuttle, and surfaced after dark [4]. *Sometimes the bottom saved you. The report says deep water would probably have cost her depth control.*

**Salmon, 30 October 1944, off Kyushu.** About 30 charges. She sank past her gauge to about 578 ft, with planes jammed and battery badly drained. After 17 minutes the captain surfaced to fight, with little air left. She escaped in a rain squall [5]. *The last resort, when nothing else holds her.*

**Perch, 1 to 3 March 1942, Java Sea.** Damaged in shallow water, she freed herself from the mud after about 16 hours down. But a hatch wouldn't seal, so she couldn't dive when the destroyers came back. Her captain scuttled her. About 53 men are known to have survived the war as prisoners [6]. *One broken part can lose the boat hours later.*

## What broke most often

Rough counts from the first 74 of the 110 cases, so treat them as an order, not as figures [2]:

1. Leaks and flooding (about 55)
2. Electrical faults (about 35)
3. Periscopes (about 25)
4. Vent leaks, which let out bubbles (about 20)
5. Flooded air piping outside the hull (about 20)
6. Jammed planes or rudder (about 17)

**Training and quick hands mattered.** The report says many damaged boats survived "due in very large part to the damage control efforts of their personnel" [7]. That backs the core rule that the crew should decide how attacks turn out.

**How boats were lost.** The report concludes that most losses came from the pressure hull rupturing [7]. So death was usually sudden, and serious damage was usually survivable.

## Proposal for milestone 2

Keep it to **one problem with five answers**, not five kinds of damage.

1. A close charge starts a leak aft. The diving officer reports: "Heavy aft, Captain. I can't hold her at this speed."
2. The player picks how to hold her: pump, speed, air, men or depth.
3. The escort reacts to the noise or the bubble.
4. Damage control works on the leak. It slows with time, faster if the crew is good (from milestone 3).
5. If she passes a depth she can't recover from, blowing everything and surfacing is the last choice.

**Size: medium.** The hard part is balance: if one answer wins every time, it stops being a decision. **Test:** in simulated escapes, no answer should be best in more than about half of situations.

**The strongest case against:** holding depth could turn into fiddling, with the player nursing a gauge while the escort hunts. It should be one order at a time with the diving officer carrying it out, which fits Harry's "overall control".

**What lasts after the escape (small):** one broken thing that changes the next attack.

| Broken | Effect on the next attack | Real case |
| --- | --- | --- |
| One periscope | The other scope only | Stingray's patrol ended over a flooded scope [2] |
| Oil leak | A trail he can follow | Silversides was followed for 45 minutes [2] |
| Noisy gears | Heard from farther off | About 18 cases in the war [8] |

**Later list, not milestone 2:** fires (Tunny cut her own propulsion to fight one [3]), battery gas, jammed planes, bottoming out, and the surface fight. Gun actions stay out of scope, so surfacing to fight would be told in text.

## How the player learns the tradeoffs

**Harry's call (1 Jan 2027):** making sure the player knows the tradeoffs is key. The diving officer gives a recommendation and the options.

**Each man knows only his half** (Harry said yes, 1 Jan 2027, to a question that offered two answers; read as agreeing to this split). The diving officer knows the boat. Sonar knows the escort. Only the captain hears both.

> **Diving officer:** "Heavy aft, Captain, and sinking slowly. Recommend we pump."
> **Sonar:** "He's slowed down, sir. I think he's listening."

Pumping is right for the boat and wrong for the moment. That keeps the recommendation honest without making it the answer every time.

| Option as shown | Plain cost shown beside it |
| --- | --- |
| Pump (recommended) | Loud. Stops the sinking |
| Two-thirds, bow up | Louder than creeping. Uses battery |
| Air in the safety tank | Quick and quiet. May send up a bubble |
| Men forward | Quiet. May tip her too far |
| Hold what we have | Silent. She keeps sinking |

- **Words, not percentages,** as with the plot team.
- **Costs are always visible.** How likely the escort is to notice is left for the captain to judge.
- **A good officer adds more** from milestone 3: "Wait for his next charges, and he won't hear the pump." A green one gives only the options.

**The case against:** some players will click the recommendation every time. Check in testing that always following it does worse than reading sonar too.

The wording needs Harry's ear and the Navy's phrase book.

## Sources

Read through a tool that quotes short passages and summarises the rest. Check exact wording before using any of it in the game. The lines of speech above are examples, not quotes.

1. [War Damage Report 58, section 17: stability and flooding](https://ibiblio.org/hyperwar/USN/rep/WDR/WDR58/WDR58-17.html).
2. [Appendix I: the 110 cases](https://ibiblio.org/hyperwar/USN/rep/WDR/WDR58/WDR58-I.html).
3. [Section 6: Tunny](https://ibiblio.org/hyperwar/USN/rep/WDR/WDR58/WDR58-6.html).
4. [Section 5: Kingfish](https://ibiblio.org/hyperwar/USN/rep/WDR/WDR58/WDR58-5.html).
5. [Section 7: Salmon](https://ibiblio.org/hyperwar/USN/rep/WDR/WDR58/WDR58-7.html).
6. [Section 4: Perch](https://ibiblio.org/hyperwar/USN/rep/WDR/WDR58/WDR58-4.html).
7. [Section 23: conclusion](https://ibiblio.org/hyperwar/USN/rep/WDR/WDR58/WDR58-23.html).
8. [Section 19: engineering notes](https://ibiblio.org/hyperwar/USN/rep/WDR/WDR58/WDR58-19.html).
