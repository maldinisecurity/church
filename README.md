# KICC Wolverhampton — media library

The library groups screens into **Before service**, **During service**, **After service** and **Team resources**. Existing OBS HTML source filenames are retained.

## Start the media system

On macOS, double-click `Start KICC Media.command`, or from this folder run:

```bash
python3 scripts/media_server.py
```

Keep that terminal open. Then open:

- Library: http://127.0.0.1:4173/index.html
- Operator panel: http://127.0.0.1:4173/operator.html
- Broadcast checks: http://127.0.0.1:4173/broadcast-checks.html

In the library, use **Copy OBS URL** for each screen. In OBS, add a **Browser Source**, uncheck **Local file**, paste the URL, and use **1920 × 1080**. Place transparent frames above the camera. Use **Transform → Fit to Screen** if needed. Keep the operator panel off the broadcast canvas.

The server listens only on this computer. The normal `python3 -m http.server` command cannot handle operator updates. For a different port, use `python3 scripts/media_server.py --port 4180` and open both the library and OBS sources on that same port. Use the same `127.0.0.1` address consistently.

## Shared church settings

Defaults are in `assets/church-settings.js`. The operator panel edits church and event names, event date/time, doors opening, Sunday service time, venue, social accounts, email and midweek details. Bound text across the current screens updates from these values; prepared Scripture, historical narration and giving bank details remain their own content.

Saved local settings are written to `.kicc-media-state.json` and survive a server restart. This file is ignored by Git. Changes reach connected OBS sources within two seconds. To distribute permanent new defaults to another computer, update `assets/church-settings.js` or enter the values in that computer’s operator panel.

The confirmed Carol Service is **Sunday, 13 December 2026 at 11:00 am**, doors **10:00 am**, at **Dunstall Hill Community Centre, Wolverhampton, WV6 0NH**. Event time includes an explicit timezone offset; London uses `+00:00` in December and `+01:00` during summer time. The countdown reads the current clock each second, holds at zero and displays a welcome. The media team switches to the camera when the service actually starts.

## Operator controls

- Show/hide scrolling information on frames and tickers.
- Enable/pause countdown music, adjust volume and select tempo.
- Trigger the Facebook → YouTube badge pair immediately.
- Advance or autoplay open regular and Christmas announcement screens.
- Edit the messages shared by the countdown and Christmas announcement deck.
- Inspect connected screens and reported countdown audio status.

Connected status confirms that a page is responding; it does not prove OBS has that scene on air. Browser autoplay may require **OBS Interact → Enable background music**. A remote play command cannot override browser autoplay restrictions. Live music controls apply to the Christmas countdown; regular Sunday music retains its own on-screen button.

Local-file sources remain usable with default or previously saved browser settings, but controls across OBS and the operator browser require server URLs. The panel deliberately disables updates when it cannot reach the local server. On a hosted static site, the screens work but the localhost control API is unavailable.

## Countdown and music

The countdown has larger supporting text, a large timer, animated stars and rotating supplementary information. Edit its messages in the panel. Two small star textures animate using transforms. Reduced-motion preferences keep stars still. No new network font, image or audio dependencies are needed by the Christmas countdown.

The original sample-free instrumental lasts **4 minutes 48 seconds**, with four variations in melody, density and register. At the default **1.15× tempo** it lasts about **4 minutes 10 seconds**, with pitch preserved, before looping. The file is `assets/audio/christmas-peace-original.wav`. Source and usage notes are in `assets/audio/README.md`.

Enable **Control audio via OBS**, verify mixer routing, and listen to a short test recording. Keep **Shutdown source when not visible** off if music and timers should continue between scenes. Library previews are silent and do not join the live control connection. Keep the computer awake for multi-day streams.

## Social badges and announcements

Sunday, Christmas, anniversary and Royals frames show **Facebook for 10 seconds**, immediately followed by **YouTube for 10 seconds**. This pair starts two minutes after source load and repeats every two minutes. Badges show only the logo and account name. The operator can trigger a pair early; it restarts any currently displayed pair without overlapping timers.

Announcement screens support Left/Right Arrow. `?autoplay=1` starts 15-second slides. The operator’s edited messages appear in the Christmas carousel and countdown; the regular announcements keep their prepared church content.

## Other resources

Giving information is retained from the supplied files. The Christmas `qr_giving_card.html` filename is retained for existing OBS scenes, but displays bank transfer details rather than a QR code. Confirm changes with the church before editing financial details.

`Bible/` is a projector tool with Christmas quick picks and an internet-dependent API. `bible-overlay/` is a separately versioned, separately managed project; it is not changed by this operator system. The nativity narration is a six-part resource for the service team. Legacy standalone media has been removed; the KICC logo PowerPoint is retained.

## Verification

```bash
node tests/media-runtime.test.cjs
node tests/social-prompts.test.cjs
python3 tests/test_media_server.py
python3 scripts/check_media.py
```

The tests cover cross-client settings and persistence, command ordering and deduplication, server restart recovery, validation, countdown date changes, music controls and a simulated 30-minute countdown. These are not a visual or audio test inside OBS. Complete `broadcast-checks.html` for a real 30-minute playback, phone-size readability, audio routing and Facebook/YouTube output check before going live. Refresh existing Browser Sources after replacing local assets.
