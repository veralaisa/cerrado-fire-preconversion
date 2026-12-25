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
     "page": "new", "items": []},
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
     "page": "new", "items": []},
    {"script": "n2j_before_after.py", "notebook": "2_analises_transicoes_cerrado_trajetory.py",
     "page": "new", "items": [
        {"type": "table", "id": "tableBA-before-after", "figure": 6, "kind": "corrected",
         "title": "Table S1. Burned area in the five years before and after native vegetation conversion, by native vegetation type (conversions of 1990–2020)",
         "title_pt": "Tabela S1. Área queimada nos cinco anos antes e depois da conversão da vegetação nativa, por fitofisionomia (conversões de 1990–2020)"},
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
     "page": "new", "items": []},
    {"script": "n2c_fraction.py", "notebook": "2_analises_transicoes_cerrado_trajetory.py",
     "page": "new", "items": []},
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
     "page": "improvements", "items": []},
    {"script": "n2l_fixed_groups_31.py", "notebook": "", "page": "improvements", "items": [
        {"type": "figure", "id": "fS-fixed-groups-31",
         "title": "Fire 5 years before and after conversion with fixed conversion groups (1990–2020)",
         "title_pt": "Fogo 5 anos antes e depois da conversão com grupos fixos de conversão (1990–2020)"},
        {"type": "table", "id": "tableSD-fixed-groups-31",
         "title": "Fixed groups, 1990–2020", "title_pt": "Grupos fixos, 1990–2020"},
    ]},
    {"script": "n2k_event_study.py", "notebook": "", "page": "new", "items": []},
    {"script": "n2m_windows.py", "notebook": "", "page": "methodology", "items": [
        {"type": "table", "id": "tableWIN-onset",
         "title": "Table S8. Change in burned area before conversion relative to the past of the same areas (t ≤ −11)",
         "title_pt": "Tabela S8. Mudança na área queimada antes da conversão em relação ao passado das mesmas áreas (t ≤ −11)"},
        {"type": "table", "id": "tableWIN-windows",
         "title": "Table S9. Change after conversion with windows of 3 to 15 years",
         "title_pt": "Tabela S9. Mudança depois da conversão com janelas de 3 a 15 anos"},
    ]},
    {"script": "n2n_period_length.py", "notebook": "", "page": "improvements", "items": [
        {"type": "figure", "id": "fS-period-length",
         "title": "Figure S5. Length of the period and change in burned area", "title_pt": "Figura S5. Tamanho do período e mudança na área queimada"},
        {"type": "table", "id": "tableS11-period-length",
         "title": "Table S11. Change in burned area before conversion for periods of 3 to 15 years",
         "title_pt": "Tabela S11. Mudança na área queimada antes da conversão com períodos de 3 a 15 anos"},
    ]},
    {"script": "n6_tests.py", "notebook": "", "page": "new", "items": [
        {"type": "table", "id": "tableS10-slope-before-conversion",
         "title": "Table S10. Linear slope of the percentage of the converted area burned in the five years before conversion, with statistical test (Figures 4 and 5; conversions of 1995–2015)",
         "title_pt": "Tabela S10. Inclinação linear da porcentagem da área convertida queimada nos cinco anos antes da conversão, com teste estatístico (Figuras 4 e 5; conversões de 1995–2015)"},
    ]},
    {"script": "n0_workflow.py", "notebook": "", "page": "methodology", "items": [
        {"type": "figure", "id": "m2-workflow",
         "title": "Figure 2. Methodological workflow", "title_pt": "Figura 2. Fluxograma metodológico"},
        {"type": "figure", "id": "m3-comparison-areas",
         "title": "Figure S4. Comparison areas for the calendar year", "title_pt": "Figura S4. Áreas de comparação para o ano do calendário"},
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
