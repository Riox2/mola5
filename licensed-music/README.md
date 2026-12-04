# Licensed music clips

Only add recordings for which Mola5 has permission to host and publicly play in a commercial browser quiz. Do not use YouTube downloads. Store short, metadata-free MP3, OGG or WAV clips (max 2 MiB each), with opaque filenames such as `clip_000001.mp3`. Strip title, artist, album art, and other identifying metadata before uploading. Keep license documentation securely and supply a manifest.json array containing title, artist, file, license (the license or permission reference). At least four different artists with valid files are required before the real-recording quiz is enabled. Up to 5,000 entries are supported. The app does not expose filenames or metadata during a question; song identity is revealed after the answer phase. Do not commit audio without permission. If no valid recordings are present, the existing public-domain melody mode remains available.

Example manifest (illustrative only, not an existing song):

```json
[{"title":"Song name","artist":"Artist name","file":"clip_000001.mp3","license":"Permission reference"}]
```
