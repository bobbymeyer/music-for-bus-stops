# how it plays

| | |
| --- | --- |
| Samples | Eight mp3s, `samples/p1`–`p8`, picked at random with replacement |
| Voices | At most 3 at once |
| Playback rate | `2/3` — a perfect fifth down |
| Gap between entries | 3–10s while there is room for another voice |
| Last voice | The next enters 0.25–1s before it ends, so the sound never drops out |
| At the cap | Waits 1–3s, then re-decides |

Samples are trimmed to just their sound, so the space between entries is made
at playback, not baked into the files.

An FFT per sample is drawn over the cover while it plays.
