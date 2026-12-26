# Story scroll: one day, six places

Spec for the implementer. Two working prototypes hold every exact value. This file explains them, and where the two disagree the prototype wins.

- `docs/design/story-scroll-mock.html`: the landing story. Open it from disk; add `#dark` for dark mode.
- `docs/design/course-header-mock.html`: all ten course page headers. Same `#dark` switch.
- Pictures: `public/study/places/`. How they were made: section 12.

Port the CSS by copying it, not by re-deriving it from this text. Many small values were set by looking at screenshots.

**This is built.** Section 14 lists where the app differs from the text and the prototypes. There the app wins.

## 1. Idea

Milo spends one day speaking only English. The day runs from first light to night, and each place is a course. Kiki, Mochi and Bơ play the people he meets, so the cast never changes while everything else does.

- Beginning: Milo leaves the garden the visitor has just seen in the hero.
- Middle: airport, bank, meeting, clinic. He is nervous, then braver, then stuck, then understood.
- Peak: the cafe in the rain. He orders in one breath, and his friends are there.
- End: the garden at night. Ten lit windows, one per course, grouped by way in, and the question turns to the visitor.

What holds it together: one font (Nunito Sans), one main button, one cast, one day line at the bottom of the screen. What changes per place: picture, palette, light, layout, the object that carries the English line, and how the camera moves.

Never add: uppercase eyebrows, 01/02/03 numbering, arrows on links, fade-up on every block, gradient blobs.

## 2. What it replaces

| File | Change |
| --- | --- |
| `src/components/home/CourseWorld.tsx` | Delete. New component: `src/components/home/StoryScroll.tsx` |
| `src/routes/index.tsx:159` | `<CourseWorld />` becomes `<StoryScroll />`. The placement-test strip under it stays; change its `mt-4` to `mt-10` so it does not touch the night lawn |
| `src/styles.css` | Remove the `.course-world*` rules (about lines 766-776, 865-900, 1053, 1092-1103), keeping `.world-hero` where the two share a selector. Add the story CSS |
| `src/test/world-three.test.tsx` | "stays usable without WebGL" uses `CourseWorld`. Test the story instead: one heading per place, and ten links with `/learn/<id>` |
| `src/routes/learn.$trackId.tsx` | New header, section 9 |

After this, `islandScene`, `courseModels` and `IslandCanvas` have no user in the app, only in tests. Removing them is a separate decision; ask the lead.

Do not touch the hero, `StudioDemo`, `src/components/dashboard/*` or `src/components/pet/*`.

## 3. Copy (final)

Vietnamese stays as written: sentence case, no full stop in headings.

| Place | Heading | Text | English line | Vietnamese line | Button |
| --- | --- | --- | --- | --- | --- |
| Khu vườn | Một ngày Milo chỉ nói tiếng Anh (h2) | Cậu rời khu vườn khi trời vừa sáng. Kiki, Mochi và Bơ sẽ thay nhau đóng vai những người cậu gặp trên đường. | | | Link: Xem ngay cả 10 khóa (`#noi-ve`) |
| Sân bay `travel` | Sáng sớm, quầy thủ tục vừa mở | Milo có một chiếc vali và một câu đã tập cả tuần. Cậu hít một hơi rồi nói với Kiki. | I'd like to check in for my flight to London. | Tôi muốn làm thủ tục cho chuyến bay đi London. | Học tiếng Anh du lịch |
| Ngân hàng `banking` | Buổi sáng, mở tài khoản đầu tiên | Sảnh ngân hàng rộng và im đến mức nghe rõ tiếng bút. Bơ đẩy tờ đơn qua quầy, chờ Milo lên tiếng. | I'd like to open a bank account. / Please sign here. | Tôi muốn mở một tài khoản ngân hàng. | Học tiếng Anh ngân hàng |
| Văn phòng `office` | Gần trưa, cuộc họp đầu tiên | Ai cũng nói nhanh. Milo chưa theo kịp hết, nhưng cậu có một ý và cậu xin nói. | So, how should we promote the new product? / **Can I add something?** / Of course. | Tôi có thể bổ sung một ý không? | Học tiếng Anh công sở |
| Phòng khám `health` | Đầu giờ chiều, cái bụng lên tiếng | Milo không biết tả cơn đau thế nào. Mochi chỉ nhờ cậu chọn một con số. | On a scale of one to ten, how bad is the pain? / **Around a six.** | Trên thang điểm từ một đến mười, cơn đau nặng cỡ nào? / Cỡ khoảng sáu. | Học tiếng Anh y tế |
| Quán cà phê `fnb` | Tối mưa, cả nhóm gặp lại | Kiki và Mochi đã giữ bàn. Lần này Milo gọi món một mạch, không cần nhẩm trước. | Hi, can I get an iced latte and a grilled steak sandwich, please? Ticket: Iced latte, less sugar / Steak sandwich, medium-rare / For here | Chào bạn, cho mình một ly latte đá và một bánh mì bít-tết nướng nhé. | Học tiếng Anh nhà hàng |
| Về vườn đêm | Còn bạn, mai cần nói ở đâu? | Mỗi ô cửa sáng đèn là một khóa. Đi từ trái sang, hoặc vào thẳng nơi bạn sắp phải mở lời. | | | Ten windows in three groups |

- The airport sign reads "London" and "Gate 12". It is real text over an empty board in the picture.
- Every place also has a "Nghe" button.
- Window captions: `track.title`, then `{trackLessons(track).length} bài`. The order and the groups come from `src/components/home/StoryScroll.tsx` (first steps; deeper and IELTS; work and travel), without tracks whose status is `soon`. Levels are explained in words on the course page.
- Day line labels: Khu vườn, Sân bay, Ngân hàng, Văn phòng, Phòng khám, Quán cà phê, 10 khóa.

## 4. The places

| Place | Ink / ground | Light | Layout on wide screens | Object with the English line | Its own motion | Camera |
| --- | --- | --- | --- | --- | --- | --- |
| Garden | #2b1a12 / #ffe9d6 | First light over `garden/day.webp` | Centred, large heading | None | None | None |
| Airport | #242350 / #fbd9cd | Pink sunrise through glass | Copy left, pets right | Departure board, #242a5c with #ffe7b8 letters | Letters flip down one by one | Slides sideways |
| Bank | #143c31 / #f3ecdc | Pale marble morning | Copy **right**, pets left | Paper form, tilted -1.2deg, green top edge | "Milo" signs itself in blue ink | Moves in |
| Office | #14305e / #cfe8fb | High noon, blue sky | Copy **centred on top**, table across the full width | Three speech bubbles over three heads | Bubbles pop in turn, slight overshoot | Rises |
| Clinic | #0c4a45 / #c9efe2 | Soft mint afternoon | Copy left | Pain scale from 1 to 10 | Marker slides to 7, then settles back on 6 | Slides the other way |
| Cafe | #fff2dd / #3a1711 | Lamps inside, rain outside | Copy left, ticket hangs from the top edge at 53% | Order ticket with a torn edge | Prints in 7 steps; rain falls | Moves out |
| Night garden | #fff9eb / #131b45 | Moonlight, warm windows | Heading, then arched windows in three labelled groups | The windows | None | None |

Shared type (wide): h3 `clamp(2rem, 3.3vw, 3.15rem)` weight 950; body 18px weight 650; Vietnamese line 16px; button 17px weight 900, 52px tall. The smallest text in the story is 14px (current day-line label on phones).

Main button: `linear-gradient(#cc4c0c, #b53c05)`, white text, shadow `0 4px #9a390d, 0 10px 22px -6px #ac550f66`. The app's `.brand-cta` runs from #df5c16 to #c3470a, where white text measures only about 3.7 to 4.2:1. Changing `.brand-cta` itself keeps one button across the site and fixes the hero as well. Ask the lead, because it also shows outside this work.

## 5. Structure

```
section.story                      position: relative; isolation: isolate
  div.passing                      sticky, z 20, aria-hidden, pointer-events: none
  nav.way                          sticky, z 25, the day line
  div.place.leave   [data-place=vuon]
  article.place ×5  [data-place=travel | banking | office | health | fnb]
      span.stop#noi-<id>           jump target
      div.place-view               sticky, one screen tall
          div.shot                 16:9 picture box: .layer[data-l=back | cast | front]
          div.tall > .tall-shot    4:5 picture, upright layout only
          div.copy
  div.home          [data-place=ve]
```

z-order inside the story: next place 0, current place 1, passing objects 20, day line 25. The site header (z-30) stays above.

Sizes: `--stage: calc(100svh - var(--header))`. A place is `--stage + 122svh` tall, the garden `--stage + 78svh`. Every place after the first has `margin-top: calc(var(--stage) * -1)`, so neighbours overlap by one screen and the change is a cut rather than a slide.

`--header` must equal the real public header with its 1px border: 65px, and 73px from 1024px up.

### Picture box

`.shot` is `width: max(100%, calc(var(--stage) * 16 / 9))`, 16:9, placed at `top: var(--fy); left: var(--fx)` and shifted back by the same percentages. It behaves like `object-fit: cover`, but HTML inside it (sign, rain, office bubbles) stays aligned with the picture.

`--fx`: travel 88%, banking 38%, office 50%, health 70%, fnb 60%. `--fy`: 50%; on short windows 84%, office 100%.

### Layers

| Layer | File | Pixels | Contents |
| --- | --- | --- | --- |
| back | `<id>/back.webp` | 1920x1080 | Room and view. The cafe also holds `.rain`: left 9%, top 26%, 51.4% x 41%, opacity .5 |
| cast | `<id>/cast.webp` | 1920x1080, alpha | Pets and furniture. The airport also holds `.sign`: left 71.4%, top 35.4%, 28.6% x 9.6% |
| front | `<id>/front.webp` | 960x540, alpha | Blurred leaves close to the lens, stretched to the full box |
| tall | `<id>/tall.webp` | 880x1100 | Everything in one picture. Sign: left 50.2%, top 28.8%, 49.8% x 9.8% |

### Layout modes

| Mode | Condition | Result |
| --- | --- | --- |
| Live | `(prefers-reduced-motion: no-preference) and (min-height: 600px)` | Sticky stages, cuts, day line |
| Reading | Anything else | Plain page, section 8 |
| Wide | Default | Layers behind the copy |
| Short wide | `(min-width: 768px) and (min-aspect-ratio: 11/10) and (max-height: 740px)` | Smaller type and gaps; office buttons sit in front of the desk; day line 50px |
| Upright | `(max-width: 767px), (max-aspect-ratio: 11/10)` | Framed picture on top, copy below, no layers |
| Upright tablet | `(min-width: 640px) and (max-aspect-ratio: 11/10)` | Larger type, 600px column, windows in 5 columns |
| Short phone | `(max-width: 767px) and (min-height: 600px) and (max-height: 740px)` | Tighter; the ticket hides its item list |

On phones each place has its own frame: airport a plane window (radius 96px, 9px #fff4ec); bank a brass arch (7px #d9a441, no bottom edge); office a full-width picture with chat bubbles below; clinic a curved bottom edge; cafe a striped awning. The picture shrinks to fit, never the button.

## 6. Scroll timeline

One passive `scroll` listener asks for one `requestAnimationFrame`. Everything written is `transform`, `opacity` or `visibility`. Native scrolling only: no wheel handling, no snapping.

- `cuts[i]`: the scroll position where place i reaches the stage.
- `p = clamp((y - cuts[i]) / (cuts[i+1] - cuts[i]))`: progress in the current place.
- `reach = 0.36 * screen`, where `screen = passing.offsetHeight + header`. Do not use `innerHeight`; it jumps when a phone hides its toolbar.
- `q = (y - cuts[i+1] + reach) / (2 * reach)`: progress of one change. **The place switches at q = 0.5, when the object covers the whole stage.**

Helpers: `part(p,a,b) = clamp((p-a)/(b-a))`, `mix(a,b,t)`, `ease(t) = t*t*(3-2t)`, `back(t) = 1 + 2.2(t-1)^3 + 1.2(t-1)^2`.

### Camera, from p = 0 to p = 1 (linear, follows the scroll)

| Place | back | cast | front |
| --- | --- | --- | --- |
| travel | x .9% to -.9%, scale 1.03 | x 2.2% to -2.2%, 1.03 | x 7% to -7%, 1.06 |
| banking | scale 1.01 to 1.05 | 1.01 to 1.085 | 1.02 to 1.26 |
| office | y -1.6% to 1.6%, scale 1.04 | y 1.4% to -.4%, 1.04 | y 12% to -3%, 1.04 |
| health | x -.7% to .7%, scale 1.025 | x -1.7% to 1.7%, 1.025 | x -6% to 6%, 1.05 |
| fnb | scale 1.06 to 1.01 | 1.11 to 1.01 | 1.34 to 1.02 |

### One motion per place

| Place | Range of p | Motion |
| --- | --- | --- |
| travel | .12 to .42 | `t = part(p) * (letters + 9)`. Letter i: `k = clamp((t-i)/9)`, `scaleY(.04 + .96 * abs(cos((1-k) * PI * 1.5)))`, opacity 1 once k > 0. Origin top |
| banking | .24 to .50 | Two opposite slides, eased: `.ink` x (t-1)*100%, its svg x (1-t)*100%. This wipes without `clip-path` |
| office | .14, .25, .36, each .10 long | Bubble `scale(back(t))`, origin 50% 118%, opacity 0 until it starts. On wide screens the bubble box takes the same transform as `cast` |
| health | .20 to .50 | Marker x = n * 100% of one cell, counted from the "1" cell. n eases from 0 to 6 (the "7") over the first 70%, then back to 5 (the "6") |
| fnb | .10 to .44 | Ticket y -104% to 0 in 7 steps, `(floor(7t) + ease(min(1, frac(7t) * 1.8))) / 7` |

Everything is finished by p = .5, so each place holds still while it is read. Rain is two repeating `Element.animate` loops (620ms over 210px, 700ms over 150px), paused by an `IntersectionObserver` when out of view. They are the only things that move without scrolling.

The clinic marker's CSS resting value is `translate3d(500%, 0, 0)`, also the "6", so the reading version is right without the driver.

### Changes of place

| Change | What passes | Motion over q |
| --- | --- | --- |
| Garden to airport | Yellow bus with Milo on board | x -busWidth to stage width, 3px rattle `sin(q * 34) * 3` |
| Airport to bank | Day clouds, with a jet over them | Cloud bank y: stage height to -top (q 0 to .5), then -top to -bank height. Jet over q .12 to .92: x from -1.1 jet widths to 1.05 stage widths, y from 72% to -12% of the stage, turning from -2 to -7deg |
| Bank to office | Lift doors | Close over q 0 to .42, hold, open over .58 to 1, eased |
| Office to clinic | Mint curtain | x from stage width to -145% |
| Clinic to cafe | Umbrella | Grows `mix(.02, 1, open^2.2)` with open = part(q, 0, .46); leaves upward over q .54 to 1; turns 150deg in total |
| Cafe to night garden | Night clouds | Same as the day clouds, fill #7660b0 |

Sizes: bus height `max(stage * 1.27, 57vw)`, ratio 2.0833; umbrella square, `(100vw + stage) * .98`; curtain 145% x 102%; doors 50.1% wide each; jet `clamp(300px, 46vw, 760px)`. The cloud bank is one strip repeated: top edge, three masked rows inside a one-screen middle, and a flipped strip at the end.

### Smoothness rules (each one fixed a measured stall)

1. `warm(i)`: on entering place i, set `loading = "eager"` and call `decode()` on the pictures of places i to i+2 and on the objects between them. Skip pictures hidden by the current layout.
2. `is-next`: the next place stays painted under the current one (z 0 under 1). Only places further away are `is-off` (opacity 0).
3. Parked objects: for raw q between -1.2 and 0 the coming object is already visible just off stage, so the browser has painted it. The umbrella parks below the stage at full size.
4. Window glow is a radial gradient, not `box-shadow`. Ten large blurs cost about 100ms on first paint.
5. Skip a transition whose q has not changed since the last frame.

## 7. Day line and focus

Seven plain links in `<nav aria-label="Các nơi trong câu chuyện">`. A sun slides along a rail and becomes a moon at the cafe (`part(at, 4.2, 5)`).

- Wide: a 60px bar, `min(58rem, 100% - 48px)`, 14px above the bottom edge. Every label is shown.
- Phones: full width, 58px, and only the current label is shown. The others stay real links whose text has `font-size: 0`. Give all seven an `aria-label` with the same words, which the prototype does not have yet. Its height includes `100lvh - 100svh`, so no gap opens when the browser toolbar slides away.
- The current link has `aria-current="true"`. After the story ends the bar gets `is-done` and hides, so it never covers the rest of the page.
- `.way` needs `overflow: clip`; the sun's box is a full bar wide and would widen the page on phones.
- Links jump to `.stop`, at 62svh inside each place, where the English line is complete.
- Focus: tabbing to a control in another place scrolls that place on stage. Do it one frame after `focusin`, or the browser's own scroll wins. Not applied to the closing scene, which scrolls normally.

## 8. Dark mode, reduced motion, accessibility

**Dark.** The day keeps its own light; a pink morning stays pink. Pictures get a #140f24 veil at 16%, the day line turns #2b2019 with #fff5ea text, and the moon turns #cdd4ff. The night garden is the same in both.

**Reading version** (reduced motion, or a window under 600px tall). No sticky, passing objects, day line or driver. Every place is a normal section in the same order with everything at rest: letters shown, form signed, bubbles open, marker on six, ticket printed. That is simply the CSS without the live block, so server HTML must already be in this state. Smooth scrolling is off. Switching the setting while the page is open must re-run set-up; the prototype just reloads.

**Accessibility**
- Text is HTML. Pictures are decorative, with `alt=""` inside `aria-hidden` boxes.
- English lines have `lang="en"`.
- The split board sentence: keep the full sentence in an `sr-only` span and mark the letters `aria-hidden`. The prototype uses `aria-label` on a `<p>`, which some screen readers ignore, so do not copy that part.
- Headings: one h2 for the story, h3 per place. Each article is named by its h3.
- "Nghe" needs a name with context, for example `aria-label="Nghe câu: I'd like to check in…"`. Use `speak` and `canSpeak` from `src/lib/speech.ts`, hide the button when `canSpeak()` is false, and call `stopSpeaking` on unmount.
- Focus ring: 3px, 3px offset. Targets are at least 44px tall.

## 9. Course page header, `/learn/$trackId`

The header shows the same place the visitor just saw, held still. No WebGL, no scroll effects.

**Where.** Full width of the content column, above the existing grid: "Tất cả khóa học" link first, then the header, then the grid. Move out of the aside: the coloured panel, h1, subtitle, `IslandCanvas` and the main button. Everything else in the aside stays (description, levels, audience, IELTS button, progress ring, follow, study kit, Rush, unit list). `TRACK_ART[].panel` is still used by the lesson list.

**Main button**
- Guest: "Đăng ký để bắt đầu học", to `/auth` with `mode: "signup"` and the redirect that is there now.
- Signed in with a next lesson: "Bắt đầu: {titleVi}" or "Học tiếp: {titleVi}", to `/talk/$lessonId`. Let it wrap onto two lines.
- Course finished: "Đi tiếp: {titleVi}" with the next lesson of the learner's path, or "Chọn hướng đi tiếp" to `/learn` when the path is finished too.

**Layout.** Wrap it in `.place-head-box { container: head / inline-size }`. It must be a container query: at 1024px with the sidebar open the column is only 700px, and a window query put the words over the pets.
- Column 820px and up: at least 452px tall, radius 28px, picture behind, copy on the left 46%. The bank uses `.flip`, copy on the right. A one-sided veil calms the wall behind the words.
- Below 820px: framed `tall.webp` on top, `min(74cqw, 420px)` tall, then the copy on the place's own colour. The main button comes right after the title, before the English line and "Nghe", so it is above the tab bar when the page opens at 375x812 and 390x844. The airport picture starts just above the sign, so the sign is whole at every width.
- Below 640px window width: square corners, edge to edge, with `-mx-4 -mt-4` on the wrapper. Do not use `.bleed`; its 50vw maths breaks beside the sidebar.
- Render both pictures with `loading="lazy"` and hide one with CSS. The hidden one is not downloaded. The visible one is above the fold, so preload it or accept a short delay.

Titles and subtitles come from the curriculum. The lines are taken from its lessons.

| Course | Place | Ink / ground / veil | Line and object | Frame below 820px |
| --- | --- | --- | --- | --- |
| core | Sunny street stall | #4a1f0c / #ffd9a0 / #ffe3b4c7 | "Good morning, Linh! How are you?" on a green shop sign hung on two cords | Open window with green shutters |
| pronunciation | Recording studio | #ffe9dc / #3b1431 / #35122da6 | "I **need** a **cup** of **hot tea**." with stressed words at 36px in #ffd35c | Round ring light, 300px |
| ielts | Library in the evening | #fff0d6 / #2c1a10 / #24160ed1 | "I'm really into photography these days." on a ruled cue card, -1deg | Double bookplate border, 8px #d9a96a |
| travel | Airport | #242350 / #fbd9cd / #ffeadfb8 | "I'd like to check in for my flight to London." on the departure board | Plane window |
| fnb | Cafe | #fff2dd / #3a1711 / #2c1118b3 | "Hi, can I get an iced latte and a grilled steak sandwich, please?" on the ticket | Striped awning |
| office | Meeting room | #14305e / #cfe8fb / #dcefffa6 | "Can I add something?" in Milo's blue bubble | None, edge to edge |
| tech | Night desk | #eaf0ff / #141a4a / #11163f99 | "I'm blocked by the API issue." on a task card with a "Blocked" tag | Monitor bezel, 10px #2b3478 |
| sales | Coral boutique | #571a18 / #ffc4b0 / #ffd3c1a6 | "I'm looking for a gift for my sister, maybe a small bag." on a price tag | Display niche, 9px #fff0df |
| banking | Bank hall | #143c31 / #f3ecdc / #f3ecdc99 | "I'd like to open a bank account." on the form, -1.2deg | Brass arch |
| health | Clinic | #0c4a45 / #c9efe2 / #d6f4eaa6 | "On a scale of one to ten, how bad is the pain?" with the scale, 6 marked | Curved bottom edge |

`scene.webp` is anchored at `--y: 88%` (travel 78%, so its sign stays in view). Vietnamese lines are in `HEADS` in the prototype. A track without a place should fall back to the current card.

## 10. Files and weight

All ten courses have `scene.webp` (1600x900), `tall.webp` (880x1100) and `thumb.webp` (360x450). KB:

| Course | back | cast | front | scene | tall | thumb |
| --- | --- | --- | --- | --- | --- | --- |
| travel | 67 | 54 | 5 | 56 | 32 | 9 |
| banking | 61 | 52 | 7 | 56 | 37 | 12 |
| office | 45 | 55 | 2 | 55 | 32 | 10 |
| health | 33 | 55 | 2 | 35 | 33 | 10 |
| fnb | 82 | 69 | 2 | 73 | 40 | 10 |
| core | | | | 76 | 40 | 13 |
| pronunciation | | | | 64 | 43 | 12 |
| ielts | | | | 89 | 52 | 17 |
| tech | | | | 62 | 32 | 10 |
| sales | | | | 56 | 36 | 12 |

`passing/`: bus 1900x912 (47), jet 760x380 (15), lift 900x1049 (19, mirrored for the right door), curtain 1400x980 (13), umbrella 1200x1200 (45), clouds-day 1600x560 (43), clouds-night (81).

`garden/night.webp` (111): a lighter copy of the night garden for the closing scene only. The veil hides its upper half, so that part is blurred. Do not use it anywhere else.

Total if the whole story is scrolled: **about 1,080 KB on wide screens, 660 KB on phones** (limit 1.2 MB). `garden/day.webp` (310 KB) is not counted because the hero has already loaded it. The largest single file is 89 KB.

## 11. Porting notes

1. **Tailwind's reset sets `img { max-width: 100%; height: auto }`.** Add `.story img, .place-head img { max-width: none }`. Without it the cloud rows shrink and the change of place shows through.
2. Class names in the prototype are short (`.board`, `.sign`, `.home`). Nest everything under `.story` or `.place-head` so nothing leaks, and keep the rule order.
3. Mock-only parts to leave out: `.bar`, `.around`, the `@font-face` rules, body colours, the `:focus-visible` rule and the reload on change.
4. Full width: only `margin-inline: calc(50% - 50vw)` on `.story`, not `.bleed`, which adds padding. The public shell already has `overflow-x-clip`, which keeps sticky working. Do not put `overflow: hidden` on any ancestor.
5. Render the markup once and let the driver write to refs in an effect. No React state on scroll. Do not manage `is-off`, `is-next` or `aria-current` in JSX, or a re-render will undo the driver.
6. Clean up on unmount: scroll listener, `ResizeObserver`, `IntersectionObserver`, animations, pending frame, `matchMedia` listeners, speech.
7. Course links are `<Link to="/learn/$trackId">`. Day line links are plain `<a href="#noi-…">`. Check them with the router's `scrollRestoration`; the prototype has no router.
8. No canvas and no new packages. The hero's canvas already pauses when it is off screen.
9. Test sideways overflow on phones with `scrollWidth <= screen.width`. Do not compare with `innerWidth`; it grows with the page and hides the fault.

**Acceptance.** At 1440x900, 1366x768, 1024x768, 820x1180, 375x812 and 360x640: no button under the day line at p .34, .5 and .66; full cover at q = .5 for all six changes; no sideways overflow; Tab always lands on something visible; the reading version is complete.

## 12. Rendering the pictures again

`docs/design/render/` holds a small path tracer that runs in headless Chrome, and the scene files. It imports the app's own pet models from `src/`, so the pets always match the dashboard.

```
python docs/design/render/bake.py                 # everything, about 20 minutes on an RTX 3050 Ti
python docs/design/render/bake.py health/wide     # one item: <course>/wide, <course>/tall, office/head, fnb/head, passing/bus, garden/night
```

It needs Chrome, a GPU, `esbuild` from this repo, and Python with numpy, opencv-python and Pillow. Edit `scenes/<course>.js` to change a place and `kit.js` for shared furniture. The outside view and the clouds are cut from the existing garden painting by `valley.py` and `clouds.py`.

## 13. Checked, and not checked

Checked in headless Chrome on the design PC, using the prototypes:
- Buttons clear of the day line at ten sizes, repeated at six after the last change.
- Day line clicks, Tab and Shift+Tab, sideways overflow, the reading version, dark mode.
- Contrast measured on rendered pixels: lowest 4.5:1 at rest. It is 4.1:1 for a moment on the "6" while the marker slides over it.
- Frame times at about 1300 px/s, first pass: median 6.9ms, 95% under about 9ms, with 8 to 13 frames over 33ms and a worst single frame near 150ms on arrival. No slow frames on the second pass.

Not checked:
- Real phones, Safari or Firefox. Test an iPhone before release, above all the browser toolbar, the cloud masks and `translate`/`scale` as separate properties.
- Screen readers.
- The story inside the real app: router, hydration, the visible scrollbar on Windows. (Done since, see section 14.)
- Contrast was not measured again after the header moved to a container query. Its colours did not change, and stacked copy sits on flat colour.

## 14. As built

**Files**
- `src/components/home/`: `StoryScroll.tsx` (markup), `story.ts` (texts), `story-motion.ts` (timeline maths, no DOM), `story-driver.ts` (writes to the nodes), `story.css`.
- `src/components/learn/`: `PlaceHead.tsx`, `place-lines.ts`, `place-head.css`, and `HearButton.tsx`, which the story uses too.
- Both CSS files are imported at the top of `src/styles.css`, so they are there at first paint. They are unlayered and therefore win over Tailwind.
- The island code is gone: `CourseWorld.tsx`, `islandScene.ts`, `courseModels.ts` and the island canvases in `WorldCanvas.tsx`.
- `.brand-cta` has the darker gradient everywhere, not only here.

**Story**
- The live version is one media query, `(prefers-reduced-motion: no-preference) and (min-height: 600px)`, in the CSS and in the driver. The server sends the reading markup and the CSS stages it, so nothing jumps at hydration.
- The home page now sends the landing page from the server. A small inline script swaps it for the dashboard skeleton when the browser holds a session, so members do not see the landing page flash by.
- Day line links scroll and move focus to the heading of the place, but leave no hash in the URL. With a hash, browser Back returned to the wrong place.
- Tabbing brings a place on stage only for `:focus-visible`, so a mouse click on "Nghe" does not move the page.
- Turning a phone, resizing the window's width or switching reduced motion keeps the reader in the same place.
- The driver also watches the size of `body`: the lesson demo above the story changes height and moves every place.
- Pictures load two places ahead, but nothing is fetched until the visitor scrolls near the story. The closing scene is painted one place earlier than the others, because ten windows at once cost a slow frame at the cafe.
- The rain is a small bitmap tile instead of an SVG.
- The Sona Rush banner below the story uses `public/rush/horizon.webp`, a bitmap of `horizon.svg`. Drawing the SVG caused the slowest frames on the page. The game and the dashboard still use the SVG.

**Course header**
- On phones the wrapper has `-mx-4` only. `-mt-4` would cover the "Tất cả khóa học" link above it.
- The right column of the grid is `minmax(0, 1fr)`. With `1fr` the lesson cards made the header wider than the page at 1024px with the sidebar open.
- `tall.webp` is preloaded up to 867px wide and `scene.webp` from 1140px. Between them the picture depends on the sidebar, so it is not preloaded.

**Checked in the app** (headless Chrome, production build)
- All of the acceptance list in section 11, at all six sizes. Smallest gap between a button and the day line: 22px, at 360x640.
- Router clicks, Back, reload, Tab and Shift+Tab, dark mode, reduced motion, turning the screen, all ten headers signed in and signed out, no hydration errors.
- Real wheel at about 1270 px/s: median 6.9ms and 95% under 7ms. On a first visit, while the graphics card prepares the pictures, the slowest single frame was between 63 and 146ms depending on the run. Later passes had 0 to 4 frames over 33ms.

**Still not checked:** real phones, Safari, Firefox, screen readers, and contrast in the course headers after the move to a container query.
