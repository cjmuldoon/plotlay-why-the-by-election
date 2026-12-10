# Why the by-election?

Every lower-house by-election in Plotlay's election archive, 1,625 from June 1856 to September 2026, with the reason it was held: the source's own words, the category they were sorted into, and a link to the source. In the 1950s 69% of by-elections followed a member's death; since 2000, 82% have followed a resignation. Until 1947 in Western Australia (1884 to 1914 in the other states that had the rule), a member made a minister had to win the seat again. **Live version, with the video:** [getplotlay.com/showcase/why-the-by-election](https://www.getplotlay.com/showcase/why-the-by-election/)

![Every by-election on Plotlay's map, coloured by cause](visuals/hero_16x9.jpg)

[![Open in Plotlay](https://img.shields.io/badge/Open_in-Plotlay-1d4f91)](https://app.plotlay.io/?example=why-the-by-election&as=client)

**Covered:** the Commonwealth from 1901, NSW from 1856, South Australia from 1857, Queensland from 1860, Western Australia from 1891, Victoria from 1901 and the Northern Territory from 1976, lower houses only.

## The causes

| Cause | By-elections |
|---|---:|
| Resigned | 692 |
| Died | 464 |
| Moved to another parliament or office | 167 |
| Ministerial by-election | 133 |
| Election void or unseated | 64 |
| Insolvent or bankrupt | 49 |
| Disqualified, expelled or seat declared vacant | 35 |
| New seat | 12 |
| Elected for two seats | 9 |

![Why each by-election was held, by decade](visuals/decade_16x9.png)

![Western Australia's by-elections by decade, ministerial in red](visuals/wa_16x9.png)

![When each state ended ministerial by-elections](visuals/timeline_16x9.png)

## Files

| File | What it holds |
|---|---|
| `data/byelections.csv` | One row a by-election: id, jurisdiction, date, seat, cause, the source's words (`detail`), the member who left, the winner, `war` (died on active service or missing in action), the source and its link |
| `data/by_decade.csv` | By-elections by decade and cause, as charted |
| `data/wa_ministerial.csv` | Western Australia's ministerial and other by-elections by decade |
| `data/abolition.csv` | When each state ended ministerial by-elections, and the Act |
| `data/numbers.json` | Every figure quoted on the page |
| `byelections.ipynb` | Rebuilds the figures from `data/byelections.csv` (pandas) |
| `scripts/01_numbers.py` | Makes the CSVs and `numbers.json` from Plotlay's election archive |
| `scripts/03_project.mjs` | Builds the Plotlay example: the tables, the charts and the map |

The CSVs load as they are in Power BI, Excel and Python.

## Read it carefully

- Ministerial by-elections are complete for Western Australia only. NSW's list leaves out the ones a minister won unopposed; Queensland's and Victoria's name only some. The decade chart counts what the sources name, so it understates them elsewhere before 1915.
- A cause is the source's words sorted into one category; the words are kept in `detail`. A member who resigned to take a judgeship or another seat is "Moved to another parliament or office", not "Resigned".
- Wide Bay 1873 (Qld), West Adelaide 1876 and East Torrens 1877 (SA) have no cause in any source read and are left out.
- No source read names the 1919 influenza as a cause: 3 members whose deaths led to a by-election died in 1919, against 5 in 1918 and 9 in 1915.

## Sources and licences

- Causes: Wikipedia's lists of federal, New South Wales, Victorian, Queensland, South Australian House of Assembly, Western Australian and Northern Territory by-elections (CC BY-SA 4.0); Parliamentary Library of Western Australia, *By-elections in Western Australia*, History Notes, August 2023 (facts only); the members registers of the Parliament of South Australia and the Queensland Parliament, and the Parliamentary Handbook of the Commonwealth.
- The end of ministerial by-elections: Victor Isaacs, "The Case of the Missing Premier: A Strange Parliamentary Practice", *Australasian Parliamentary Review* 20(1), 2005, and the Acts it cites.
- Elections and seats: Plotlay's election archive; Dean Jaensch, *History of South Australian Elections 1857 to 2006* (figures and names only).
- Seat shapes on the map: Australian Bureau of Statistics electoral divisions, 1981 to 2025 (CC BY 2.5 AU and CC BY 4.0). South Australian seats 1857 to 1871: drawn by Plotlay from the district schedules of the South Australian Electoral Acts, over Government of South Australia hundreds, counties, suburbs, roads, watercourses and gazetteer (data.sa.gov.au), CC BY 4.0. Town points: ABS suburbs and localities (CC BY 4.0). Base map: (c) OpenStreetMap contributors (ODbL), Protomaps.

`data/byelections.csv` includes text from Wikipedia and is shared under CC BY-SA 4.0. The scripts and notebook are MIT. The charts and videos are CC BY 4.0, Plotlay.
