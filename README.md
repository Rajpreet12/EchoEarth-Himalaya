# EchoEarth-Himalaya

[Read the full build story](ARTICLE.md) · [Read the short post](POST.txt)

![Downstream town](docs/Town.png)

Interactive landslide-dam education prototype for #social-good. A fictional story on real topography. Never use for travel, evacuation, engineering or flood prediction.

## Try it
Open public/index.html in a modern WebGL 2 browser. No network requests are needed. Press Play, drag to orbit, use + and − for zoom, or choose a stage. At Impact, 80 of 100 modeled homes lack access. Enable Community alerts and Backup crossing, choose Rewind & protect and compare outcomes. Try spending the four credits on both physical projects instead. The comparison always shows final outcomes. Reloading clears changes. English and Nepali are included. The Nepali text needs local review.

## Data and limits
Source [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/), [Skadi N27E085](https://s3.amazonaws.com/elevation-tiles-prod/skadi/N27/N27E085.hgt.gz), Mapzen terrain data. See [source attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). Verify redistribution terms before publication.
terrain.js contains a 169 × 193 crop from the big-endian signed 16-bit 3601 × 3601 tile, rows 680–848 and columns 3118–3310 inclusive. North is at the top of the grid. The approximate channel follows row minima in columns 40–151 of the crop, Gaussian-smoothed with sigma 2 samples. Bed heights use each row's minimum smoothed with sigma 4. Elevation is exaggerated. The water ribbon intersects terrain and shows the event footprint, with a scripted rise and downstream spread. The dam, river delineation, duration, vegetation and all community features are illustrative. This is neither a historical reconstruction nor a glacial lake simulation.

Five representative points each stand for 20 imaginary households. A point loses access when scripted water elevation reaches the point or the shared west crossing closes. A backup removes only the crossing constraint. East bank shelters maintain local access for east groups. Alerts change notification coverage only. Project costs and benefits are assumptions. The model omits flow physics, actual infrastructure, evacuation behavior and downstream recession. No local impacts or lives saved have been measured. Hydrologist and community validation are needed.

## Build and verify
Run npm ci and npm run build with Node 22. The page template, main.js and terrain.js compile to public/index.html and dist/index.html. For Amplify Git builds, use npm run build and set the output directory to dist. Three.js license accompanies the source. Run python test.py with Playwright and Chromium at /usr/bin/chromium.

## Amplify
The project includes install.txt from installing aws-amplify for Codex via npx skills add from the official aws/agent-toolkit-for-aws archive. Following its plain HTML guidance, publish only the prebuilt public directory. For plain HTML detection, stage public alone inside a clean parent directory with no package.json. From that parent, use an authenticated current AWS CLI, verify the account and free plan, and select an unused app name before creating a preview.

    aws amplifygen3 app list
    aws amplifygen3 app get --app echoearth-himalaya
    aws amplifygen3 create --name echoearth-himalaya
    aws amplifygen3 deploy --prebuilt dist

No AWS deployment or billing measurements yet. Verify signed-out access and competition rules before submitting.

## Two scenarios
The crop and row-minimum method described above refer to Landslide dam. Glacial lake replaces the upper valley with a procedural basin, ice and moraine, retaining the same fictional lower communities. Bed elevations and row indices are visual coordinates in that scenario. The wave and icefall are scripted examples. Both episodes deliberately reuse the same downstream footprint. The comparison isolates access assumptions and cannot rank the hazards. Guided camera is optional and starts off for browsers requesting reduced motion.

- [Jure landslide dam study, ASCE](https://doi.org/10.1061/(ASCE)GT.1943-5606.0002637)
- [Thame Valley Glacial Lake Outburst Flood 2024, ICIMOD](https://doi.org/10.53055/icimod.1101)

## Review before public use
The exercises have not received external validation. Ask a Nepal-based hazard specialist to review trigger descriptions, terrain attribution and caveats. Ask a Nepali-language reviewer to check terms and screen labels. With consent, invite educators and community members to distinguish the cause of each lake, explain why the same flood can produce different access outcomes, and identify which outputs are fictional. Record anonymous response counts and misunderstandings. If anyone interprets the visuals as a live alert or safety recommendation, revise the labels and retest. Do not collect home locations or personal disaster histories.

The narrated walkthrough uses synthetic English speech and a sequence of captured app states. Check the competition's evidence and narration requirements before submission. The browser app runs independently of audio.

## Downstream town
Select Downstream town in either scenario. Switching between valley and town preserves the timeline. Press Play to animate 38 illustrative residents across two riverbanks. Their positions are decorative and do not represent tracked people, recommended routes or a population count. The main crossing closes as the flood reaches the town. Select Backup crossing to see a second raised bridge upstream. The town is a stylized inset with its own scale. The earlier narrated video covers the valley scenarios only.

## Voice and captions
Select **Voice off** to start the English audio tour. **Voice on · EN** mutes it. Pause, resume or jump to another stage. Each of the three views has five clips with captions. The interface supports English and Nepali. Audio and its captions are in English only. Synthetic narration was created locally with Piper en_US-lessac-medium. The voice model is not included. See [voice model information](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/lessac/medium). The script is in audio/lines.json and the build embeds all MP3s in public/index.html. Run python test_voice.py with Playwright and Chromium installed to check playback.

## Jupyter and SageMaker Studio
Open [the executed notebook](EchoEarth-Himalaya.ipynb) in JupyterLab or upload it to a SageMaker Studio JupyterLab space, select Python 3 and Run All. Edit the three switches in the first code cell. The notebook compares all seven affordable plans at a four-credit budget and reproduces the browser's downstream rules using five terrain samples. It does not train a model, access AWS services or require data uploads. SageMaker compute and storage can cost money. Stop the space after use. The notebook was tested in a local Python kernel only.

### Riverside damage in Town view

Play from the Lake stage or scrub between 73 and 85 on the timeline. Four low riverside houses collapse in sequence. Rewind restores them. These scripted buildings illustrate exposure and are separate from the 100-home access model. The backup crossing changes access but does not stop flooding.

The final town scene commemorates six fictional residents. This fixed story detail is independent of project choices and does not represent observed or estimated fatalities.
Ten residents fall into the river between 75 and 82 on the timeline. Four regain the bank by 89. Rewinding resets the scene.
