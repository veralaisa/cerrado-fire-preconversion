# -*- coding: utf-8 -*-
"""Proposed article figures 3, 4, 5, 6, 7 and 9 (estimator: paper_common.py).

Figures 3, 4A, 6A, 7 and 9 use exports already in data/raw/.
Figures 4B, 5 and 6B need the script-45 CSVs and are skipped until they exist.
"""
import json

from matplotlib.lines import Line2D
from matplotlib.patches import Patch

from paper_common import *
from common import raw

numbers = {}
WIN = ['base', 'pre', 'year0', 'post', 'late']
WIN_LABEL = ['6+ years\nbefore', '5–1 years\nbefore', 'Conversion\nyear', '1–5 years\nafter', '6+ years\nafter']

# ---------- Figure 3: converted | burned, stacked bars ----------
conv = {t: converted(t) for t, _ in TARGETS}
fire0 = {t: load_windows(t)[0]['year0'] for t, _ in TARGETS}


def fig3(per_period):
    fig, axes = plt.subplots(1, 2, figsize=(WIDTH, 3.0))
    if per_period:
        grp = (COHORTS - 1986) // 5
        x = np.arange(8)
        lab = [f'{1986 + 5 * i}–\n{1990 + 5 * i}' for i in x]
    else:
        grp, x = COHORTS, COHORTS
    for ax, src, k, title, ylab in [
            (axes[0], conv, 1e6, 'Native vegetation converted', 'Converted area (Mha year⁻¹)'),
            (axes[1], fire0, 1e3, 'Burned in the conversion year', 'Burned area (thousand ha year⁻¹)')]:
        bottom = 0
        for t, c in reversed(TARGETS):
            v = src[t].groupby(grp).mean().to_numpy() / k
            bars = ax.bar(x, v, .8, bottom=bottom, color=c, edgecolor='white', lw=.5, label=t)
            if not per_period:
                bars[-1].set_hatch('////')
            bottom = bottom + v
        if per_period:
            for xi, v in zip(x, bottom):
                ax.text(xi, v, f'{v:.2f}' if k == 1e6 else f'{v:.0f}', ha='center', va='bottom', fontsize=7.5)
            ax.set_xticks(x, lab, fontsize=7)
        else:
            ax.set_xticks([1986, 1995, 2005, 2015, 2025])
            ax.set_xlabel('Conversion year')
            ax.set_xlim(1985.3, 2025.7)
        ax.set_ylabel(ylab)
        ax.set_ylim(0, np.max(bottom) * 1.1)
        grid(ax)
        letter(ax, 'ab'[ax is axes[1]], title)
    h = [Patch(color=c, label=t) for t, c in TARGETS]
    if not per_period:
        h.append(Patch(facecolor='#bbbbbb', edgecolor='white', hatch='////', label='2025: last map year, not yet confirmed by a later map'))
    fig.tight_layout(rect=[0, .07, 1, 1], w_pad=2)
    fig.legend(handles=h, loc='lower center', ncol=3)
    return fig


save(fig3(False), 'Fig3_optionA_annual')
save(fig3(True), 'Fig3_optionB_five-year-means')


# ---------- Figure 4, option A: five windows ----------
def fig4_windows():
    fig, axes = plt.subplots(1, 2, figsize=(WIDTH, 3.2))
    for j, (t, c) in enumerate(TARGETS):
        ax = axes[j]
        r, w = window_rates(t)
        p, d = wmean(r[WIN], w)
        lo, hi = ci(d)
        for i in range(5):
            col = C_NAT if i < 2 else c
            ax.bar(i, p[i], .66, color=col)
            ax.errorbar(i, p[i], [[p[i] - lo[i]], [hi[i] - p[i]]], color=INK, lw=1, capsize=2.5)
            ax.text(i, hi[i] + ax.get_ylim()[1] * .02, f'{p[i]:.1f}', ha='center', va='bottom', fontsize=8.5, weight='bold')
        ax.set_ylim(0, hi.max() * 1.3)
        ax.axvline(1.5, color=INK, lw=.8, ls='--')
        pre, post = change(r, w, 'base', 'pre'), change(r, w, 'pre', 'post')
        numbers[f'{t}: pre vs baseline (%)'], numbers[f'{t}: post vs pre (%)'] = pre, post
        numbers[f'{t}: rates (%/yr)'] = dict(zip(WIN, p))
        for x0, x1, v in [(0, 1, pre), (1, 3, post)]:
            y = hi.max() * 1.13
            ax.annotate('', (x1 - .06, y), (x0 + .06, y), arrowprops=dict(arrowstyle='->', lw=.8, color=MUTED))
            ax.text((x0 + x1) / 2, y * 1.015, f'{sign(v[0])}', ha='center', va='bottom', fontsize=8.5, weight='semibold')
        ax.set_xticks(range(5), WIN_LABEL, fontsize=7.2)
        ax.set_ylabel('Burned area (% of converted\narea per year)')
        letter(ax, 'ab'[j], f'Native vegetation to {t.lower()}')
        grid(ax)
    fig.tight_layout(w_pad=2)
    return fig


save(fig4_windows(), 'Fig4_optionA_windows')


# ---------- Figures 4B and 5: annual curve, t = -10 to +10 ----------
def curve(ax, B, A, color, ymax=None):
    keep = (COHORTS >= MAIN[0]) & (COHORTS <= MAIN[1])
    R = (relative(B).div(A, axis=0) * 100).loc[keep, -10:10]
    p, d = wmean(R, A[keep])
    lo, hi = ci(d)
    t = R.columns.to_numpy()
    for m, c in [(t <= 0, C_NAT), (t >= 0, color)]:
        ax.fill_between(t[m], lo[m], hi[m], color=c, alpha=.18, lw=0)
        ax.plot(t[m], p[m], color=c, lw=1.8)
    ax.plot(0, p[t == 0], 'o', ms=4.5, color=color, mec='white', mew=.8, zorder=5)
    b = p[t <= -6].mean()
    ax.plot([-10, 0], [b, b], color=MUTED, lw=.9, ls=(0, (4, 3)))
    ax.axvline(0, color=INK, lw=.8, ls='--')
    ax.set_xlim(-10.3, 10.3)
    ax.set_xticks([-10, -5, 0, 5, 10])
    ax.set_ylim(0, ymax or np.nanmax(hi) * 1.12)
    grid(ax)
    wins = pd.DataFrame({'base': R.loc[:, -10:-6].mean(axis=1), 'pre': R.loc[:, -5:-1].mean(axis=1),
                         'post': R.loc[:, 1:5].mean(axis=1)})
    return np.nanmax(hi), wins, A[keep]


def fig4_annual():
    fig, axes = plt.subplots(1, 2, figsize=(WIDTH, 3.2))
    for j, (t, c) in enumerate(TARGETS):
        B, A = load_annual(t)
        curve(axes[j], B.sum(0), A.sum(0), c)
        axes[j].set_xlabel('Years relative to conversion (t = 0)')
        axes[j].set_ylabel('Burned area (% of converted\narea per year)')
        letter(axes[j], 'ab'[j], f'Native vegetation to {t.lower()}')
    h = [Line2D([], [], color=C_NAT, lw=2, label='Native vegetation'), *[Line2D([], [], color=c, lw=2, label=t) for t, c in TARGETS],
         Line2D([], [], color=MUTED, lw=.9, ls=(0, (4, 3)), label='Mean of t = −10 to −6')]
    fig.tight_layout(rect=[0, .07, 1, 1], w_pad=2)
    fig.legend(handles=h, loc='lower center', ncol=4)
    return fig


def fig5():
    fig, axes = plt.subplots(2, 4, figsize=(WIDTH, 4.1), sharey='row', sharex=True)
    for i, (t, c) in enumerate(TARGETS):
        B, A = load_annual(t)
        tops = [curve(axes[i, j], B[j], A[j], c)[0] for j in range(4)]
        axes[i, 0].set_ylim(0, max(tops) * 1.08)
        axes[i, 0].set_ylabel(f'To {t.lower()}\n(% burned year⁻¹)')
        for j, o in enumerate(ORIGINS):
            letter(axes[i, j], 'abcdefgh'[4 * i + j], LBL[o])
    fig.supxlabel('Years relative to conversion (t = 0)', fontsize=8.5, weight='semibold', y=.02)
    fig.tight_layout(w_pad=.6)
    return fig


# ---------- Figure 6: change with interval, zero on the axis ----------
def fig6(rows):
    """rows: (label, target, colour, pre change, post change)"""
    labels = list(dict.fromkeys(r[0] for r in rows))
    fig, axes = plt.subplots(1, 2, figsize=(WIDTH, 1.25 + .42 * len(labels)), sharey=True)
    for k, ax in enumerate(axes):
        for lab, t, c, *v in rows:
            y = labels.index(lab) + (-.15 if t == 'Pasture' else .15)
            m, lo, hi = v[k]
            ax.plot([lo, hi], [y, y], color=c, lw=2)
            ax.plot(m, y, 'o', ms=6, color=c, mec='white', mew=.8)
            ax.annotate(sign(m), (hi, y), xytext=(5, 0), textcoords='offset points', va='center', fontsize=8,
                        bbox=dict(fc='white', ec='none', pad=.6), zorder=4)
        ax.axvline(0, color=INK, lw=.9)
        ax.set_yticks(range(len(labels)), labels)
        ax.tick_params(axis='y', length=0)
        ax.set_ylim(len(labels) - .5, -.5)
        grid(ax, 'x')
        a, b = ax.get_xlim()
        ax.set_xlim(a, b + (b - a) * .14)
    axes[0].set_xlabel('Change against 6 or more years before (%)')
    axes[1].set_xlabel('Change against 5 to 1 years before (%)')
    letter(axes[0], 'a', 'Before conversion (5 to 1 years)')
    letter(axes[1], 'b', 'After conversion (1 to 5 years)')
    fig.tight_layout(rect=[0, .25 / fig.get_figheight(), 1, 1], w_pad=2)
    fig.legend(handles=[Line2D([], [], color=c, marker='o', mec='white', lw=2, label=f'To {t.lower()}') for t, c in TARGETS],
               loc='lower center', ncol=2)
    return fig


rows = []
for lab, co in [('1995–2015\n(main sample)', MAIN), ('1995–2005', (1995, 2005)), ('2006–2015', (2006, 2015))]:
    for t, c in TARGETS:
        r, w = window_rates(t, co)
        rows.append((lab, t, c, change(r, w, 'base', 'pre'), change(r, w, 'pre', 'post')))
save(fig6(rows), 'Fig6_optionA_by-conversion-period')


# ---------- Figure 7: number of fires in five years, equal windows ----------
def fig7(cohorts=MAIN):
    fig, axes = plt.subplots(1, 2, figsize=(WIDTH, 3.0))
    for j, (t, c) in enumerate(TARGETS):
        ax = axes[j]
        d = pd.read_csv(raw(FREQ_FILES[t]))
        d.index = pd.to_numeric(d['year_to']).astype(int)
        w = converted(t).loc[cohorts[0]:cohorts[1]]
        for side, col, color, dx in [('before', 'freq_before_5_year_ha', C_NAT, -.2), ('after', 'freq_after_5_year_ha', c, .2)]:
            m = d[col].map(parse_gee).loc[w.index]
            S = pd.DataFrame({1: m.map(lambda q: q.get(1, 0)), 2: m.map(lambda q: q.get(2, 0)),
                              3: m.map(lambda q: sum(v for k, v in q.items() if k >= 3))}).div(w, axis=0) * 100
            S['any'] = S.sum(axis=1)
            p, dr = wmean(S, w)
            lo, hi = ci(dr)
            x = np.arange(4) + dx
            ax.bar(x, p[[3, 0, 1, 2]], .38, color=color)
            ax.errorbar(x, p[[3, 0, 1, 2]], [(p - lo)[[3, 0, 1, 2]], (hi - p)[[3, 0, 1, 2]]], fmt='none', color=INK, lw=.9, capsize=2)
            for xi, v, h in zip(x, p[[3, 0, 1, 2]], hi[[3, 0, 1, 2]]):
                ax.annotate(f'{v:.1f}', (xi, h), xytext=(0, 2), textcoords='offset points', ha='center', fontsize=7.8)
            numbers[f'{t}: burned at least once in 5 years {side} (%)'] = p[3]
        ax.axvline(.5, color='#bbbbbb', lw=.8)
        ax.set_ylim(0, ax.get_ylim()[1] * 1.07)
        ax.set_xticks(range(4), ['Any\nfire', '1 fire', '2 fires', '3 to 5\nfires'])
        ax.set_ylabel('Share of converted area (%)')
        letter(ax, 'ab'[j], f'Native vegetation to {t.lower()}')
        grid(ax)
    fig.tight_layout(rect=[0, .07, 1, 1], w_pad=2)
    fig.legend(handles=[Patch(color=C_NAT, label='5 years before conversion'), *[Patch(color=c, label=f'5 years after ({t.lower()})') for t, c in TARGETS]],
               loc='lower center', ncol=3)
    return fig


save(fig7(), 'Fig7_equal-windows')

# ---------- Figure 9: seasonality, no smoothing ----------
MON = list('JFMAMJJASOND')


def month_shares(t, cohorts=MAIN):
    d = pd.read_csv(raw(MONTH_FILES[t]))
    d.index = pd.to_numeric(d['year_to']).astype(int)
    d = d.loc[cohorts[0]:cohorts[1]]
    get = lambda s: d[[f'{s}_m{m:02d}' for m in range(1, 13)]].to_numpy(float)
    idx = boot_index(len(d))
    sh = lambda X: 100 * X.sum(-2) / X.sum(-2).sum(-1, keepdims=True)
    pre, post = get('pre'), get('post')
    return sh(pre), sh(post), sh(pre[idx]), sh(post[idx])


def fig9():
    fig, axes = plt.subplots(2, 2, figsize=(WIDTH, 4.3), sharex=True, sharey='row', gridspec_kw={'height_ratios': [1.3, 1]})
    x = np.arange(12)
    for j, (t, c) in enumerate(TARGETS):
        a, b, da, db = month_shares(t)
        ax = axes[0, j]
        for v, d, col, lab in [(a, da, C_NAT, 'Before (native vegetation)'), (b, db, c, f'After ({t.lower()})')]:
            ax.fill_between(x, *ci(d), color=col, alpha=.2, lw=0)
            ax.plot(x, v, color=col, lw=1.8, marker='o', ms=3.2, label=lab)
        ax.legend(loc='upper left', fontsize=7.5)
        ax2 = axes[1, j]
        lo, hi = ci(db - da)
        ax2.bar(x, b - a, .7, color=c)
        ax2.errorbar(x, b - a, [(b - a) - lo, hi - (b - a)], fmt='none', color=INK, lw=.8, capsize=1.8)
        ax2.axhline(0, color=INK, lw=.8)
        ax2.set_xticks(x, MON)
        ax2.set_xlabel('Month')
        letter(ax, 'ab'[j], f'Native vegetation to {t.lower()}')
        letter(ax2, 'cd'[j], 'After minus before')
        grid(ax); grid(ax2)
        numbers[f'{t}: monthly change (p.p.)'] = (b - a)
    axes[0, 0].set_ylabel('Share of burned area (%)')
    axes[1, 0].set_ylabel('Difference (p.p.)')
    fig.tight_layout(w_pad=1.5)
    return fig


save(fig9(), 'Fig9_seasonality')

# ---------- what waits for script 45 ----------
if annual_missing():
    print('waiting for script 45: Fig4 option B, Fig5, Fig6 option B')
else:
    save(fig4_annual(), 'Fig4_optionB_annual', annual=True)
    save(fig5(), 'Fig5_by-vegetation', annual=True)
    rows = []
    tmp, ax = plt.subplots()
    for lab, o in [('All native\nvegetation', None), *[(LBL[o], i) for i, o in enumerate(ORIGINS)]]:
        for t, c in TARGETS:
            B, A = load_annual(t)
            _, w5, w = curve(ax, B.sum(0) if o is None else B[o], A.sum(0) if o is None else A[o], c)
            rows.append((lab, t, c, change(w5, w, 'base', 'pre'), change(w5, w, 'pre', 'post')))
    plt.close(tmp)
    f = fig6(rows)
    f.axes[0].set_xlabel('Change against 10 to 6 years before (%)')
    save(f, 'Fig6_optionB_by-vegetation', annual=True)

print(json.dumps(numbers, indent=1, default=lambda v: np.round(v, 2).tolist()))
