# -*- coding: utf-8 -*-
"""Style of the article figures drawn with matplotlib (Figures 2, 8, S1 and S4).

Fonts, sizes, lines and colors come from dashboard/figure-style.json, the same file read by the charts of the site.
"""
import json
import os

import matplotlib.pyplot as plt
from PIL import Image

from common import FIGURES, FONTS, ROOT

with open(os.path.join(ROOT, 'dashboard', 'figure-style.json'), encoding='utf-8') as f:
    STYLE = json.load(f)
PT, COLOR, LINE_PT = STYLE['sizePt'], STYLE['color'], STYLE['linePt']
# NFFC maps (Figures 2 and 8): teal = decrease, pastel yellow = close to zero, orange = increase; one color at every 0.25
NFFC_COLORS = ['#1f5a66', '#6fa3aa', '#a5c9c6', '#d8e6cf', '#fbf0c4', '#f9deae', '#f3bd8b', '#e08a5c', '#a63d17']
WIDTH = STYLE['widthMm'] / 25.4         # inches
PIXELS = round(WIDTH * STYLE['dpi'])    # 7480

plt.rcParams.update({
    'font.family': FONTS, 'font.size': PT['value'], 'text.color': COLOR['ink'], 'axes.labelcolor': COLOR['ink'],
    'axes.labelsize': PT['axisTitle'], 'axes.labelweight': STYLE['weight']['text'], 'font.weight': STYLE['weight']['text'], 'axes.titlesize': PT['panelTitle'], 'axes.titleweight': 'bold', 'axes.titlelocation': 'left',
    'axes.edgecolor': COLOR['axis'], 'axes.linewidth': LINE_PT['axis'], 'axes.spines.top': False, 'axes.spines.right': False, 'axes.grid': False,
    'xtick.color': COLOR['axis'], 'ytick.color': COLOR['axis'], 'xtick.labelcolor': COLOR['ink'], 'ytick.labelcolor': COLOR['ink'],
    'xtick.labelsize': PT['tick'], 'ytick.labelsize': PT['tick'], 'legend.fontsize': PT['legend'], 'legend.frameon': False,
    **{f'{a}tick.major.{k}': v for a in 'xy' for k, v in (('width', LINE_PT['axis']), ('size', LINE_PT['tickLength']))},
    **{f'{a}tick.minor.{k}': v for a in 'xy' for k, v in (('width', LINE_PT['axis']), ('size', LINE_PT['tickLength'] * .6))},
})


def save_article_figure(fig, name):
    """PNG of the page and PNG of the article: 190 mm at 1000 dpi, white background without transparency.

    The height follows the figure; the width never does, so letters keep their size in print.
    """
    fig.set_size_inches(WIDTH, fig.get_size_inches()[1])
    for suffix, dpi in (('', 250), ('-1000dpi', STYLE['dpi'])):
        path = os.path.join(FIGURES, name + suffix + '.png')
        fig.savefig(path, dpi=dpi, facecolor='white')
        with Image.open(path) as im:
            im.convert('RGB').save(path, dpi=(dpi, dpi), optimize=True)
    with Image.open(path) as im:
        assert im.width == PIXELS and im.mode == 'RGB', (name, im.size, im.mode)
    print('saved article figure', name)
