---
title: "A Christmas greeting badge with no image files: CustomPainter on a narrow header"
description: Bible & Praise 1.6.7 added a Christmas and New Year greeting badge next to the home title. The animation is drawn with CustomPainter instead of image files, and on phones with only 70–90 dp to spare, the badge alternates between the picture and a two-line message.
date: 2026-12-08
category: flutter
project: bible-praise
order: 24
draft: false
---

## Introduction

Bible & Praise 1.6.7 added a small seasonal greeting badge next to the **Bible & Praise** title on the home screen. In December, the star of Bethlehem flies across a night sky and shines on baby Jesus in the manger; after Christmas it changes to small fireworks and a New Year greeting.

It looked like a quick decoration, but a few things had to be decided:

- How to decide the season, without editing the code every year
- How to add the art without making the app any bigger
- What to show on phones, where the title leaves only 70–90 dp
- What people who turned animations off, or who use a screen reader, should get

## 1. Deciding the season from one date

The badge has three looks depending on the date, and outside those dates it isn't drawn at all.

| Dates | Picture | Text | Tap to see |
|---|---|---|---|
| Dec 1 – 25 | Nativity (star and manger) | Merry Christmas · Joy to the World (Korean) | Luke 2:11 |
| Dec 26 – 31 | Fireworks | Happy New Year (next year) · Thank you for this year | Numbers 6:24 |
| Jan 1 – 15 | Fireworks | Happy New Year (this year) · New Year wishes | Numbers 6:24 |

The decision lives in one pure function that takes a date and returns the season. Because the year is **computed from the date** instead of written into the code, it keeps working next December.

```dart
SeasonInfo? seasonFor(DateTime date) {
  final m = date.month;
  final d = date.day;
  if (m == 12 && d <= 25) {
    return SeasonInfo(kind: SeasonKind.christmas, newYear: date.year + 1, ...);
  }
  if (m == 12) {
    final y = date.year + 1;                 // late December: the coming year
    return SeasonInfo(kind: SeasonKind.yearEnd, newYear: y,
        messages: ['Happy New Year $y', ...], ...);
  }
  if (m == 1 && d <= 15) {
    final y = date.year;                     // January: this year
    return SeasonInfo(kind: SeasonKind.newYear, newYear: y, ...);
  }
  return null;                               // no badge otherwise
}
```

The widget also accepts a test date (`now`), so the tests just **change the date**. The boundaries are where mistakes hide, so the tests use **the moments right on either side of them**: 11:59 pm on December 25 and December 26, 11:59 pm on December 31 and January 1, 11:59 pm on January 15 and January 16, and November 30. In particular, they check that late December greets the coming year and January greets the current one.

## 2. Drawing with CustomPainter, no image files

Bible & Praise is already over 300 MB because of its hymn scores, and version 1.6.3 worked hard to shrink it. I didn't want a seasonal decoration to add images or Lottie files back.

So everything is drawn with `CustomPainter`:

- `_TwinklePainter`: small stars twinkling at different rhythms across the badge
- `_NativityPainter`: the star flying in, a beam of light, a halo around baby Jesus
- `_FireworksPainter`: small fireworks for New Year

The nativity scene runs on two controllers: **a one-time intro** (`_intro`, 2.4 s) and **a repeating twinkle** (`_loop`, 2.8 s). The intro's progress `t` (0–1) is split into stages that are chained together:

```dart
// 1) Star travel (0 – 0.55): a curve from the top right to above the manger
final travel = Curves.easeOutCubic.transform((t / 0.55).clamp(0.0, 1.0));
final starPos = Offset.lerp(starStart, starEnd, travel)! +
    Offset(0, -4 * math.sin(travel * math.pi));   // a slight upward arc

// 2) Beam (0.5 – 0.8): a fan of light from the star down to the manger
final beam = ((t - 0.5) / 0.3).clamp(0.0, 1.0);
```

Adding `sin(travel × π)` is zero at both ends and largest in the middle, so the star flies in on **a gentle arc** rather than a straight line. The stages overlap a little (travel 0–0.55, beam 0.5–0.8) so the scene flows without a pause.

Each painter is tied straight to the animations with `super(repaint: Listenable.merge([intro, loop]))`. That way, each frame **only repaints the picture** instead of rebuilding widgets with `setState`. The whole badge sits in a `RepaintBoundary`, so the twinkling doesn't repaint the rest of the home screen.

## 3. Only 70–90 dp on a phone

The first version put a one-line message next to the picture. It looked good on a tablet, but on a typical 360–412 dp phone, once the title and icon buttons take their share, **only 70–90 dp are left** for the badge. Squeezing the text in made it too small to read.

So the badge **measures the text** and picks one of two layouts:

```dart
/// Width needed to show the messages on one line
double _fullWidth(SeasonInfo s, TextScaler scaler) {
  var longest = 0.0;
  for (final m in s.messages) {
    final tp = TextPainter(
      text: TextSpan(text: m, style: _textStyle),
      textDirection: TextDirection.ltr,
      textScaler: scaler,
      maxLines: 1,
    )..layout();
    longest = math.max(longest, tp.width);
    tp.dispose();
  }
  return 4 + 40 + 4 + longest + 12;   // padding + picture + gap + text + padding
}
```

If the space `LayoutBuilder` reports (`constraints.maxWidth`) is smaller than that, the badge switches to the compact layout:

| Screen | Layout |
|---|---|
| Wide (tablets) | Picture + one-line message; only the message changes every 3.5 s |
| Narrow (most phones) | Picture → two-line message → picture → the other message… every 3.5 s |

In the compact layout, the intro replays every time the picture comes back, so **the star flies in again each time**. Changes use `AnimatedSwitcher` to fade in while sliding up slightly.

> The measurement must include the user's text-size setting (`TextScaler`): someone using large text should switch to the compact layout sooner on the same phone. To keep the badge from pushing the title around, the scale is capped at 1.2×.

### Where to break the line

Left to automatic wrapping, Korean text can break in the middle of a phrase and leave a single syllable on the second line. So the badge breaks it itself, at **the space closest to the middle**:

```dart
String twoLines(String m) {
  final mid = m.length / 2;
  int? best;
  for (var i = 0; i < m.length; i++) {
    if (m[i] != ' ') continue;
    if (best == null || (i - mid).abs() <= (best - mid).abs()) best = i;
  }
  if (best == null) return m;
  return '${m.substring(0, best)}\n${m.substring(best + 1)}';
}
```

“Happy New Year 2027” becomes “Happy New / Year 2027”, and the Korean Christmas line splits into two even halves at a word boundary. Lines of similar length let the text be as large as possible in the same width. In case it still doesn't fit, a `FittedBox(fit: BoxFit.scaleDown)` lets it shrink a little instead of overflowing.

## 4. Reduced motion and screen readers

- If the device has **animations turned off**, `MediaQuery.maybeDisableAnimationsOf` catches it and the badge shows **a still picture** with the star already above the manger. The messages still change.
- Screen readers get `Semantics(label: ..., button: true)`, so they read **the greeting** instead of the drawing and announce that it can be tapped.
- Tapping the badge shows the greeting and the Bible verse in a `SnackBar` for five seconds.

## 5. Tests

Eight new tests brought the total to 49 passing:

- Three for season detection (the year for Christmas, year-end and New Year)
- Nothing outside the season
- Splitting into two lines
- Messages alternating, and the verse appearing on tap
- The New Year badge, and an empty widget outside the season
- **On a phone-width screen, the picture and message alternate without overflowing**

The last test fixes the screen to phone width and advances time 3.5 seconds at a time, checking both that the picture and message alternate and that there's no overflow error. After that, on an Android emulator set to December 6, I checked the star flying in over the manger, the message changes, dark mode and the verse by eye.

## Takeaways

- Splitting seasonal logic into **a pure function that takes a date** makes it easy to test and means no yearly edits.
- For a small decoration, `CustomPainter` costs no app size and makes colors and sizes easy to change. Tying it to the animation with `repaint:` means no widget rebuilds.
- In a tight space, **taking turns** reads better than shrinking the text. Make that call by measuring the real width with `TextPainter`, not by guessing.
- Choosing the line break yourself goes a long way toward making Korean text look natural.
