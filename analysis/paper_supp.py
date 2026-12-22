# -*- coding: utf-8 -*-
"""Proposed supplementary figures (estimator and sample: paper_common.py).

S1-S5 use exports already in data/raw/. S6 and S7 need the script-45 CSVs.
"""
import json

from matplotlib.lines import Line2D
from matplotlib.patches import Patch
from scipy.stats import kendalltau, theilslopes

from paper_common import *

numbers = {}
WIN = ['base', 'pre', 'post', 'late']
WIN_LABEL = ['6+ years\nbefore', '5–1 years\nbefore', '1–5 years\nafter', '6+ years\nafter']


def two(h=3.0, **k):
    return plt.subplots(1, 2, figsize=(WIDTH, h), **k)


# ---------- S1: why the estimator changed (nearest fire x every fire) ----------
fig, axes = two()
for j, (t, c) in enumerate(TARGETS):
    ax = axes[j]
    r, w = window_rates(t)
    burned, n = load_windows(t)
    f = FIRE[t].groupby(['y0', 't']).ha.sum().unstack().reindex(COHORTS).fillna(0)
    near = pd.DataFrame({'base': f.loc[:, f.columns < -5].sum(axis=1), 'pre': f.loc[:, -5:-1].sum(axis=1),
                         'post': f.loc[:, 1:5].sum(axis=1), 'late': f.loc[:, f.columns > 5].sum(axis=1)})
    rn = (near.div(converted(t), axis=0).div(n[WIN].where(n[WIN] > 0)) * 100).loc[r.index]
    p, _ = wmean(r[WIN], w)
    q, _ = wmean(rn, w)
    for v, col, dx in [(q, '#b8b8b8', -.2), (p, c, .2)]:
        ax.bar(np.arange(4) + dx, v, .38, color=[C_NAT, C_NAT, c, c] if dx > 0 else col)
        for x, y in zip(np.arange(4) + dx, v):
            ax.text(x, y + max(p) * .015, f'{y:.1f}', ha='center', fontsize=7.8)
    ax.text(.02, .985, f'5 to 1 years before, against 6 or more:\nnearest fire {sign(100 * (q[1] / q[0] - 1))}   |   every fire {sign(100 * (p[1] / p[0] - 1))}',
            transform=ax.transAxes, va='top', fontsize=7.8)
    numbers[f'S1 {t} nearest / every'] = [q, p]
    ax.set_ylim(0, max(p) * 1.35)
    ax.set_xticks(range(4), WIN_LABEL, fontsize=7)
    ax.set_ylabel('Burned area (% of converted\narea per year)')
    letter(ax, 'ab'[j], f'Native vegetation to {t.lower()}')
    grid(ax)
fig.tight_layout(rect=[0, .07, 1, 1], w_pad=2)
fig.legend(handles=[Patch(color='#b8b8b8', label='Nearest fire only (each pixel counted once)'),
                    (Patch(color=C_NAT, label='Every fire, before')), *[Patch(color=c, label=f'Every fire, {t.lower()}') for t, c in TARGETS]],
           loc='lower center', ncol=4, fontsize=7.2, columnspacing=1.2)
save(fig, 'FigS1_nearest-vs-every-fire')

# ---------- S2: share burned in the conversion year ----------
fig, axes = two(2.8)
for j, (t, c) in enumerate(TARGETS):
    ax = axes[j]
    r, w = window_rates(t, (1986, 2025))
    y = r['year0'].drop(2025)
    sl, ic, lo, hi = theilslopes(y, y.index)
    p = kendalltau(y.index, y)[1]
    ax.plot(y.index, y, color=c, lw=1.2, marker='o', ms=3.4)
    ax.plot(2025, r['year0'][2025], 'o', ms=4, mfc='white', mec=c)
    ax.plot(y.index, ic + sl * y.index, color=INK, lw=1, ls='--')
    ax.text(.98, .97, f'Theil–Sen slope {sl:+.3f} p.p. year⁻¹\n95% CI {lo:+.3f} to {hi:+.3f}; Mann–Kendall p = {p:.2f}'.replace('-', '−'),
            transform=ax.transAxes, ha='right', va='top', fontsize=7.5)
    numbers[f'S2 {t} slope, lo, hi, p'] = [sl, lo, hi, p]
    ax.set_ylim(0, y.max() * 1.25)
    ax.set_xticks([1986, 1995, 2005, 2015, 2025])
    ax.set_xlabel('Conversion year')
    ax.set_ylabel('Burned in the conversion year\n(% of converted area)')
    letter(ax, 'ab'[j], f'Native vegetation to {t.lower()}')
    grid(ax)
fig.tight_layout(w_pad=2)
save(fig, 'FigS2_share-burned-in-conversion-year')

# ---------- S3: conversion by vegetation type ----------
fig, axes = two()
shades = ['#1f4423', '#6f9a4e', '#c2b280', '#6fa8bf']
x = np.arange(8)
for j, (t, c) in enumerate(TARGETS):
    ax, bottom = axes[j], 0
    a = AREA[t].pivot(index='y0', columns='origin', values='conv_ha')[ORIGINS].reindex(COHORTS)
    m = a.groupby((COHORTS - 1986) // 5).mean() / 1e6
    for o, col in zip(ORIGINS, shades):
        ax.bar(x, m[o], .8, bottom=bottom, color=col, edgecolor='white', lw=.5, label=LBL[o])
        bottom = bottom + m[o].to_numpy()
    ax.set_xticks(x, [f'{1986 + 5 * i}–\n{1990 + 5 * i}' for i in x], fontsize=6.8)
    ax.set_ylabel('Converted area (Mha year⁻¹)')
    letter(ax, 'ab'[j], f'Native vegetation to {t.lower()}')
    grid(ax)
fig.tight_layout(rect=[0, .07, 1, 1], w_pad=2)
fig.legend(*axes[0].get_legend_handles_labels(), loc='lower center', ncol=4)
save(fig, 'FigS3_conversion-by-vegetation')

# ---------- S4: every conversion year on its own ----------
fig, axes = two()
for j, (t, c) in enumerate(TARGETS):
    ax = axes[j]
    r, w = window_rates(t, (1991, 2020))
    for k, col, lab in [('base', '#9db596', '6 or more years before'), ('pre', C_NAT, '5 to 1 years before'), ('post', c, '1 to 5 years after')]:
        ax.plot(r.index, r[k], color=col, lw=1.5, marker='o', ms=2.8, label=lab)
    ax.axvspan(*MAIN, color='#888888', alpha=.09, lw=0)
    ax.text(np.mean(MAIN), ax.get_ylim()[1], 'main sample', ha='center', va='top', fontsize=7.2, color=MUTED)
    up, down = int((r.pre > r.base).sum()), int((r.post < r.pre).sum())
    numbers[f'S4 {t}: groups with pre > base, post < pre, n'] = [up, down, len(r)]
    ax.set_ylim(0, r.max().max() * 1.12)
    ax.set_xlabel('Conversion year')
    ax.set_ylabel('Burned area (% of converted\narea per year)')
    letter(ax, 'ab'[j], f'Native vegetation to {t.lower()}')
    ax.legend(loc='upper center', bbox_to_anchor=(.5, -.2), ncol=2, fontsize=7.2)
    grid(ax)
fig.tight_layout(w_pad=2)
save(fig, 'FigS4_each-conversion-year')

# ---------- S5: does the result depend on our choices? ----------
opts = []
for lab, co, eq in [('Main: 1995–2015, area-weighted', MAIN, False), ('Same groups, equal weight', MAIN, True),
                    ('Groups 1991–2020', (1991, 2020), False), ('Groups 2000–2020', (2000, 2020), False),
                    ('Groups 1995–2005', (1995, 2005), False), ('Groups 2006–2015', (2006, 2015), False)]:
    for t, c in TARGETS:
        r, w = window_rates(t, co)
        w = w * 0 + 1 if eq else w
        opts.append((lab, t, c, change(r, w, 'base', 'pre'), change(r, w, 'pre', 'post')))
labels = list(dict.fromkeys(o[0] for o in opts))
fig, axes = two(3.3, sharey=True)
for k, ax in enumerate(axes):
    for lab, t, c, *v in opts:
        y = labels.index(lab) + (-.16 if t == 'Pasture' else .16)
        m, lo, hi = v[k]
        ax.plot([lo, hi], [y, y], color=c, lw=1.8)
        ax.plot(m, y, 'o', ms=5, color=c, mec='white', mew=.7)
        numbers[f"S5 {['pre vs base', 'post vs pre'][k]} | {lab} | {t}"] = v[k]
    ax.axvline(0, color=INK, lw=.9)
    ax.set_yticks(range(len(labels)), labels, fontsize=7.4)
    ax.set_ylim(len(labels) - .5, -.5)
    ax.tick_params(axis='y', length=0)
    grid(ax, 'x')
axes[1].set_xlim(right=8)
axes[0].set_xlabel('Change against 6 or more years before (%)', fontsize=8)
axes[1].set_xlabel('Change against 5 to 1 years before (%)', fontsize=8)
letter(axes[0], 'a', 'Before conversion')
letter(axes[1], 'b', 'After conversion')
fig.tight_layout(rect=[0, .08, 1, 1], w_pad=1)
fig.legend(handles=[Line2D([], [], color=c, marker='o', mec='white', label=f'To {t.lower()}') for t, c in TARGETS], loc='lower center', ncol=2)
save(fig, 'FigS5_sensitivity')


# ---------- S6: whole observed range ----------
def fig_range():
    fig, axes = plt.subplots(2, 2, figsize=(WIDTH, 3.9), sharex=True, gridspec_kw={'height_ratios': [3.2, 1]})
    for j, (t, c) in enumerate(TARGETS):
        B, A = load_annual(t)
        a = A.sum(0)
        H = relative(B.sum(0))
        ok = H.notna()
        rate = 100 * H.sum() / (ok.mul(a, axis=0)).sum()
        n = ok.sum()
        rate = rate[n >= 5]
        ax = axes[0, j]
        for m, col in [(rate.index <= 0, C_NAT), (rate.index >= 0, c)]:
            ax.plot(rate.index[m], rate[m], color=col, lw=1.7)
        ax.axvspan(-10, 10, color='#888888', alpha=.09, lw=0)
        ax.axvline(0, color=INK, lw=.8, ls='--')
        ax.set_ylim(0, rate.max() * 1.1)
        axes[1, j].bar(n.index, n, 1, color='#b8b8b8', edgecolor='white', lw=.3)
        axes[1, j].set_xlabel('Years relative to conversion (t = 0)')
        axes[1, j].set_xlim(-36, 36)
        letter(ax, 'ab'[j], f'Native vegetation to {t.lower()}')
        grid(ax)
    axes[0, 0].set_ylabel('Burned area (% of\nconverted area per year)')
    axes[1, 0].set_ylabel('Groups\nobserved')
    fig.align_ylabels()
    fig.tight_layout(w_pad=1.5)
    return fig


# ---------- S7: same calendar year, land converted much later as reference ----------
def same_year(target, gap=11, tmax=5, reps=1500):
    """observed / expected fire at each t.

    Expected = what the group would burn if it burned like land of the same
    vegetation type that, in that same calendar year, was still native and at
    least `gap` years away from conversion. Removes dry years and the long-term
    decline in fire, which move the plain curve. t = -10 to -6 should sit at 1.
    """
    B, A = load_annual(target)
    ts = np.arange(-10, tmax + 1)
    ylast = COHORTS[-1] - gap - 2                      # at least 3 reference groups
    pairs = [(k, c, c0 + t - 1985) for k, t in enumerate(ts) for c, c0 in enumerate(COHORTS)
             if 1995 <= c0 <= ylast - tmax and 1985 <= c0 + t <= ylast]
    K, C, Y = map(np.array, zip(*pairs))
    late = (COHORTS[:, None] - YEARS[None, :] >= gap).astype(float)
    n = len(COHORTS)
    idx = np.vstack([np.arange(n)[None], boot_index(n, reps)])
    out = np.empty((len(idx), len(ts)))
    for b, i in enumerate(idx):
        W = np.bincount(i, minlength=n).astype(float)
        num = np.einsum('c,ocy,cy->oy', W, B, late)
        den = np.einsum('c,oc,cy->oy', W, A, late)
        with np.errstate(invalid='ignore', divide='ignore'):
            F = num / den
        o = W[C] * B[:, C, Y]
        e = W[C] * A[:, C] * F[:, Y]
        good = np.isfinite(e)
        out[b] = [o[:, K == k][good[:, K == k]].sum() / max(e[:, K == k][good[:, K == k]].sum(), 1e-9) for k in range(len(ts))]
    return ts, out[0], np.nanpercentile(out[1:], [2.5, 97.5], axis=0)


def fig_same_year():
    fig, axes = two(sharey=False)
    for j, (t, c) in enumerate(TARGETS):
        ax = axes[j]
        ts, p, (lo, hi) = same_year(t)
        for m, col in [(ts < 0, C_NAT), (ts >= 0, c)]:
            ax.errorbar(ts[m], p[m], [(p - lo)[m], (hi - p)[m]], color=col, fmt='o', ms=4, lw=1.1, capsize=2)
        numbers[f'S7 {t} ratio t=-10..5'] = p
        ax.axhline(1, color=INK, lw=.9)
        ax.axvline(-.5, color=INK, lw=.8, ls='--')
        ax.set_ylim(0, max(1.6, hi.max() * 1.08))
        ax.set_xticks([-10, -5, 0, 5])
        ax.set_xlabel('Years relative to conversion (t = 0)')
        ax.set_ylabel('Fire relative to land converted\n11+ years later (same year)')
        letter(ax, 'ab'[j], f'Native vegetation to {t.lower()}')
        grid(ax)
    fig.tight_layout(w_pad=2)
    return fig


if annual_missing():
    print('waiting for script 45: FigS6, FigS7')
else:
    save(fig_range(), 'FigS6_whole-range', annual=True)
    save(fig_same_year(), 'FigS7_same-year-reference', annual=True)

print(json.dumps(numbers, indent=None, default=lambda v: np.round(v, 3).tolist()).replace('], "', '],\n"'))
