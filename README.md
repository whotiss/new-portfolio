# The Atlas of Azan

An interactive 3D portfolio built as a storybook atlas. Open the book, choose a planet and fly into a small world for each chapter: about me, my journey, education, experience, projects, skills and contact. For Employers has the same information as a plain page.

Live at https://zans.lol

## Run it

There is no build step. Serve the folder over HTTP and open it:

```
python -m http.server
```

`index.html` holds the whole app; `assets/` holds models, textures and music. Binary models are stored as base64 text (`.glb.txt`, `.bin.txt`, `.mp3.txt`).

## Credits

Built with [three.js](https://threejs.org). Every model, texture and track is credited, with its license, on the last pages of the book. Those works belong to their authors and keep their own licenses.
