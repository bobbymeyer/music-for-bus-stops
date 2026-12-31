# development

Static. Open `index.html`, or serve the folder:

```sh
python3 -m http.server
```

p5 and p5.sound load from a CDN. The samples and the cover are in the repo.

## files

| File | Holds |
| --- | --- |
| `index.html` | The page: loads p5, the styles and the sketch |
| `sound.js` | The sketch — `preload` loads the samples and cover, `draw` renders the FFT, `playMusic` is the loop |
| `sound.css` | Album-art layout |
| `map.png` | The cover: a halftone topographic map |
| `samples/` | Eight mp3 samples |

## tech

p5.js 1.11.3 and p5.sound, from jsDelivr. No build, no dependencies, no
package manager.
