# -*- coding: utf-8 -*-
"""Figure 2 (methodological workflow) and Figure S1 (conversion years compared).

Generates  figures/figure-2-workflow, figures/figure-S1-conversion-years (PNG)
Reads      data/v3/csv-annual-burned-4origens-*.csv (GEE script 45), only for the areas in Figure S1b
Paper      Sections 2.2 and 2.3

Both are diagrams drawn from code; only the areas of Figure S1b come from the data.
"""
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.colors import LinearSegmentedColormap
from matplotlib.patches import Circle, FancyArrowPatch, FancyBboxPatch, Polygon, Rectangle, RegularPolygon

from figure_style import COLOR, NFFC_COLORS, PT, STYLE, WIDTH, save_article_figure

plt.rcParams.update({'mathtext.fontset': 'dejavusans'})
NAT, PAST, AGRI, INK, GREY = COLOR['native'], COLOR['pasture'], COLOR['agriculture'], COLOR['ink'], '#6b6b6b'
EARLY, POST, MID, OUT = COLOR['earlier'], '#5f84a2', COLOR['year0'], '#b3261e'     # earlier years, after, conversion year (same grey as in Figures 4 and 5), not observed

# ------------------------------------------------ Figure 2: workflow
# Same content and order of the author's own diagram, in the width of a journal page (190 mm): inputs on top, steps 2 and 3
# side by side. Short labels only: the details are in the Methods text. Coordinates in a 1540 x 1172 canvas, y downwards; 20 units of letter size are 7 pt in print.
TEXT = STYLE['weight']['text']                                      # semi-bold, as in the other figures
LINE, MUTED, ARROW = '#e0dccb', '#2e2e2a', '#55554f'
TYPES = [('Forest', '#1f8d49', 'white'), ('Savanna', '#7dc975', INK), ('Grassland', '#d6bc74', INK), ('Wetlands', '#519799', 'white')]
CW, CH = 1540, 1172
fig = plt.figure(figsize=(WIDTH, WIDTH * CH / CW))
ax = fig.add_axes([0, 0, 1, 1])
ax.set_xlim(0, CW)
ax.set_ylim(CH, 0)
ax.axis('off')


def txt(x, y, s, size=18, color=INK, weight=TEXT, ha='left', **kw):
    size = {17: 20, 18: 20, 19: 20.5, 20: 21.5}.get(size, size)
    return ax.text(x, y, s, fontsize=size * 540 / CW, color=color, weight=weight, ha=ha, va=kw.pop('va', 'center'), **kw)


def box(x0, y0, x1, y1, fc='white', ec=LINE, r=18, lw=.75, **kw):
    ax.add_patch(FancyBboxPatch((x0, y0), x1 - x0, y1 - y0, boxstyle=f'round,pad=0,rounding_size={r}', fc=fc, ec=ec, lw=lw, **kw))


def line(xs, ys, color=ARROW, lw=.8, **kw):
    ax.plot(xs, ys, color=color, lw=lw, solid_capstyle='butt', **kw)


def arrow(p, q):
    ax.add_patch(FancyArrowPatch(p, q, arrowstyle='-|>', mutation_scale=6, lw=.9, color=ARROW, shrinkA=0, shrinkB=0))


def head(n, x0, x1, y, t):
    box(x0, y, x1, y + 54, r=26)
    ax.add_patch(Circle((x0 + 29, y + 27), 21, fc='#8b8578', ec='none'))
    txt(x0 + 29, y + 26.5, str(n), 21, 'white', 'bold', 'center')
    txt(x0 + 62, y + 27, t, PT['panelTitle'] / 540 * CW, weight='bold')


def sub(x, x1, y, title, ref=''):
    txt(x, y, title, 20, weight='bold')
    txt(x1, y, ref, 17, MUTED, ha='right')


def step(y, t, years=''):
    """One short line of an analytical step, with its conversion years in a label on the right."""
    txt(b0, y, t, 18)
    if years:
        label = txt(b1 - 11, y, years, 17, ha='right')
        w = label.get_window_extent(fig.canvas.get_renderer()).width / fig.bbox.width * CW + 22
        box(b1 - w, y - 16, b1, y + 16, '#f1efe6', 'none', 14)


# 1. inputs
head(1, 14, 1526, 8, 'Input datasets and study area')
box(14, 72, 1526, 276)
for a, b in [(26, 318), (330, 910), (922, 1514)]:
    box(a, 84, b, 264)
txt(172, 134, 'Study area', 18, MUTED, TEXT, 'center')
txt(172, 172, 'Cerrado, Brazil', 20, ha='center')
txt(172, 210, '1985 to 2025', 18, MUTED, ha='center')
rng = np.random.default_rng(7)
LULC = ['#1f8d49', '#7dc975', '#d6bc74', '#519799', AGRI, PAST]


def stack(x, y, cells):
    """Three map layers in perspective; the top one shows 8 x 5 pixels."""
    P = lambda u, v, dy: (x + 150 * u + 44 * (1 - v), y + 60 * v + dy)
    for dy, fc in [(64, '#e4e6e9'), (32, '#f3f5f6'), (0, 'white')]:
        ax.add_patch(Polygon([P(0, 0, dy), P(1, 0, dy), P(1, 1, dy), P(0, 1, dy)], closed=True, fc=fc, ec=INK, lw=.8))
    for r in range(5):
        for c in range(8):
            ax.add_patch(Polygon([P(c / 8, r / 5, 0), P((c + 1) / 8, r / 5, 0), P((c + 1) / 8, (r + 1) / 5, 0), P(c / 8, (r + 1) / 5, 0)], closed=True, fc=cells[r][c], ec='white', lw=.4))
    ax.add_patch(Polygon([P(0, 0, 0), P(1, 0, 0), P(1, 1, 0), P(0, 1, 0)], closed=True, fc='none', ec=INK, lw=.8))


stack(346, 112, [[LULC[k] for k in rng.choice(6, 8, p=[.2, .28, .14, .08, .15, .15])] for _ in range(5)])
FIRE = {(0, 0), (0, 4), (0, 5), (1, 2), (2, 1), (2, 2), (2, 3), (3, 1), (3, 2), (2, 6), (3, 5), (3, 6), (4, 5), (4, 6), (3, 7)}
stack(938, 112, [['#dc2626' if (r, c) in FIRE else '#eceef1' for c in range(8)] for r in range(5)])
for x, rows in [(560, ['MapBiomas Land Cover', 'and Land Use, Collection 11', 'Annual maps, 30 m']), (1152, ['MapBiomas Fire,', 'Collection 5.1', 'Annual and monthly burned', 'area, 30 m'])]:
    for k, t in enumerate(rows):
        txt(x, 174 + (k - (len(rows) - 1) / 2) * 30, t, 19 if k < 2 else 18, INK if k < 2 else MUTED, TEXT)
arrow((388, 278), (388, 304))

# 2a. time relative to conversion, drawn to scale
L0, L1, R0, R1, TOP, END = 14, 752, 790, 1526, 306, 1160
head(2, L0, L1, TOP, 'Temporal alignment and variable definition')
box(L0, TOP + 64, L1, END)
head(3, R0, R1, TOP, 'Analytical steps')
box(R0, TOP + 64, R1, END)
arrow((754, 740), (788, 740))
a0, a1 = L0 + 16, L1 - 14
sub(a0, a1, 396, '(a) Time relative to conversion', 'Figure S1')
X = lambda t: 47 + (t + 15) * 32.4
line([X(0)] * 2, [456, 650], MID, 1.6)
box(X(0) - 136, 416, X(0) + 136, 456, MID, 'none')
txt(X(0), 436, 'Conversion year, t = 0', 18, INK, TEXT, 'center')
txt(a0, 484, 'Land cover', 18, MUTED, TEXT)
txt(a0, 572, 'Fire analysis windows', 18, MUTED, TEXT)
box(X(-15.5), 502, X(-.5), 548, NAT, 'none', 14)
txt((X(-15.5) + X(-.5)) / 2, 525, 'Native vegetation', 18, 'white', TEXT, 'center')
for y, fc, t in [(499, PAST, 'Pasture'), (526, AGRI, 'Agriculture')]:
    box(X(.5), y, X(5.5), y + 25, fc, 'none', 8)
    txt(X(3), y + 12.5, t, 17, INK, TEXT, 'center')
for a, b, fc, t in [(-15, -6, EARLY, 'Earlier years'), (-5, -1, NAT, 'Before'), (1, 5, POST, 'After')]:
    box(X(a - .5) + 3, 592, X(b + .5) - 3, 634, fc, 'none', 14)
    txt((X(a) + X(b)) / 2, 613, t, 18, INK if a == -15 else 'white', TEXT, 'center')
line([X(-15), X(-10.7)], [650, 650], INK)      # broken axis: t = -31 to -6 is not to scale
line([X(-10.3), X(5)], [650, 650], INK)
for t in (-10.7, -10.3):
    line([X(t) - 5, X(t) + 5], [660, 640], INK, 1.1)
for t in (-15, -6, -5, -1, 0, 1, 5):  # schematic: the first tick stands for t = -31, first relative year shown in the trajectories
    line([X(t)] * 2, [650, 659], INK)
    side = {-6: ('right', 9), -5: ('left', -9), -1: ('right', 9), 1: ('left', -9)}.get(t, ('center', 0))      # neighbouring labels move apart
    txt(X(t) + side[1], 676, ('+' if t > 0 else '−' if t < 0 else '') + str(31 if t == -15 else abs(t)), 17, weight=TEXT, ha=side[0])
txt((a0 + a1) / 2, 706, 'Relative year (t = calendar year − conversion year)', 18, INK, TEXT, 'center')
txt(a0, 744, 'Conversion: native vegetation to pasture or agriculture', 18, MUTED)
line([a0, a1], [772, 772], LINE)

# 2b. trajectories and levels of analysis
sub(a0, a1, 800, '(b) Conversion trajectories and levels of analysis', 'Table S1')
for x, t in [(366, 'By native vegetation type'), (657, 'Destination')]:
    txt(x, 842, t, 18, MUTED, TEXT, 'center')
Y = [888 + 64 * k for k in range(4)]
box(a0, Y[0] - 26, 182, Y[3] + 26, NAT, 'none', 16)
txt(106, 962, 'All native\nvegetation', 20, 'white', TEXT, 'center', linespacing=1.15)
txt(106, 1026, '(sum of the\nfour types)', 17, 'white', ha='center', linespacing=1.15)
line([182, 214], [984, 984])
line([214, 214], [Y[0], Y[3]])
line([524, 524], [Y[0], Y[3]])
for (t, fc, tc), y in zip(TYPES, Y):
    arrow((214, y), (242, y))
    box(244, y - 26, 488, y + 26, fc, 'none', 14)
    txt(366, y, t, 19, tc, TEXT, 'center')
    line([488, 524], [y, y])
for y0, fc, t, extra in [(892, PAST, 'Pasture', ''), (992, AGRI, 'Agriculture', 'temporary and\nperennial crops')]:
    h = 100 if extra else 72
    arrow((524, y0 + h / 2), (558, y0 + h / 2))
    box(560, y0, a1 + 5, y0 + h, fc, 'none', 16)
    txt(654, y0 + (26 if extra else h / 2), t, 20, ha='center')
    txt(654, y0 + 66, extra, 17, ha='center', linespacing=1.1)
line([106, 106, 524, 524], [1106, 1124, 1124, 1080], ls=(0, (4, 3)))
txt(315, 1140, 'all native vegetation', 17, MUTED, ha='center', style='italic')

# 3. analyses
b0, b1 = R0 + 16, R1 - 14
sub(b0, b1, 396, '(a) Conversion year', 'Table S2, Figures 3 and S3')
step(428, 'Converted and burned area, trends', '1986–2025 (n = 40)')
line([b0, b1], [456, 456], LINE)
sub(b0, b1, 484, '(b) Before and after conversion', 'Figures 4–6, S4; Tables S3, S4')
step(516, 'Burned area (% of converted area)', '1990–2020 (n = 31)')
for x0, x1, fc, tc, t in [(b0, b0 + 166, EARLY, INK, 'Earlier years'), (b0 + 192, b0 + 286, NAT, 'white', 'Before'), (b0 + 312, b0 + 392, POST, 'white', 'After')]:
    box(x0, 538, x1, 572, fc, 'none', 12)
    txt((x0 + x1) / 2, 555, t, 17, tc, TEXT, 'center')
arrow((b0 + 167, 555), (b0 + 191, 555))
arrow((b0 + 287, 555), (b0 + 311, 555))
step(555, '', '1995–2020 (n = 26)')
line([b0, b1], [594, 594], LINE)
sub(b0, b1, 622, '(c) Fire frequency and spatial change', 'Figures 7 and 8')
step(654, 'Number of years with fire', 'Figure 7: 1990–2020 (n = 31)')
step(690, 'Spatial change in hexagons', 'Figure 8: 1986–2025 (n = 40)')
clip = FancyBboxPatch((b0, 716), 212, 182, boxstyle='round,pad=0,rounding_size=18', fc='none', ec='#bbbbbb', lw=.5)
ax.add_patch(clip)
cmap = LinearSegmentedColormap.from_list('nffc', NFFC_COLORS)
h = 15.6
for r in range(10):
    for c in range(9):
        x, y = b0 + (c + .5 * (r % 2)) * h * 3 ** .5, 716 + r * h * 1.5
        v = .95 * np.sin((x - b0 - 34) / 62) * np.cos((y - 702) / 75) * -1 + rng.normal(0, .22)
        p = RegularPolygon((x, y), 6, radius=h, fc=cmap((np.clip(v, -1, 1) + 1) / 2), ec='white', lw=.6)
        ax.add_patch(p)
        p.set_clip_path(clip)
txt(b0, 916, 'Hexagons (illustrative)', 17, MUTED)
for k in range(91):                     # colour bar, +1 at the top
    ax.add_patch(Rectangle((b0 + 230, 716 + 2 * k), 14, 2.4, fc=cmap(1 - k / 90), ec='none'))
for y, t in [(722, '+1'), (807, '0'), (892, '−1')]:
    txt(b0 + 251, y, t, 17)
c0 = b0 + 300
txt(c0, 736, 'Normalized Fire Frequency', 19)
txt(c0, 762, 'Change (NFFC)', 19)
txt(c0, 825, r'$\mathrm{NFFC}=\dfrac{\bar{F}_{after}-\bar{F}_{before}}{\bar{F}_{after}+\bar{F}_{before}}$', 29)
txt(c0, 889, r'$\bar{F}$: mean annual fire frequency,', 17, MUTED)
txt(c0, 916, 'all observed years', 17, MUTED)
line([b0, b1], [940, 940], LINE)
sub(b0, b1, 968, '(d) Fire seasonality', 'Figure 9')
step(1000, 'Monthly share of the burned area', '1990–2020 (n = 31)')
line([b0, b1], [1028, 1028], LINE)
sub(b0, b1, 1056, '(e) Uncertainty and robustness', 'Figure S2')
step(1088, '95% confidence intervals (block bootstrap)')
step(1118, 'Windows of 3 to 15 years compared')
ax.set_xlim(0, CW)
ax.set_ylim(CH, 0)
save_article_figure(fig, 'figure-2-workflow')

# ------------------------------------------------ Figure S1: conversion years compared and length of the window
# (a) five examples of conversion years, one cell per calendar year: only 1990-2020 have the five years on both sides.
# (b) windows of 3 to 15 years: conversion years compared, on the year axis of (a), and share of the converted area retained.
# "After" is blue, because yellow and purple mean pasture and agriculture in the other figures.
WINDOWS, USED = (3, 5, 7, 10, 15), 5
EXAMPLES = (1987, 1990, 2005, 2020, 2023)
YEARS = np.arange(1986, 2026)
KEEP = {n: (YEARS - n >= 1985) & (YEARS + n <= 2025) for n in WINDOWS}


def shares():
    """% of the area converted in 1986-2025 that is kept with each window, by destination."""
    from paper_common import COHORTS, load_annual
    assert list(COHORTS) == list(YEARS)
    area = {t: load_annual(t)[1].sum(0) for t in ('Pasture', 'Agriculture')}
    return {n: [100 * a[k].sum() / a.sum() for a in area.values()] for n, k in KEEP.items()}


def conversion_years():
    WI, HE = 7.5, 3.93                              # 190 x 100 mm
    fig = plt.figure(figsize=(WI, HE))
    ax = fig.add_axes([0, 0, 1, 1])
    ax.set_xlim(0, WI)
    ax.set_ylim(HE, 0)
    ax.axis('off')
    fs = dict(fontsize=PT['axisTitle'], color=INK, va='center')
    title = {**fs, 'weight': 'bold', 'fontsize': PT['panelTitle']}
    unseen = dict(fc='white', ec=OUT, lw=.6, ls=(0, (2, 1.4)))
    color = lambda t: NAT if t < 0 else POST if t else MID

    # (a) examples of conversion years; the dots are the years between them
    ax.text(.08, .13, '(a) Conversion years with five years observed before and after conversion', **title)
    cw, rh, step, x0, y0 = .107, .15, .26, .68, .76
    x0_a = x0
    X, Y = lambda c: x0 + (c - 1982) * cw, lambda r: y0 + r * step
    end = Y(len(EXAMPLES) - 1) + rh
    ax.add_patch(Rectangle((X(1985), y0 - .06), 41 * cw, end - y0 + .12, fc='#eef2ed', ec='none'))
    ax.text(X(2005.5), .36, 'Fire record (1985–2025)', ha='center', **fs)
    for c in range(1985, 2026, 5):
        ax.text(X(c + .5), .54, str(c), ha='center', **fs)
        ax.plot([X(c + .5)] * 2, [.64, y0 - .06], color=COLOR['axis'], lw=.5)
    ax.text(.14, (y0 + end) / 2, 'Conversion year', rotation=90, ha='center', **fs)
    for r, g in enumerate(EXAMPLES):
        ok = KEEP[USED][g - 1986]
        ax.text(x0 - .08, Y(r) + rh / 2, str(g), ha='right', **fs)
        for k in (-.035, 0, .035) if r else ():
            ax.plot(x0 - .235, Y(r) - (step - rh) / 2 + k, 'o', ms=1.1, color=INK, mec='none')
        for t in range(-5, 6):
            c = g + t
            cell = dict(fc=color(t), ec='none', alpha=1 if ok else .32) if 1985 <= c <= 2025 else unseen
            ax.add_patch(Rectangle((X(c) + .007, Y(r)), cw - .014, rh, **cell))
    kept = YEARS[KEEP[USED]]
    early, late = YEARS[YEARS < kept[0]], YEARS[YEARS > kept[-1]]
    ax.text(X(1994), Y(0) + rh / 2, f'{early[0]}–{early[-1]} excluded (n = {len(early)})', ha='left', **fs)
    ax.text(X(2017), Y(4) + rh / 2, f'{late[0]}–{late[-1]} excluded (n = {len(late)})', ha='right', **fs)
    b = X(2026) + .09
    ax.plot([b, b + .07, b + .07, b], [Y(1), Y(1), Y(3) + rh, Y(3) + rh], color=INK, lw=.8)
    ax.text(b + .15, Y(2) + rh / 2, f'{kept[0]}–{kept[-1]} compared\n(n = {len(kept)})', ha='left', linespacing=1.3, **fs)

    # legend in one line, centered
    items = [(NAT, 'Five years before'), (MID, 'Conversion year (t = 0)'), (POST, 'Five years after'), (None, 'Not observed'), ('light', 'Excluded conversion years')]
    y = end + .19
    texts = [ax.text(0, y + .06, label, **{**fs, 'fontsize': PT['small']}) for _, label in items]
    fig.canvas.draw()
    pad = [.29 if c == 'light' else .19 for c, _ in items]
    widths = [p + t.get_window_extent().width / ax.bbox.width * WI for p, t in zip(pad, texts)]
    gap = min(.28, (WI - .16 - sum(widths)) / (len(items) - 1))
    x = (WI - sum(widths) - gap * (len(items) - 1)) / 2
    for (c, _), text, p, w in zip(items, texts, pad, widths):
        if c == 'light':
            for k, q in enumerate((NAT, MID, POST)):
                ax.add_patch(Rectangle((x + k * .08, y), .072, .12, fc=q, ec='none', alpha=.32))
        else:
            ax.add_patch(Rectangle((x, y), .13, .12, **(dict(fc=c, ec='none') if c else unseen)))
        text.set_x(x + p)
        x += w + gap

    # (b) length of the window: conversion years compared, on the year axis of (a), and the area they represent
    top, rh, h = y + .36, .15, .12
    ax.text(.08, top, '(b) Conversion years and converted area retained with each window', **title)
    head1, head2, first = top + .185, top + .335, top + .46
    KEPT, LEFT_OUT, full = '#595959', '#d4d7d4', .42             # compared, excluded, length of 100%
    BARS = [(5.62, 'Pasture', PAST), (6.55, 'Agriculture', AGRI)]
    ax.text(X(2005.5), head1, 'Conversion years compared', ha='center', **fs)
    ax.text(BARS[0][0], head1, 'Converted area retained', ha='left', **fs)
    for x, t, _ in BARS:
        ax.text(x, head2, t, ha='left', **fs)
    for c in range(1985, 2026, 5):
        ax.text(X(c + .5), head2, str(c), ha='center', **fs)
        ax.plot([X(c + .5)] * 2, [head2 + .075, head2 + .115], color=COLOR['axis'], lw=.5)
    small, area = {**fs, 'fontsize': PT['value']}, shares()
    for r, n in enumerate(WINDOWS):
        y = first + r * rh
        yb, yt = y + (rh - h) / 2, y + rh / 2 + .004
        if n == USED:
            ax.add_patch(Rectangle((.08, y), WI - .16, rh, fc='#e3ebe0', ec='none'))
        ax.text(x0_a - .08, yt, f'±{n} years', ha='right', **small)
        k = YEARS[KEEP[n]]
        ax.add_patch(Rectangle((X(YEARS[0]), yb), X(YEARS[-1] + 1) - X(YEARS[0]), h, fc=LEFT_OUT, ec='none'))
        ax.add_patch(Rectangle((X(k[0]), yb), X(k[-1] + 1) - X(k[0]), h, fc=KEPT, ec='none'))
        ax.text(X((k[0] + k[-1] + 1) / 2), yt, f'{len(k)} ({k[0]}–{k[-1]})', ha='center', **{**small, 'color': 'white'})
        for (x, _, c), v in zip(BARS, area[n]):
            ax.add_patch(Rectangle((x, yb), full * v / 100, h, fc=c, ec='none'))
            ax.text(x + full + .05, yt, f'{v:.0f}%', ha='left', **small)
    y = first + 5 * rh + .05
    for x, c, label in ((X(1992), KEPT, 'Conversion years compared'), (X(2008), LEFT_OUT, 'Excluded conversion years')):
        ax.add_patch(Rectangle((x, y), .13, .12, fc=c, ec='none'))
        ax.text(x + .19, y + .06, label, ha='left', **{**fs, 'fontsize': PT['small']})
    assert y + .12 < HE - .02
    save_article_figure(fig, 'figure-S1-conversion-years')


conversion_years()
