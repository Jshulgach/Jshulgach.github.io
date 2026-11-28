# Project polish backlog

Updated November 28, 2026. Website presentation work is implemented; this list tracks the next evidence, documentation, and repository improvements.

## Completed in this pass

- [x] Carry the selected homepage layout through Research and About, increase reading sizes, simplify repeated copy, and keep older timeline entries available in a disclosure.
- [x] Publish the Astro website source and maintenance README to GitHub. Linux Astro checks and the retained legacy Pages build pass; the refreshed site is hosted on Vercel.
- [x] Publish MAVIS's verified annotated-output GIF and original MP4 with a reproducible demo guide. Add Grounded Stream's current demo guide and clearly labeled historical footage without presenting it as the current interface.

- [x] Add a five-second, six-axis Mini-Arm URDF CAD animation to the homepage, flipbook, and project page. Record joint limits, velocity checks, loop closure, framing, and source hashes. This is a kinematic presentation, not hardware footage.
- [x] Promote the selected Apple-style design to the main homepage, with shared preview content, automatic latest news, spacious demo chapters, and the PyPI total near the bottom.
- [x] Increase phone reading/tap sizes, use responsive media proportions, and pause manually played videos offscreen and in background tabs.
- [x] Repair Mini-Arm's registered ROS mesh set and MoveIt references; use the URDF chain for Blender rendering instead of independent part placements (November 24).
- [x] Replace the Intan homepage/research feature with actual MAVIS annotated tracking output from the audited November 17 session. Current Studio window capture remains pending.
- [x] Lead ArUco with dodecahedron tracking across homepage variants and the project page; retain the synthetic replay context beside coordinate measurements.
- [x] Replace Mini-Arm's CAD snapshot with a cinematic Blender render of repository STL/STEP parts, with source hashes and a reconstruction manifest (November 24).
- [x] Scan a dated top-100 GitHub star snapshot and the 12 portfolio READMEs.
- [x] Create 12 original vector marks, illustrated scenes, and 1200 × 630 social covers.
- [x] Add a React project flipbook with keyboard, touch, filtering, and grid view.
- [x] Give project pages a consistent identity, evidence, contribution, and setup structure.
- [x] Separate illustrative covers from actual repository images and verified footage.
- [x] Remove the duplicate demo strip, About collage, and reused white Research hero.
- [x] Add cyan edge lighting over black panels.
- [x] Preserve collaborator, upstream model, hardware, and artwork credits.

## Highest priority

1. **Capture current product evidence — in progress.** Both current apps are running locally. MAVIS's prerecorded-input Studio preview was visually checked, and a 180-frame numeric recording plus CSV export completed. Grounded Stream completed real CPU deer detection on its bundled video. Both READMEs now include reproducible demo guides and expected results. User-recorded application windows are pending; no new UI clip has been published or substituted in the flipbook yet.
2. **Align the MicroLLM README with demonstrated scope.** The portfolio correctly describes cloud API and audio experiments. Reconcile older voice-assistant and novelty claims in the repository before reusing them publicly.
3. **Test clean setup paths.** Run each documented install from a fresh environment on the claimed operating systems. The website’s setup steps were checked against current READMEs; this audit did not execute all 12 software/hardware setups.
4. **Publish the identity kit in each repository.** Upload the generated social PNG through GitHub’s social-preview settings and place the vector mark/cover in the README. Agree on shared lab branding with collaborators as part of normal project maintenance.
5. **Make demo freshness visible.** Record the release/commit, environment, and expected result alongside each new demo; keep simulation, historical experiments, and hardware demonstrations distinct.

Current link checks also found canonical repository-name redirects: Hand-Landmark-Tracker → mavis-track, ArUco_Pose_Estimation → aruco-pose, and yumi-ros2 → yumi_ros2. The current links resolve, but a follow-up should reconcile website/package-metadata aliases while preserving established portfolio URLs.

## Current demo handoff

- **MAVIS:** capture 15–25 seconds of the Studio tracking the included hand video. Keep MediaPipe / Hands and detection status visible. Optional second clip: recorded-landmark replay. The CLI record/export path was exercised separately; the Studio itself is not presented as an export interface.
- **Grounded Stream:** open `http://127.0.0.1:8765` in a dedicated browser window, search for `deer` in **Deer sample**, and retain the real result and timing details. Allow 60–90 seconds for CPU capture. One checked inference took about 20 seconds; a short edited preview must disclose any shortened wait.
- **After receiving the recordings:** preserve originals and capture metadata, select a distinct poster per app, create short README GIFs and website MP4s, register provenance, replace the old Grounded lead demo, add MAVIS's Demo tab, and check playback on mobile before updating the public preview.
- **Evidence:** [current-demo-verification-2026-11-17.json](audit/current-demo-verification-2026-11-17.json) records application commits, input hashes, the MAVIS session/export manifest, and actual Grounded search output. This is a local smoke check, not clean-install or cross-platform certification. Demo guides and README updates were published November 28; current app-window captures remain pending.

## Project-specific next steps

| Project | Next useful visual | Documentation or scope task |
| --- | --- | --- |
| NML Hand Exo | Separate physical bench demo and simulation loop | Document the local simulation export when it becomes part of the published repo; retain shared hardware credits. |
| Python Intan | One file-loading workflow and one streaming workflow | Make base versus GUI/ML extras obvious; include a small example recording. |
| Mini-Arm | Flagship physical demo: teleoperation, gripper action, and assembly detail | The repaired-URDF animation is published on the website and GitHub README. Keep its CAD context; add actual hardware footage and review firmware/client versions together. |
| TinyNML | One named board/experiment per clip | Give each experiment its own wiring, requirements, and expected output. |
| MAVIS | Current desktop capture, replay, and export | Replace the reference diagram as lead media; document coordinate/measurement limitations next to examples. |
| ArUco Pose | Current camera-free starter workflow | Make print → calibrate → track → CSV the first clear path; retain reproducible starter videos. |
| MicroLLM | Circuit close-up plus cloud request/audio example | Clarify what runs on-device versus in the cloud; document wiring and local credential setup. |
| Python Open Ephys | Recording loader → filtered channel plot | No committed GIF/video or video links found across 15 main-history README versions. Record a current offline workflow using approved example data; distinguish it from live acquisition. |
| YuMi / ROS2 | RViz motion-planning sequence | Label fake controllers and list the ROS2/MoveIt versions; credit ABB and upstream descriptions. |
| Grounded Stream | Current browser UI and exact-frame detections | Replace the old experimental demo when a current capture is ready; keep segmentation/tracking claims out unless implemented. |
| Desktop Arm | Your actual assembly and teleoperation setup | Separate the Moveo mechanical platform from your control/integration work. |
| SoundFX | Finished frame and a close-up of the sound electronics | Preserve Gabriella’s painting credit and Adafruit example attribution; show the trigger and audio behavior. |

## Reusable publishing format

1. Project name + one sentence explaining its purpose.
2. Distinct cover/mark, followed by a current demo or screenshot.
3. A quick start that reaches a recognizable result.
4. Platform, hardware, and optional dependency requirements.
5. Contribution boundaries, upstream credits, and license.
6. Examples, troubleshooting, and links to deeper documentation.

Keep README GIFs short and optimized. Use H.264 MP4 with a poster and controls on the website. Describe the expected output and capture date. Avoid repeating the same slogan in the page title, banner, and caption.

## Physical and research-tool media follow-up

- **Mini-Arm is a physical flagship.** The project does not need browser-based control to belong in the fieldbook. A short real teleoperation/gripper sequence, followed by actual assembly/wiring photos when supplied, communicates the engineering better than a substitute animation. Its checkout currently contains substantial other work; this media pass does not change it or operate the arm.
- **ArUco:** the fieldbook and project detail now lead with the repository's synthetic dodecahedron pose demo, introduced November 16, 2026. The existing physical marker clip remains available separately. Keep the synthetic/physical distinction and the lack of physical accuracy validation explicit.
- **Python Intan:** the May 2025 six-channel plotting GIF has been copied byte-for-byte from repository documentation, compressed for the web, and added to its Demo tab. It is labeled archived, not a current app capture or a new RHX connection test.
- **Python Open Ephys:** the current and inspected historical trees contain diagrams rather than demo footage. Next recording: open a small approved recording, select a channel, compare raw/filtered traces, and show the output. Use an explicit synthetic-data label if a generated fixture is chosen.
- **Recovered hand clip:** the previously unverified website `python-intan-demo.gif` exactly matches deleted `docs/figs/arm_moving.gif`, Git blob `ebff71d15f40c19659b8f0fb6fd88572da157955`, added by Jonathan in commit `23c40267442ad2769a3f86871130fa2b690d2dae` (May 4, 2025). This resolves repository origin, not the control method, hardware authorship, or contribution shown. It remains excluded, respecting the earlier request to skip it.

The search covered all objects reachable from the local, non-shallow Git histories and all historical root README versions: Mini-Arm 17, Intan 21, Open Ephys 15. No remote fetch or checkout reset was performed; deleted external uploads and branches absent from local refs are outside this result. See [media-recovery-2026-11-17.json](audit/media-recovery-2026-11-17.json).

## Evidence and limits

The structured source snapshot is [project-presentation-2026-11-17.json](audit/project-presentation-2026-11-17.json). The star ranking is a point-in-time GitHub Search API result, not a design award or a software-quality ranking. All 100 READMEs were read by an automated markup/heading scan. Product examples received closer structural review; this does not claim every linked image or video was visually inspected.

The scan found image markup in 92 READMEs, video-related markup in 29, GIF references in 7, quick-start/installation heading matches in 43, and documentation references in 75. Image markup includes badges; these counts are lexical signals, not proof of strong presentation. Many highly starred entries are lists rather than comparable products.

Useful references: [Ollama](https://github.com/ollama/ollama), [shadcn/ui](https://github.com/shadcn-ui/ui), [VS Code](https://github.com/microsoft/vscode), [RustDesk](https://github.com/rustdesk/rustdesk). Their source links and README hashes are recorded in the snapshot.

## Files to use

- `src/data/project-presentation.json`: identities, scope, setup links, and checked README hashes.
- `public/project-icons/<id>.svg`: original vector mark.
- `public/project-art/<id>.svg` and `<id>.png`: full social/README cover.
- `public/project-art/<id>-scene.svg`: illustration without repeated banner text.
- `scripts/create-project-art.mjs`: regenerate the complete kit.
- `scripts/audit-project-presentation.mjs`: rerun the read-only audit; review changes before adopting a new snapshot.


## Demo-first layout pass

- Mini-Arm leads both the flipbook and no-JavaScript fallback. Its existing lead image is a CAD render, not a physical build photo; the public caption now says so.
- Verified clips and repository images open by default in the flipbook and grid. Artwork is optional; logos and reference diagrams are not promoted to app screenshots.
- Project details lead directly with media. One short description follows, with contribution/credits, setup, and technical notes in expandable sections.
- Black surfaces and cyan edge glow continue across collection and detail pages. Video remains user-initiated, with native controls; historical/synthetic context stays visible.

## Homepage and Research media pass

- Homepage: MyoHand offline replay first, Mini-Arm CAD render and physical ArUco clip, one Revan creative feature, then download metrics. Shortened hero/contact copy; removed the second creative card. News/publication updates stay near the top.
- Research: archived Intan plotting clip leads; NML hardware CAD and the repository Open Ephys analysis figure provide distinct supporting media. Removed the synthetic signal widget and illustrated tool-cover list from the page. Publications, Scholar, and MyoVerse remain linked.
- Media are not repeated between Home and Research. CAD, offline replay, historical footage, and the repository figure retain explicit context. The Open Ephys figure is pinned and hash-checked by `audit/research-figure-2026-11-17.json`. The fieldbook Open Ephys image is its repository logo; its caption was corrected accordingly.

## News recovery and coordinate feature

- Expanded coverage from 3 to 10 verified dated items, including the CMU 3MT feature, Swartz fellowship announcement, sports-tech feature, Pittsburgh Startup News coverage, and PyData announcements. Added the PSN feed and rechecks for known archived articles. Dates are original publication dates; the visible March 3 date takes precedence over migrated June metadata on the 3MT article. Homepage shows the latest story plus two dated links from other sources. This remains configured-source monitoring; July 15 is still the latest verified story in the collection.
- ArUco now leads with calibrated real-unit X/Y/Z and orientation. The highlighted 0.69 mm maximum translation error is explicitly from 240 synthetic replay frames, pinned to the repository validation report. Physical accuracy/repeatability remains unmeasured; a rigid target and independent reference measurements are the next validation task.

## Homepage style studies — November 24, 2026

- /preview/apple/: centered typography, spacious sensing/making/creative chapters, and restrained cyan accents.
- /preview/gallery/: cinematic motion stage, horizontal selected-work gallery, and quiet dated metrics.
- /preview/: comparison entry point; both studies link to each other and the current homepage. Existing homepage remains unchanged.
- Studies use existing approved demo inputs and media; CAD, synthetic, archived and shared-work captions remain explicit. The study layout is isolated from production page styles. Desktop and phone layouts checked; gallery arrows and native scrolling supported.

## Apple readability and download total — November 24, 2026

- Apple study: readable navigation and links (16 px on phone), captions (14 px on phone), larger playback controls, and simpler chapter headings. Removed numbered chapter labels and shortened the style switch.
- Added the sum of all six configured package lifetime counts: 12,065 in the November 16 snapshot. Package totals, source links, and the snapshot date are available in a native disclosure. The visible counter contains only the number and PyPI downloads label.
- Removed the visible unique-user explanation from the cinematic comparison. These changes refine the Apple preview; the homepage route is still the existing design.
