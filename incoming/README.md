# Publish the Egypt Landmarks project

The publishing workflow is ready. Upload both archive parts to this folder in one GitHub commit:

- `Egypt-Landmarks.part-00`
- `Egypt-Landmarks.part-01`

Use **Add file → Upload files** in this `incoming` folder, select both parts, then commit the upload to `main`.

The workflow will automatically:
1. Join the two parts and validate the ZIP.
2. Extract the original site into `projects/egypt-landmarks/` without changing its internal asset paths.
3. Commit the extracted project.
4. Deploy the updated SpaceOva site to GitHub Pages.

The workflow refuses to overwrite an existing `projects/egypt-landmarks/` folder. Once deployment succeeds, the project will be available at:

`https://spaceova.github.io/SpaceOva/projects/egypt-landmarks/`

Do not rename the two parts. Upload both in the same commit so the workflow receives the complete archive.
