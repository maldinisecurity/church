# Christmas Carol Service — KICC Wolverhampton

Sunday, **13 December 2026**, **11:00 am**. Doors open **10:00 am**.
Dunstall Hill Community Centre, Wolverhampton, WV6 0NH.

Open `../index.html` for previews and read `../README.md` for OBS setup.

- `index.html`: welcome and invitation screen.
- `countdown_slide.html`: multi-day livestream holding screen with a Christmas background, church information, rotating messages, large fixed London-time countdown and original looping music. Styling and behaviour are in `countdown.css` and `countdown.js`; the timer holds at zero.
- `announcements_carousel.html`: manual slides; `?autoplay=1` for 15-second rotation.
- `overlay_frame.html`: complete transparent screen frame, using the usual Sunday layout: church heading, spinning KICC logo, decorative border, date and times, and scrolling venue, worship, kids church, welcome desk, Facebook and midweek information. Add this one Browser Source above the camera at 1920 × 1080. No separate lower thirds are needed.
- `qr_giving_card.html`: bank transfer card, retaining its original filename; no QR code.
- `thank_you_screen.html`: Christmas closing screen.
- `thumbnail.html`: stream title card; capture at 1920 × 1080.
- `nativity_narration.html`: revised readings for the service team, with print styling.
- `christmas.css`: shared evergreen, cream and gold visual system.

Use 1920 × 1080 Browser Sources. All Christmas screen assets are local. The countdown attempts to autoplay its original instrumental loop; if the browser blocks sound, click “Enable background music” once through OBS Interact or the browser. Other screens remain silent. The screens announce only the confirmed service arrangements; readers and the detailed programme should be agreed by the service team.


## Running the countdown for several days

Use the local server URL `http://127.0.0.1:4173/christmas%20theme/countdown_slide.html` at **1920 × 1080** as a dedicated OBS Browser Source. Start the server with `python3 scripts/media_server.py`. Leave “Shutdown source when not visible” off to preserve playback between scene changes. Enable **Control audio via OBS** and check its mixer level and stream routing. The original 288-second music loop plays repeatedly until paused or the source is closed. Controls fade away while music plays and return on hover or keyboard focus. Audio can be enabled through OBS **Interact** if autoplay is blocked.

The timer reads the current clock each second and targets **13 December 2026, 11:00 am Europe/London**. Keep the streaming computer awake and its clock accurate. At zero, the timer holds and displays a welcome; the media team should switch to the live camera when the service begins. The screen does not claim a camera feed is live before then.

Music source and usage notes are in `../assets/audio/README.md`. The background is a local vector illustration and needs no external downloads.

The countdown music plays at 1.15× speed with pitch preservation. Two lightweight star layers drift continuously behind the content; reduced-motion preferences keep them still.

The operator panel at `../operator.html` controls music and the frame ticker, triggers social badges and edits messages without changing code. Use server URLs for both OBS and the panel. Shared church defaults are in `../assets/church-settings.js`. Countdown supporting panels rotate every 20 seconds; messages rotate every 30 seconds. The extended music has four changing sections. See `../README.md` for setup and the broadcast check sheet.
