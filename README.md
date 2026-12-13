# Particle portfolio

A personal portfolio template with a full-body portrait made of 26,508 particles. The same points move into a rotatable brain and back. The six sections cover a profile, projects, education, skills, milestones and contact details.

## Open the site

Open `index.html` in a browser, or serve the repository root as a static site. No dependencies or API keys are required. Select **Explore mind map**, scroll or swipe up to change views. Select a star to inspect a section.

## Edit the content

Use **Edit template** to fill in your details. The editor stores drafts in the current browser. Use **Save backup** to move a draft between devices. **Download HTML** creates a standalone viewer with filled sections once a name, project and contact method are present. Changes in the browser do not update this repository.

The question box searches filled sections locally. Voice input requires browser support and microphone permission.

## Build from source

Run `node build.cjs` from the project root after changing the files in `src/`. This recreates the standalone `index.html`. The renderer uses `src/pose.bin`, a precomputed point cloud with five signed 16-bit little-endian values per point for position, brightness and colour. The original photograph is excluded. The visible pose can still be reproduced from these points.

DM Sans and Lora are included under their respective SIL Open Font Licenses in `dm-sans.txt` and `lora.txt`.
