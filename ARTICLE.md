# The river goes quiet. What happens to the town?

*Building EchoEarth Himalaya, a bilingual 3D flood rehearsal for the AWS Amplify Your Ideas competition*

Open the town view in EchoEarth Himalaya. Two streets run along opposite banks of a narrow river. People walk past shops and houses. A footbridge, strung with bright flags, connects the two sides.

Now look upstream. A slope has collapsed into the river. Water is collecting behind a wall of rock and soil.

Pause there. If you were teaching a class and could show students only one of those views, which would you choose?

![A fictional riverside town with people on both banks and a footbridge between them](docs/Town.png)

I built EchoEarth so a teacher could show both. A student can stop the timeline, switch between the valley and the town, and see what is happening in two places at the same moment. That small interaction became the heart of the project.

## Two ways a flood can begin

Two events in Nepal shaped the design. In 2014, [a landslide at Jure](https://doi.org/10.1061/(ASCE)GT.1943-5606.0002637) blocked the Sun Koshi River. A lake formed behind the debris. In 2024, [a glacial lake outburst flood affected Thame](https://doi.org/10.53055/icimod.1101) in the Everest region.

The difference is a useful place to start a lesson. Ask students when the lake first appeared.

In the landslide exercise, the river flows until debris obstructs it. The lake forms as water accumulates. In the glacial exercise, a lake already lies behind a ridge of material left by a glacier. The animation shows one possible trigger. Ice falls into the lake, a wave crosses it, and water spills over the ridge.

![A wave moving toward the moraine in the fictional alpine basin](docs/Himalaya-glacier.png)

Both stories are fictional. I wanted students to understand the difference between the processes without mistaking the animation for a reconstruction of either disaster.

## The bridge that changed the design

My first version showed the valley from above. I could point to the river, the blockage and the crossing. But when I tried to tell the story from that distance, the bridge looked like a line across the water. It was hard to see why anyone would care about losing it.

So I built a separate street scene with houses, trees, residents and a market. Then I ran into a revealing bug. After I added a backup bridge, the results said it was open while the water covered its deck. I raised and extended the bridge in the town view.

That mismatch gave me a design rule. **If a number changes on the dashboard, a student should be able to explain what changed in the town.**

![An elevated second bridge connects the streets after the main bridge closes](docs/Town-flood.png)

## Four credits and a choice

The exercise gives each group four credits. Community alerts cost one. A backup crossing costs two. Shelters on the east bank cost two. You can afford any pair, but all three cost five.

Try choosing alerts and a backup crossing. Press **Rewind & protect**, watch the same flood and compare the final outcomes. Then swap alerts for shelters.

| Plan | Credits used | Households with access | Warning coverage |
|---|---:|---:|---:|
| No projects | 0 | 20 of 100 | 40% |
| Alerts and a backup crossing | 3 | 60 of 100 | 100% |
| Shelters and a backup crossing | 4 | 100 of 100 | 40% |

All three runs use the same fictional flood. Five points represent groups of 20 households. A group loses access if water reaches its assigned elevation or if it depends on the closed west bank crossing. The backup removes the crossing constraint. Shelters preserve access locally for east bank groups. Alerts change the share assumed to receive a warning.

These rules explain every number in the table. They also expose a limitation. A group might receive a warning and still have nowhere nearby to go. A group might have access to shelter and receive no warning. Which gap would the class address first? What information would students want before voting?

## How I built the valley

I used the [AWS Terrain Tiles dataset](https://registry.opendata.aws/terrain-tiles/) for the landslide landscape. I extracted 169 rows and 193 columns from elevation tile N27E085 in Nepal. Each sample became a point in a Three.js terrain mesh. I exaggerated the heights by about a third so the slopes would be easier to read on a small screen.

To approximate the river, I found low points across successive rows of elevation data and smoothed the resulting line. A WebGL shader adds movement to the water. The timeline controls a scripted rise and spread across the terrain.

![Water accumulating above a fictional landslide on terrain derived from Nepal elevation data](docs/Himalaya-preview.png)

The terrain crop does not contain the glacial lake I needed for the second lesson. I built a synthetic alpine basin and reused the lower valley. Holding the downstream conditions constant gives both groups a common problem to discuss.

The animation has no calibrated flow model or physical clock. It cannot predict flood depth, arrival time or safe evacuation routes. The people in the town are illustrative figures. The model does not track them or estimate casualties.

## What the Amplify skill helped me decide

I installed the AWS Amplify skill from the [Agent Toolkit for AWS](https://github.com/aws/agent-toolkit-for-aws). Its getting-started guidance helped me decide how to package the application for Amplify Gen 3.

My most useful tip for another builder is to test the exact folder you plan to publish. I used esbuild to bundle the scene code, terrain data and Three.js into a single HTML file in the public folder. That keeps the source, installation log and test scripts outside the website. It also makes it possible to open the exercise offline in a browser with WebGL 2.

I used Playwright to check the scenario controls, English and Nepali text switching, mobile layout and timeline continuity between views.

## What it costs to run

The browser performs the rendering and access calculations. Replaying a scenario makes no requests to a database, paid AI service or simulation server. The downloadable prototype has incurred no AWS hosting charges. I have yet to deploy it to Amplify or measure a live bill. My target is the free Basic plan, and I will check actual hosting usage against its limits after deployment.

## What I would do differently

I would bring a Nepali-speaking educator and a local hazard specialist into the first design session. They could flag confusing terms and challenge the assumptions behind the household groups before I built the interface around them.

For a classroom pilot, I would ask learners the same three questions before and after the exercise. Which lake existed first? Why can an alert leave a family cut off? Can this animation tell you when a real flood will arrive?

I would record anonymous answers and publish the results, including misunderstandings. No community pilot or expert validation has taken place yet.

The question I most want a student to ask is the one that first made the town worth building. **If the bridge goes, who is left on the other side?**

#social-good
