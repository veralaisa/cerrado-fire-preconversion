"""Run every analysis script and write build/manifest.json for the dashboard.

Each script runs in its own Python process, like a separate Colab notebook, so
style settings in one (e.g. seaborn themes) never leak into another.
A script whose input files are not in the repository yet is recorded as
"missing" (the page shows which files are needed) instead of failing the build.
"""
import json
import os
import subprocess
import sys

from common import BUILD, MISSING_DATA, ROOT

HERE = os.path.dirname(os.path.abspath(__file__))

# What each notebook produces, in the order shown on the page.
OUTPUTS = [
    {"script": "n1_transitions.py", "notebook": "1_analises_transicoes_cerrado.py", "items": [
        {"type": "table", "id": "table1-summary-transitions-fire",
         "title": "Table 1. Statistical summary of LULC transitions and fire metrics (1986–2025)",
         "title_pt": "Tabela 1. Resumo estatístico das transições de uso da terra e das métricas de fogo (1986–2025)"},
        {"type": "figure", "id": "f3-annual-conversion-burned-area",
         "title": "Figure 3. Annual area converted from native vegetation and burned area on converted land",
         "title_pt": "Figura 3. Área anual convertida de vegetação nativa e área queimada na terra convertida"},
    ]},
    {"script": "n2_trajectory.py", "notebook": "2_analises_transicoes_cerrado_trajetory.py", "items": [
        {"type": "figure", "id": "f4-burned-area-conversion-trajectory",
         "title": "Figure 4. Fire trajectories associated with native vegetation conversion to pasture and agriculture",
         "title_pt": "Figura 4. Trajetórias de fogo associadas à conversão de vegetação nativa em pastagem e agricultura"},
        {"type": "figure", "id": "f5-burned-area-conversion-phytophysiognomy-trajectory",
         "title": "Figure 5. Fire trajectories by native vegetation type",
         "title_pt": "Figura 5. Trajetórias de fogo por fitofisionomia"},
        {"type": "figure", "id": "f6-burned-area-increase-pre-conversion",
         "title": "Figure 6. Pre-conversion fire intensification relative to the historical baseline",
         "title_pt": "Figura 6. Intensificação do fogo antes da conversão em relação à linha de base histórica"},
        {"type": "table", "id": "tableS1-pre-conversion-fire-intensification",
         "title": "Table S1. Detailed metrics of pre-conversion fire intensification",
         "title_pt": "Tabela S1. Métricas detalhadas da intensificação do fogo antes da conversão"},
    ]},
    {"script": "n3_frequency.py", "notebook": "3_analises_transicoes_cerrado_trajetory_frequency_col11.py", "items": [
        {"type": "figure", "id": "f7-fire-frequency-change-in-conversion-col11",
         "title": "Figure 7. Burned area by fire frequency class before and after conversion",
         "title_pt": "Figura 7. Área queimada por classe de frequência de fogo antes e depois da conversão"},
    ]},
    {"script": "n4_monthly.py", "notebook": "4_analises_mensal_transicoes_cerrado.py", "items": [
        {"type": "figure", "id": "f9-fire-seasonality-change-in-conversion",
         "title": "Figure 9. Normalized fire seasonality within converted pixels",
         "title_pt": "Figura 9. Sazonalidade normalizada do fogo nos pixels convertidos"},
    ]},
    {"script": "n5_hex_maps.py", "notebook": "5_analises_transicoes_freq_hexagono20km.py", "items": [
        {"type": "figure", "id": "f5-maps-fire-frequency-change-v2",
         "title": "Maps. Relative change in fire frequency per 20-km hexagon",
         "title_pt": "Mapas. Mudança relativa da frequência de fogo por hexágono de 20 km"},
    ]},
    {"script": "n1b_table2.py", "notebook": "1_analises_transicoes_cerrado.py",
     "page": "new", "items": [
        {"type": "table", "id": "table2-conversion-fire-year0",
         "title": "Table 2. Native vegetation conversion to pasture and agriculture and burned area in the conversion year in the Cerrado, 1986–2025",
         "title_pt": "Tabela 2. Conversão da vegetação nativa e área queimada no ano da conversão (1986–2025)"},
    ]},
    {"script": "n2e_every_fire.py", "notebook": "2_analises_transicoes_cerrado_trajetory.py",
     "page": "new", "items": [
        {"type": "table", "id": "tableSE-every-fire", "figure": 6, "kind": "corrected",
         "title": "Table S1 · mean annual burned area, in hectares and % of the converted area (conversions 1986–2025)",
         "title_pt": "Tabela S1 · área queimada média anual, em hectares e em % da área convertida (conversões 1986–2025)"},
    ]},
    {"script": "n3c_frequency_share.py", "notebook": "3_analises_transicoes_cerrado_trajetory_frequency_col11.py",
     "page": "new", "items": [
        {"type": "table", "id": "tableS7-frequency-share", "figure": 7, "kind": "complementary",
         "title": "Table S · converted area by number of fires in the 5 years before and after conversion (conversions 1986–2025)",
         "title_pt": "Tabela S · área convertida por número de fogos nos 5 anos antes e depois da conversão (conversões 1986–2025)"},
    ]},
    {"script": "n2g_same_year.py", "notebook": "2_analises_transicoes_cerrado_trajetory.py",
     "page": "new", "items": []},
    {"script": "n2h_own_baseline.py", "notebook": "2_analises_transicoes_cerrado_trajetory.py",
     "page": "new", "items": []},
    {"script": "n2i_did_baseline.py", "notebook": "2_analises_transicoes_cerrado_trajetory.py",
     "page": "new", "items": [
        {"type": "table", "id": "tableDID-periods", "figure": 4, "kind": "corrected",
         "title": "Table S · fire before and after conversion against the year-corrected baseline (conversions 1991–2025)",
         "title_pt": "Tabela S · fogo antes e depois da conversão em relação à linha de base corrigida pelo ano (conversões 1991–2025)"},
        {"type": "table", "id": "tableDID-by-type", "figure": 6, "kind": "corrected",
         "title": "Table S · baseline → observed burned area (% of the converted area per year) and change in % [95% CI], by native vegetation type",
         "title_pt": "Tabela S · linha de base → área queimada observada (% da área convertida por ano) e mudança em % [IC 95%], por fitofisionomia"},
        {"type": "table", "id": "tableDID-three-baselines", "figure": 6, "kind": "corrected",
         "title": "Table S · change before conversion with the three baselines, in % [95% CI]",
         "title_pt": "Tabela S · mudança antes da conversão com as três linhas de base, em % [IC 95%]"},
    ]},
    {"script": "n2j_before_after.py", "notebook": "2_analises_transicoes_cerrado_trajetory.py",
     "page": "new", "items": [
        {"type": "table", "id": "tableBA-before-after", "figure": 6, "kind": "corrected",
         "title": "Table S · burned area in the 5 years before and the 5 years after conversion, without a baseline (conversions 1990–2020)",
         "title_pt": "Tabela S · área queimada nos 5 anos antes e nos 5 anos depois da conversão, sem linha de base (conversões 1990–2020)"},
    ]},
    {"script": "n2f_boxes.py", "notebook": "2_analises_transicoes_cerrado_trajetory.py",
     "page": "new", "items": [
        {"type": "figure", "id": "fE4-boxes", "figure": 4, "kind": "complementary",
         "title": "Figure 4 · distribution per year", "title_pt": "Figura 4 · distribuição por ano"},
        {"type": "figure", "id": "fE5-boxes-by-vegetation", "figure": 5, "kind": "complementary",
         "title": "Figure 5 · distribution per year", "title_pt": "Figura 5 · distribuição por ano"},
        {"type": "figure", "id": "fE5p-boxes-by-period", "figure": 5, "kind": "complementary",
         "title": "Figure 5 · by period of conversion", "title_pt": "Figura 5 · por período de conversão"},
    ]},
    {"script": "n2b_corrected.py", "notebook": "2_analises_transicoes_cerrado_trajetory.py",
     "page": "new", "items": [
        {"type": "figure", "id": "fB4-burned-area-trajectory-corrected", "figure": 4, "kind": "corrected",
         "title": "Figure 4 · corrected", "title_pt": "Figura 4 · corrigida"},
        {"type": "figure", "id": "fB5-burned-area-by-vegetation-corrected", "figure": 5, "kind": "corrected",
         "title": "Figure 5 · corrected", "title_pt": "Figura 5 · corrigida"},
        {"type": "figure", "id": "fB6-burned-area-increase-corrected", "figure": 6, "kind": "corrected",
         "title": "Figure 6 · corrected", "title_pt": "Figura 6 · corrigida"},
        {"type": "table", "id": "tableSB-corrected-intensification", "figure": 6, "kind": "corrected",
         "title": "Table S1 · previous version (nearest fire only)", "title_pt": "Tabela S1 · versão anterior (só o fogo mais próximo)"},
    ]},
    {"script": "n2c_fraction.py", "notebook": "2_analises_transicoes_cerrado_trajetory.py",
     "page": "new", "items": [
        {"type": "figure", "id": "fC4-burned-fraction-trajectory", "figure": 4, "kind": "complementary",
         "title": "Figure S4 · complementary, burned fraction",
         "title_pt": "Figura S4 · complementar, fração queimada"},
        {"type": "figure", "id": "fC5-burned-fraction-by-vegetation", "figure": 5, "kind": "complementary",
         "title": "Figure S5 · complementary, burned fraction",
         "title_pt": "Figura S5 · complementar, fração queimada"},
        {"type": "figure", "id": "fC6-burned-fraction-increase", "figure": 6, "kind": "complementary",
         "title": "Figure S6 · complementary, burned fraction",
         "title_pt": "Figura S6 · complementar, fração queimada"},
        {"type": "table", "id": "tableSC-burned-fraction-intensification", "figure": 6, "kind": "complementary",
         "title": "Table S6 · previous version (nearest fire only), burned fraction",
         "title_pt": "Tabela S6 · versão anterior (só o fogo mais próximo), fração queimada"},
    ]},
    {"script": "n3b_frequency_5yr.py", "notebook": "3_analises_transicoes_cerrado_trajetory_frequency_col11.py",
     "page": "new", "items": [
        {"type": "figure", "id": "fB7-fire-frequency-equal-windows", "figure": 7, "kind": "complementary",
         "title": "Figure S7 · complementary, windows of equal length",
         "title_pt": "Figura S7 · complementar, janelas de mesmo comprimento"},
        {"type": "table", "id": "tableSB7-frequency-equal-windows", "figure": 7, "kind": "complementary",
         "title": "Table S7 · burned area by number of fires",
         "title_pt": "Tabela S7 · área queimada por número de fogos"},
    ]},
    {"script": "n2d_balanced.py", "notebook": "2_analises_transicoes_cerrado_trajetory.py",
     "page": "improvements", "items": [
        {"type": "figure", "id": "fS-fixed-groups",
         "title": "Change from the baseline with fixed conversion groups (1995–2014)",
         "title_pt": "Mudança em relação à linha de base com grupos fixos de conversão (1995–2014)"},
        {"type": "table", "id": "tableSD-fixed-groups",
         "title": "Fixed groups and all conversions",
         "title_pt": "Grupos fixos e todas as conversões"},
    ]},
    {"script": "n2l_fixed_groups_31.py", "notebook": "", "page": "improvements", "items": [
        {"type": "figure", "id": "fS-fixed-groups-31",
         "title": "Fire 5 years before and after conversion with fixed conversion groups (1990–2020)",
         "title_pt": "Fogo 5 anos antes e depois da conversão com grupos fixos de conversão (1990–2020)"},
        {"type": "table", "id": "tableSD-fixed-groups-31",
         "title": "Fixed groups, 1990–2020", "title_pt": "Grupos fixos, 1990–2020"},
    ]},
    {"script": "n2k_event_study.py", "notebook": "", "page": "new", "items": [
        {"type": "table", "id": "tableES-event-study", "figure": 6, "kind": "corrected",
         "title": "Table S · segmented regression of fire from 5 years before to 5 years after conversion, with placebo test (conversions 1990–2012)",
         "title_pt": "Tabela S · regressão segmentada do fogo de 5 anos antes a 5 anos depois da conversão, com teste placebo (conversões 1990–2012)"},
    ]},
    {"script": "n2m_windows.py", "notebook": "", "page": "methodology", "items": [
        {"type": "table", "id": "tableWIN-onset",
         "title": "Table S8. Change in burned area before conversion relative to a baseline that ends 11 years before it",
         "title_pt": "Tabela S8. Mudança na área queimada antes da conversão em relação a uma linha de base que termina 11 anos antes"},
        {"type": "table", "id": "tableWIN-windows",
         "title": "Table S9. Change after conversion with windows of 3 to 15 years",
         "title_pt": "Tabela S9. Mudança depois da conversão com janelas de 3 a 15 anos"},
    ]},
    {"script": "n6_tests.py", "notebook": "", "page": "new", "items": []},
    {"script": "n0_workflow.py", "notebook": "", "page": "methodology", "items": [
        {"type": "figure", "id": "m2-workflow",
         "title": "Figure 2. Methodological workflow", "title_pt": "Figura 2. Fluxograma metodológico"},
        {"type": "figure", "id": "m3-same-year-baseline",
         "title": "Figure S4. Comparison areas of the baseline", "title_pt": "Figura S4. Áreas de comparação da linha de base"},
    ]},
]


def main():
    os.makedirs(BUILD, exist_ok=True)
    env = dict(os.environ, PYTHONIOENCODING="utf-8", PYTHONUTF8="1")
    failed = False
    for entry in OUTPUTS:
        print(f"=== {entry['script']}", flush=True)
        proc = subprocess.run([sys.executable, entry["script"]], cwd=HERE, env=env,
                              capture_output=True, text=True, encoding="utf-8")
        print(proc.stdout, end="")
        print(proc.stderr, end="", file=sys.stderr)
        if proc.returncode == 0:
            entry["status"] = "ok"
        elif proc.returncode == MISSING_DATA:
            entry["status"] = "missing"
            entry["message"] = next((l for l in proc.stdout.splitlines() if l.startswith("MISSING DATA")), "")
        else:
            entry["status"] = "error"
            entry["message"] = (proc.stderr.strip().splitlines() or ["unknown error"])[-1]
            failed = True
        print(f"--> {entry['status']}", flush=True)

    with open(os.path.join(BUILD, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(OUTPUTS, f, ensure_ascii=False, indent=2)

    # A real error (not missing data) fails the build so it gets noticed.
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
