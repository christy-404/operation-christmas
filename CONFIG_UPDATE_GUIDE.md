# One required local configuration edit

The updated project ZIP intentionally does **not** contain `js/config.js`. Keep your existing private file exactly as it is so your Supabase project URL, publishable key, content, and other settings are preserved.

In your existing `js/config.js`, find the `video` object and add this one property:

```js
timeCapsule: "assets/video/christmas-time-capsule-burial.mp4"
```

For reference, the video object should contain these three entries (retain any comments or other settings already in your file):

```js
video: {
  countdown: "assets/video/christmas-countdown.mp4",
  giftSurprise: "assets/video/christmas-gift-surprise.mp4",
  timeCapsule: "assets/video/christmas-time-capsule-burial.mp4"
},
```

Do not replace the whole config file. Do not put passcodes, HMAC secrets, service-role keys, or `.env` values in frontend files.
