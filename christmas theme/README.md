# Christmas Carol Service — KICC Wolverhampton

Sunday, **13 December 2026**, **11:00 am**. Doors open **10:30 am**.
Dunstall Hill Community Centre, Wolverhampton, WV6 0NH.

Open `../index.html` for previews and read `../README.md` for OBS setup.

- `index.html`: welcome and invitation screen.
- `countdown_slide.html`: fixed London-time event countdown; holds at zero.
- `announcements_carousel.html`: manual slides; `?autoplay=1` for 15-second rotation.
- `overlay_frame.html`: complete transparent screen frame, using the usual Sunday layout: church heading, spinning KICC logo, decorative border, date and times, and scrolling venue, worship, kids church, welcome desk, Facebook and midweek information. Add this one Browser Source above the camera at 1920 × 1080. No separate lower thirds are needed.
- `host_lower_third.html`: transparent welcome; optional `?name=...&role=...`.
- `lyrics_lower_third.html`: transparent lyrics; optional `?line1=...&line2=...&ref=...`.
- `carol_scriptures_lower_third.html`: manual KJV excerpts; Left/Right Arrow or Space.
- `qr_giving_card.html`: bank transfer card, retaining its original filename; no QR code.
- `thank_you_screen.html`: Christmas closing screen.
- `thumbnail.html`: stream title card; capture at 1920 × 1080.
- `nativity_narration.html`: revised readings for the service team, with print styling.
- `christmas.css`: shared evergreen, cream and gold visual system.

Use 1920 × 1080 Browser Sources. All Christmas screen assets are local. No audio starts automatically. The screens announce only the confirmed service arrangements; readers and the detailed programme should be agreed by the service team.

The separate lower-third files are retained as optional resources but removed from the media library’s Christmas workflow. The complete frame keeps the centre clear for the camera.
