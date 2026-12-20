# -*- coding: utf-8 -*-
"""Notebook 2 - 2_analises_transicoes_cerrado_trajetory (Colab).

Outputs: Figures 4, 5 and 6 and Table S1.
Generated from ../notebooks/2_analises_transicoes_cerrado_trajetory.py: only the
inputs (data/raw/) and outputs (build/) changed; plotting code is unchanged.

# Parametros iniciais
"""

from common import raw, require, save_figure, save_table
require(raw('csv-annual-area-cerrado-4origens-NatToPast-FireMetrics-Col11.csv'),
        raw('csv-annual-area-cerrado-4origens-NatToAgr-FireMetrics-Col11.csv'))

import re, string
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
import matplotlib.gridspec as gridspec
import seaborn as sns
from scipy import stats

from matplotlib.lines import Line2D
from matplotlib.ticker import FuncFormatter


"""1. Dados"""

# ---------- leitura ----------
def read_metrics(path, col):
    return (pd.read_csv(path)
        .assign(
            Ano=lambda d: pd.to_numeric(d['year_to'], errors='coerce'),
            origin_class=lambda d: d['origin_class'].astype(str),
            nearest_year_before_ha=lambda d: d['nearest_year_before_ha'].fillna('{}'),
            nearest_year_after_ha=lambda d: d['nearest_year_after_ha'].fillna('{}'),
            **{col: lambda d: pd.to_numeric(d['area_fire_year_transition_ha'], errors='coerce').fillna(0).round()}
        )
        .dropna(subset=['Ano'])
        .astype({'Ano': 'int64', col: 'int64'}))

df_metricsPast = read_metrics(
    raw('csv-annual-area-cerrado-4origens-NatToPast-FireMetrics-Col11.csv'),
    'area_firePast_ha')

df_metricsAgr = read_metrics(
    raw('csv-annual-area-cerrado-4origens-NatToAgr-FireMetrics-Col11.csv'),
    'area_fireAgr_ha')

"""#Distribuição temporal da área queimada por transições e origens

"""

# ---------- FUNÇÕES ----------
parse_gee = lambda s: {} if pd.isna(s) else {
    int(float(k)): float(v) for k, v in re.findall(r'([^=,\s]+)\s*=\s*([^,]+)', str(s).strip('{}'))
    if k.replace('.', '', 1).isdigit() and v.replace('.', '', 1).isdigit()
}

roll_mean = lambda y, w=5: pd.Series(y).rolling(w, center=True, min_periods=1).mean().bfill().ffill().to_numpy()
ha_formatter = FuncFormatter(lambda x, _: f"{int(round(x)):,}".replace(",", "."))

def mk_pivot_with_stats(df, fire_col, TMIN=-40, TMAX=40):
    if df.empty: return None
    if fire_col not in df.columns:
        df[fire_col] = pd.to_numeric(df['area_fire_year_transition_ha'], errors='coerce').fillna(0)

    rec = [(int(r.Ano), yr - int(r.Ano), a) for _, r in df[['Ano','nearest_year_before_ha','nearest_year_after_ha']].iterrows()
           for yr, a in list(parse_gee(r.nearest_year_before_ha).items()) + list(parse_gee(r.nearest_year_after_ha).items())]

    t0 = df[['Ano', fire_col]].rename(columns={fire_col: 'area_ha'}).assign(t=0)
    dfev = pd.concat([pd.DataFrame(rec, columns=['Ano','t','area_ha']), t0], ignore_index=True)

    # A relative year that the 1985-2025 series does not cover is left absent
    # (NaN), not set to 0: only 1 cohort is observed at t = -40 and 40 at t = -1,
    # so filling with zeros deflated the deep baseline and inflated the ratio.
    # pandas mean()/std() skip NaN, so each t averages only the cohorts that
    # actually have a value.
    pivot = dfev.groupby(['Ano','t'])['area_ha'].sum().unstack().reindex(columns=np.arange(TMIN, TMAX+1))
    m, s = pivot.mean(), pivot.std()
    return {'pre_m': m[m.index < 0], 'post_m': m[m.index > 0], 'pre_sd': s[s.index < 0], 'post_sd': s[s.index > 0]}

def apply_scientific_style(ax, label, color_after, target):
    ax.text(-0.05, 1.02, label, transform=ax.transAxes, fontsize=16, weight='bold', ha='right')
    ax.set_title(f"Native Vegetation to {target}", fontsize=14, pad=12, weight='semibold')
    ax.axvspan(-40, 0, color='#3d5a35', alpha=.06); ax.axvspan(0, 40, color=color_after, alpha=.06)
    ax.text(.25, .93, "Pre-conversion", transform=ax.transAxes, ha='center', weight='bold', color='#3d5a35', fontsize=11)
    ax.text(.75, .93, f"Post-conversion ({target})", transform=ax.transAxes, ha='center', weight='bold', color=color_after, fontsize=11)
    ax.axvline(0, color='black', lw=1.5, ls='--'); ax.axvline(-5, color='black', lw=1.2, ls=':', alpha=.7)
    for d in [-40, -30, -20, -10, 10, 20, 30, 40]: ax.axvline(d, color='gray', lw=.5, alpha=.15, zorder=-1)
    ax.set_xlim(-40, 40); ax.set_xticks([-40, -30, -20, -10, -5, 0, 5, 10, 20, 30, 40])
    ax.set_xlabel("Years relative to transition ($t=0$)", fontsize=13, weight='semibold')
    ax.yaxis.set_major_formatter(ha_formatter); ax.spines[['top','right']].set_visible(False)

def apply_scientific_style_phyt(ax, color_after, col, label, target_name, letter):
    """Aplica o estilo padronizado aos subplots estratificados"""
    ax.set_title(f"{label} to {target_name}", fontsize=14, pad=15, weight='semibold')
    ax.text(-0.02, 1.05, f"({letter})", transform=ax.transAxes, fontsize=15, weight='bold', va='bottom')
    ax.axvspan(-40, 0, color='#3d5a35', alpha=0.06); ax.axvspan(0, 40, color=color_after, alpha=0.06)
    ymax = ax.get_ylim()[1]
    ax.text(-20, ymax * 0.9, "Pre-conversion", fontsize=11, weight='bold', color='#3d5a35', ha='center')
    ax.text(20, ymax * 0.9, "Post-conversion", fontsize=11, weight='bold', color=color_after, ha='center')
    ax.axvline(0, color='black', lw=1.5, ls='--'); ax.axvline(-5, color='black', lw=1.2, ls=':', alpha=0.7)
    ax.set_xlim(-40, 40); ax.set_xticks([-40, -20, -5, 0, 20, 40])
    ax.set_xlabel("Years from transition ($t=0$)", fontsize=13, weight='semibold')
    if col == 0: ax.set_ylabel("Mean Annual Burned Area (ha $year^{-1}$)", fontsize=13, weight='semibold')
    ax.tick_params(axis='both', labelsize=11)
    ax.spines[['top', 'right']].set_visible(False); ax.yaxis.set_major_formatter(ha_formatter)

# ---------- DADOS ----------
resPast = mk_pivot_with_stats(df_metricsPast, 'area_firePast_ha')
resAgr  = mk_pivot_with_stats(df_metricsAgr, 'area_fireAgr_ha')
c_nat, c_past, c_agri = '#3d5a35', '#d4a328', '#b574b1'

# ---------- FIGURA ----------
fig = plt.figure(figsize=(16,7))
gs = gridspec.GridSpec(1,2,wspace=0.25)
ax1,ax2 = fig.add_subplot(gs[0,0]), fig.add_subplot(gs[0,1])

fig.suptitle(
    "Fire trajectories associated with native vegetation conversion to pasture and agriculture",
    fontsize=18,weight='bold',y=0.98
)

# --- Pastagem ---
apply_scientific_style(ax1,"(A)",c_past,"Pasture")

m,s = roll_mean(resPast['pre_m']), roll_mean(resPast['pre_sd'])*0.5
ax1.plot(resPast['pre_m'].index,m,color=c_nat,lw=3.5)
ax1.fill_between(resPast['pre_m'].index,m-s,m+s,color=c_nat,alpha=.12)

m,s = roll_mean(resPast['post_m']), roll_mean(resPast['post_sd'])*0.5
ax1.plot(resPast['post_m'].index,m,color=c_past,lw=3.5)
ax1.fill_between(resPast['post_m'].index,m-s,m+s,color=c_past,alpha=.12)

ax1.set_ylabel("Mean Annual Burned Area (ha year⁻¹)",fontsize=13,weight='semibold')
ax1.tick_params(axis='both', labelsize=11)

# --- Agricultura ---
apply_scientific_style(ax2,"(B)",c_agri,"Agriculture")

m,s = roll_mean(resAgr['pre_m']), roll_mean(resAgr['pre_sd'])*0.5
ax2.plot(resAgr['pre_m'].index,m,color=c_nat,lw=3.5)
ax2.fill_between(resAgr['pre_m'].index,m-s,m+s,color=c_nat,alpha=.12)

m,s = roll_mean(resAgr['post_m']), roll_mean(resAgr['post_sd'])*0.5
ax2.plot(resAgr['post_m'].index,m,color=c_agri,lw=3.5)
ax2.fill_between(resAgr['post_m'].index,m-s,m+s,color=c_agri,alpha=.12)

ax2.set_ylabel("Mean Annual Burned Area (ha year⁻¹)",fontsize=13,weight='semibold')
ax2.tick_params(axis='both', labelsize=11)

# --- legenda ---
handles = [
    Line2D([0],[0], color=c_nat,  lw=4, label='Native Vegetation'),
    Line2D([0],[0], color=c_past, lw=4, label='Pasture (Post-conversion)'),
    Line2D([0],[0], color=c_agri, lw=4, label='Agriculture (Post-conversion)')
]

fig.legend(handles=handles,
           loc='lower center', bbox_to_anchor=(0.5,-0.05),
           ncol=3, frameon=False, fontsize=14)

plt.tight_layout(rect=[0,0.05,1,0.95])
plt.show()

save_figure(fig, 'f4-burned-area-conversion-trajectory', bbox_inches='tight')

# ---------- CONFIGURAÇÃO E DADOS ----------
ordered_origins = ['Formacao_Florestal', 'Formacao_Savanica', 'Formacao_Campestre', 'Campo_Alagado']
origin_labels = {'Formacao_Florestal': 'Forest', 'Formacao_Savanica': 'Savanna', 'Formacao_Campestre': 'Grassland', 'Campo_Alagado': 'Wetlands'}
origins = [o for o in ordered_origins if (o in df_metricsPast['origin_class'].values) or (o in df_metricsAgr['origin_class'].values)]
ylims_past, letters = [15800, 50000, 4500, 2300], list(string.ascii_lowercase)

# ---------- FIGURA MULTIPAINEL ----------
fig, axes = plt.subplots(2, len(origins), figsize=(5.5 * len(origins), 10))
fig.suptitle("Fire trajectories associated with native vegetation conversion by vegetation type", fontsize=18, weight='bold', y=0.98)

# Configuração das linhas: (row, df, fire_col, color, target_name)
targets = [(0, df_metricsPast, 'area_firePast_ha', c_past, "Pasture"),
           (1, df_metricsAgr, 'area_fireAgr_ha', c_agri, "Agriculture")]

for j, origin in enumerate(origins):
    label = origin_labels[origin]
    for row, df_met, col_name, color, target in targets:
        ax = axes[row, j]
        res = mk_pivot_with_stats(df_met[df_met.origin_class == origin], col_name)
        if res:
            for key, c in [('pre', c_nat), ('post', color)]:
                m, s = roll_mean(res[f'{key}_m']), roll_mean(res[f'{key}_sd']) * 0.5
                ax.plot(res[f'{key}_m'].index, m, color=c, lw=3)
                ax.fill_between(res[f'{key}_m'].index, m - s, m + s, color=c, alpha=0.12)

        if row == 0: ax.set_ylim(0, ylims_past[j])
        else: ax.set_ylim(bottom=0)

        letter_idx = j if row == 0 else len(origins) + j
        apply_scientific_style_phyt(ax, color, j, label, target, letters[letter_idx])

# Legenda
handles = [Line2D([0], [0], color=c, lw=4, label=lbl) for c, lbl in [
    (c_nat, 'Native Vegetation (Pre-conversion)'),
    (c_past, 'Pasture (Post-conversion)'),
    (c_agri, 'Agriculture (Post-conversion)')
]]
fig.legend(handles=handles, loc='lower center', bbox_to_anchor=(0.5, -0.02), ncol=3, frameon=False, fontsize=15)

plt.tight_layout(rect=[0, 0.03, 1, 0.96])
plt.show()

save_figure(fig, 'f5-burned-area-conversion-phytophysiognomy-trajectory', bbox_inches='tight', facecolor='white')

"""# Increase burned area before transition"""

# ---------- CÁLCULO AUMENTO RELATIVO ----------
def calculate_relative_increase(df):
    results = []
    for _, r in df.iterrows():
        data = {t - r['Ano']: v for t, v in parse_gee(r['nearest_year_before_ha']).items()}
        base, crit = [v for t, v in data.items() if t <= -6], [v for t, v in data.items() if -5 <= t <= -1]
        if base and crit:
            rel_inc = np.mean(crit) / (np.mean(base) + 1e-3)
            results.append({'origin_class': r['origin_class'], 'rel_increase': rel_inc, 'log_rel_increase': np.log10(rel_inc + 1)})
    return pd.DataFrame(results)

df_ridge = pd.concat([
    calculate_relative_increase(df_metricsPast).assign(Target='Pasture'),
    calculate_relative_increase(df_metricsAgr).assign(Target='Agriculture')
]).assign(origin_label=lambda d: d['origin_class'].map(origin_labels))

# ---------- CÁLCULO MÉTRICAS ANOMALIA ----------
def get_anomaly_metrics(res_dict, label):
    if not res_dict: return None
    pre_m = res_dict['pre_m']
    base, crit = pre_m[pre_m.index <= -6].values, pre_m[(pre_m.index >= -5) & (pre_m.index <= -1)].values
    if len(base) == 0 or len(crit) == 0: return None

    mu_base, mu_crit = np.mean(base), np.mean(crit)
    return {
        'LULC': label,
        'Increase': ((mu_crit - mu_base) / (mu_base + 1e-6)) * 100,
        'SEM': stats.sem(crit) if len(crit) > 1 else 0,
        'p_val': stats.ttest_ind(crit, base, equal_var=False)[1]
    }

# ---------- PROCESSAMENTO (BIOMA E ESTRATIFICADO) ----------
results_list = []

# Bioma (Geral)
resPast_all, resAgr_all = mk_pivot_with_stats(df_metricsPast, 'area_firePast_ha'), mk_pivot_with_stats(df_metricsAgr, 'area_fireAgr_ha')
if resPast_all: results_list.append({**get_anomaly_metrics(resPast_all, 'BIOME (Mean)'), 'Target': 'Pasture'})
if resAgr_all:  results_list.append({**get_anomaly_metrics(resAgr_all, 'BIOME (Mean)'), 'Target': 'Agriculture'})

# Estratificado por Fitofisionomia
lulc_map = {'Formacao_Florestal': 'Forest', 'Formacao_Savanica': 'Savanna', 'Formacao_Campestre': 'Grassland', 'Campo_Alagado': 'Wetlands'}
for orig, lbl in lulc_map.items():
    for df_met, col, target in [(df_metricsPast, 'area_firePast_ha', 'Pasture'), (df_metricsAgr, 'area_fireAgr_ha', 'Agriculture')]:
        sub = df_met[df_met.origin_class == orig]
        if not sub.empty and (res := mk_pivot_with_stats(sub, col)):
            results_list.append({**get_anomaly_metrics(res, lbl), 'Target': target})

df_auto = pd.DataFrame(results_list)

# --- 1. CONFIGURAÇÃO E DADOS ---
sns.set_style("white")
colors, font_size = {'Pasture': '#d4a328', 'Agriculture': '#b574b1'}, 12
get_sig_label = lambda p: '*' if p < 0.05 else 'ns'

lulc_order = ['BIOME (Mean)', 'Forest', 'Savanna', 'Grassland', 'Wetlands']
category_labels = {'BIOME (Mean)': 'All classes of\nNative Vegetation', 'Forest': 'Forest', 'Savanna': 'Savanna', 'Grassland': 'Grassland', 'Wetlands': 'Wetlands'}

df_sub = df_auto[df_auto['LULC'].isin(lulc_order)]
df_plot = df_sub.pivot(index='LULC', columns='Target', values='Increase').reindex(lulc_order)
df_pval = df_sub.pivot(index='LULC', columns='Target', values='p_val').reindex(lulc_order)
y_pos = np.arange(len(lulc_order))[::-1]

# --- 2. CRIAÇÃO DO DUMBBELL PLOT ---
fig, ax = plt.subplots(figsize=(11, 6.4))
ax.axhspan(y_pos[0] - 0.45, y_pos[0] + 0.45, color='#f0f0f0', zorder=0)

for idx, lulc in enumerate(lulc_order):
    y = y_pos[idx]
    p_val, a_val = df_plot.loc[lulc, 'Pasture'], df_plot.loc[lulc, 'Agriculture']

    if not (pd.isna(p_val) or pd.isna(a_val)):
        ax.plot([p_val, a_val], [y, y], color='#777777', lw=2.2, alpha=0.75, zorder=2)

    for target, val, offset, va in [('Pasture', p_val, 0.16, 'bottom'), ('Agriculture', a_val, -0.18, 'top')]:
        if not pd.isna(val):
            ax.scatter(val, y, s=130, color=colors[target], edgecolor='black', lw=1.1, label=f'to {target}' if idx == 0 else "", zorder=4)
            ax.text(val, y + offset, get_sig_label(df_pval.loc[lulc, target]), ha='center', va=va, fontsize=11, weight='bold', color=colors[target], zorder=5)

# --- 3. ACABAMENTO E NOTAS ---
ax.set_title("Pre-conversion Fire Intensification relative to Historical Baseline", fontsize=14, weight='bold', pad=14)
ax.set_yticks(y_pos); ax.set_yticklabels([category_labels[l] for l in lulc_order], fontsize=font_size)
ax.get_yticklabels()[0].set_weight("bold")
ax.axhline(y=y_pos[0] - 0.5, color='#888888', lw=1.2, alpha=0.6, ls='--', zorder=1)
ax.set_xlabel('Burned Area Increase (%): Pre-conversion vs. Historical Baseline', fontsize=font_size, weight='bold', labelpad=15)
ax.grid(axis='x', ls=':', alpha=0.4, zorder=1)

ax.legend(frameon=True, fontsize=10, loc='lower right', title='Target Land Use').get_frame().set_edgecolor('black')
sns.despine(left=False, bottom=False)

fig.text(0.5, 0.01, "Note: Historical Baseline (t ≤ -6 years); Pre-conversion window (last 5 years before transition).\nSignificance levels: * (p < 0.05), ns (not significant).", ha='center', fontsize=10, style='italic', color='#333333')

plt.tight_layout(rect=[0, 0.05, 1, 0.98])
plt.show()

save_figure(fig, 'f6-burned-area-increase-pre-conversion', bbox_inches='tight')

from scipy import stats  # garantir

# ---------- métricas ----------
def get_anomaly_metrics_detailed(res_dict, label):
    if res_dict is None:
        return None

    pre_m = res_dict['pre_m']  # corrigido

    baseline = pre_m[pre_m.index <= -6].values
    critical = pre_m[(pre_m.index >= -5) & (pre_m.index <= -1)].values

    if len(baseline) == 0 or len(critical) == 0:
        return None

    mu_base, mu_crit = np.mean(baseline), np.mean(critical)
    increase = ((mu_crit - mu_base) / (mu_base + 1e-6)) * 100
    _, p_val = stats.ttest_ind(critical, baseline, equal_var=False)

    return {
        'LULC': label,
        'Baseline_Area_ha': mu_base,
        'PreConv_Area_ha': mu_crit,
        'Increase_pct': increase,
        'p_val': p_val
    }


def get_supplemental_data(res_dict, label, target):
    if res_dict is None:
        return None

    pre_m = res_dict['pre_m']  # corrigido

    baseline = pre_m[pre_m.index <= -6].values
    pre_conv = pre_m[(pre_m.index >= -5) & (pre_m.index <= -1)].values

    if len(baseline) == 0 or len(pre_conv) == 0:
        return None

    mu_base, mu_pre = np.mean(baseline), np.mean(pre_conv)
    increase = ((mu_pre - mu_base) / (mu_base + 1e-6)) * 100
    _, p_val = stats.ttest_ind(pre_conv, baseline, equal_var=False)

    return {
        'Native Vegetation Class': label,
        'Converted To': target,
        'Historical Baseline Burned Area (ha/year)': mu_base,
        'Pre-conversion Burned Area (ha/year)': mu_pre,
        'Relative Fire Increase (%)': increase,
        'p-value (Welch\'s t-test)': p_val,
        'Significance (p < 0.05)': '*' if p_val < 0.05 else 'ns'
    }

# ---------- consolidação ----------
results_final = []

# BIOMA
if resPast_all:
    results_final.append(get_supplemental_data(resPast_all, 'Cerrado (Native Vegetation Aggregate)', 'Pasture'))

if resAgr_all:
    results_final.append(get_supplemental_data(resAgr_all, 'Cerrado (Native Vegetation Aggregate)', 'Agriculture'))

# ESTRATIFICADO
for origin, label in lulc_map.items():

    sub_p = df_metricsPast[df_metricsPast.origin_class == origin]
    if not sub_p.empty:
        res = mk_pivot_with_stats(sub_p, 'area_firePast_ha')  # corrigido
        if res:
            results_final.append(get_supplemental_data(res, label, 'Pasture'))

    sub_a = df_metricsAgr[df_metricsAgr.origin_class == origin]
    if not sub_a.empty:
        res = mk_pivot_with_stats(sub_a, 'area_fireAgr_ha')  # corrigido
        if res:
            results_final.append(get_supplemental_data(res, label, 'Agriculture'))

# ---------- dataframe final ----------
df_supplemental_final = pd.DataFrame([r for r in results_final if r is not None])

print("Table S1: Detailed metrics of pre-conversion fire intensification across the Cerrado biome.")

# ---------- formatação ----------
df_display = df_supplemental_final.copy()

df_display['Historical Baseline Burned Area (ha/year)'] = df_display['Historical Baseline Burned Area (ha/year)'].round(0).astype(int)
df_display['Pre-conversion Burned Area (ha/year)'] = df_display['Pre-conversion Burned Area (ha/year)'].round(0).astype(int)
df_display['Relative Fire Increase (%)'] = df_display['Relative Fire Increase (%)'].round(0).astype(int)
df_display['p-value (Welch\'s t-test)'] = df_display['p-value (Welch\'s t-test)'].round(3)

print(df_display.to_string(index=False))
save_table(df_display, "tableS1-pre-conversion-fire-intensification")
# ======================================================
# Dashboard data export (not in the notebook): mean and SD of burned area by
# year relative to conversion (unsmoothed, as returned by mk_pivot_with_stats)
# for the biome and each native vegetation type, and the Figure 6 / Table S1
# metrics, plus the per-cohort relative increases (df_ridge).
# ======================================================
from common import save_json

def _traj(res):
    return {'t_pre': res['pre_m'].index.tolist(), 'pre_m': res['pre_m'].tolist(), 'pre_sd': res['pre_sd'].tolist(),
            't_post': res['post_m'].index.tolist(), 'post_m': res['post_m'].tolist(), 'post_sd': res['post_sd'].tolist()}

trajectories = {}
for df_met, col, target in [(df_metricsPast, 'area_firePast_ha', 'pasture'), (df_metricsAgr, 'area_fireAgr_ha', 'agriculture')]:
    trajectories[target] = {'All': _traj(mk_pivot_with_stats(df_met, col))}
    for orig, lbl in lulc_map.items():
        sub = df_met[df_met.origin_class == orig]
        if not sub.empty:
            trajectories[target][lbl] = _traj(mk_pivot_with_stats(sub, col))

save_json({
    'trajectories': trajectories,
    'increase': df_auto.to_dict(orient='records'),
    'table_s1': df_supplemental_final.to_dict(orient='records'),
    'cohorts': df_ridge[['origin_label', 'Target', 'rel_increase']].to_dict(orient='records'),
}, 'fig4-6')
