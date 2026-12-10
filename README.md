# SWING project page

Video demonstrations and interactive explanations of SWING, a framework for
humanoid dance generation from streaming music.

[Visit the project page](https://zhangmacao.github.io/SWING-project-page/)

## Preview locally

Run from the repository root.

```sh
python -m http.server 8123
```

Open http://127.0.0.1:8123. This is a static website with no build step.

## Website contents

- A G1 dance video as the opening background.
- An interactive system overview and a latency compensation diagram.
- A continuous performance film and five individual dance clips.

The soundtrack starts after a browser allows playback. The opening video's
speaker button provides a manual control. The continuous film preloads its
metadata and starts buffering when nearby, while the five clips load on demand.
The opening video uses the original 1080p file. The continuous film uses a
compressed, fast-start H.264/AAC MP4 version, with its original retained.

## Updating the website

GitHub Pages publishes the root of the `main` branch automatically.
Edit the HTML, CSS or JavaScript, then push to `main`.
Video assets are in `assets/video/`, with posters in `assets/img/`.
Use relative paths so assets work under the project's GitHub Pages URL.

Manuscripts and source documents are excluded by `.gitignore`.

## License

The website's HTML, CSS and JavaScript are available under the MIT license.
Media assets retain their respective copyright and are excluded from that
source-code license.
