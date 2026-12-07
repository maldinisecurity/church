# KICC Wolverhampton — church media library

Open `index.html` for the operator preview library. Existing OBS source filenames are retained.

## Christmas Carol Service

Sunday, **13 December 2026**, at **11:00 am**, with doors opening at **10:30 am**.
Dunstall Hill Community Centre, Wolverhampton, WV6 0NH.

The coordinated Christmas screens are in `christmas theme/`. The countdown uses the fixed event instant `2026-12-13T11:00:00+00:00` (London time). It stops at zero and displays a welcome message; it does not infer whether the service has actually begun.

## OBS setup

1. Add a Browser Source and enable **Local file**.
2. Select the desired HTML file and set width **1920**, height **1080**.
3. Use full screens for welcome, countdown, announcements and closing scenes.
4. For the Carol Service, place `christmas theme/overlay_frame.html` above the camera source. This single transparent frame includes the usual Sunday church information; separate lower thirds are not needed.
5. Use OBS **Interact** to advance announcements or Scripture with Left/Right Arrow. Space also advances the Christmas slides. Controls appear on hover or keyboard focus.

For URL options, serve this folder with `python3 -m http.server 4173 --bind 127.0.0.1` and use a Browser Source URL such as `http://127.0.0.1:4173/christmas%20theme/announcements_carousel.html?autoplay=1`.

## Editing and operation

- Christmas announcements advance manually by default. `?autoplay=1` enables a 15-second slideshow.
- Host lower third: `?name=Speaker%20Name&role=Service%20Host`.
- Lyrics lower third: `?line1=First%20line&line2=Second%20line&ref=Carol%20title`. The default is the opening of *Joy to the World*.
- Scripture lower third contains labelled KJV excerpts and advances manually. Confirm the reading order with the service leader.
- Nativity narration is a six-part reading resource. Assign readers and carols to suit the approved running order; previous reader assignments were removed.
- Giving information is retained from the supplied files. `qr_giving_card.html` now shows bank transfer details without a remote QR image; the filename remains compatible with existing sources.
- Christmas screens use local CSS and the existing KICC logo; they require no remote font, image or audio service.
- Regular Sunday countdown uses Europe/London, including summer time. Background music only starts on operator request.
- `Bible/` includes Christmas quick picks; API searches require internet. See its README for the preview/send workflow.

## Review notes

Expired IGOC registration, 2025 fasting instructions and last year's Christmas theme were removed from current announcements. Confirm Christmas changes to midweek meetings with church leadership before announcing them. Archived images, videos, audio and the logo PowerPoint remain available as supplied. The separately versioned `bible-overlay/` project remains available through the library.

## Automatic Facebook and YouTube prompts

Sunday, Christmas, anniversary and Royals frames include a shared side popup. Facebook appears at 02:00 after the source loads for ten seconds, immediately followed by YouTube for ten seconds. The badge then disappears. This pair repeats every two minutes (04:00, 06:00, etc.). The card sits on the left, above the ticker, and shows only the platform logo and church account name.

Facebook: **KICC Wolverhampton**. YouTube: **@KiccWolverhampton**.
Edit account text in `assets/social-prompts.js` and styling in `assets/social-prompts.css`. Logos are embedded SVGs and work offline. No additional OBS source is required. Refreshing or reloading the frame restarts its timer; enable OBS “Shutdown source when not visible” if each scene activation should restart it. Leave that setting off to keep the source running between scene changes.

## Browser preview animation

Overlay frames use dedicated transform layers, with lightweight moving logos and tickers. Spin speed stays constant when the pointer crosses the logo. Browsers may suspend or throttle animation in background tabs, minimised windows or energy-saving modes; preview in a visible foreground tab. For streaming, load the HTML directly as an OBS Browser Source and keep that source running between scenes. Refresh the source after updating the shared CSS or JavaScript files.

## Extended Christmas countdown

`christmas theme/countdown_slide.html` now includes a Christmas background, church information, rotating encouragement, the fixed service timer and an original continuously looping instrumental. See `christmas theme/README.md` for autoplay, OBS audio setup and multi-day operation.
