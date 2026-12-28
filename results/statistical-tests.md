# Statistical tests

Written by `analysis/fig9_tableS4_tests.py`. Values in brackets are 95% confidence intervals; bold rows have p (Holm) < 0.05.

## Figure S3. Trend from 1986 to 2025

| Converted to | Native vegetation | Series | Slope per year [95% CI] | p | p (Holm) |
|---|---|---|---|---|---|
| **Pasture** | **Forest** | **Converted area (% of the mean)** | **−3.32 [−4.18, −2.39]** | **< 0.001** | **0.002** |
| Pasture | Forest | Burned / converted (percentage points) | +0.10 [+0.02, +0.18] | 0.018 | 0.18 |
| **Pasture** | **Savanna** | **Converted area (% of the mean)** | **−2.83 [−3.40, −2.24]** | **< 0.001** | **0.002** |
| Pasture | Savanna | Burned / converted (percentage points) | −0.01 [−0.03, +0.01] | 0.29 | 1.00 |
| Pasture | Grassland | Converted area (% of the mean) | +0.03 [−0.53, +0.64] | 0.97 | 1.00 |
| **Pasture** | **Grassland** | **Burned / converted (percentage points)** | **−0.04 [−0.07, −0.02]** | **< 0.001** | **0.004** |
| **Pasture** | **Wetlands** | **Converted area (% of the mean)** | **−2.13 [−3.02, −1.18]** | **0.002** | **0.018** |
| Pasture | Wetlands | Burned / converted (percentage points) | +0.00 [−0.04, +0.04] | 0.99 | 1.00 |
| Agriculture | Forest | Converted area (% of the mean) | −2.07 [−3.49, −0.61] | 0.022 | 0.20 |
| Agriculture | Forest | Burned / converted (percentage points) | −0.05 [−0.10, +0.01] | 0.090 | 0.54 |
| Agriculture | Savanna | Converted area (% of the mean) | −2.34 [−3.83, −0.79] | 0.016 | 0.18 |
| Agriculture | Savanna | Burned / converted (percentage points) | +0.01 [−0.03, +0.05] | 0.67 | 1.00 |
| **Agriculture** | **Grassland** | **Converted area (% of the mean)** | **−4.37 [−5.46, −3.31]** | **< 0.001** | **0.002** |
| Agriculture | Grassland | Burned / converted (percentage points) | −0.15 [−0.30, +0.01] | 0.025 | 0.20 |
| Agriculture | Wetlands | Converted area (% of the mean) | −1.50 [−2.43, −0.56] | 0.047 | 0.33 |
| Agriculture | Wetlands | Burned / converted (percentage points) | +0.17 [−0.08, +0.43] | 0.19 | 0.93 |

Sen’s slope (median change per year); 95% CI and p of the Mann–Kendall statistic from an AR(1) sieve bootstrap, which accounts for autocorrelation. Hectares are divided by the mean of the 40 years.

## Figure S3. Trend from 1986 to 2025, both destinations together

| Native vegetation | Series | Slope per year [95% CI] | p | p (Holm) |
|---|---|---|---|---|
| **Forest** | **Converted area (% of the mean)** | **−3.36 [−4.22, −2.43]** | **< 0.001** | **< 0.001** |
| Forest | Burned / converted (percentage points) | +0.08 [+0.01, +0.16] | 0.023 | 0.091 |
| **Savanna** | **Converted area (% of the mean)** | **−2.78 [−3.33, −2.20]** | **< 0.001** | **< 0.001** |
| Savanna | Burned / converted (percentage points) | −0.02 [−0.03, +0.00] | 0.13 | 0.39 |
| Grassland | Converted area (% of the mean) | −1.09 [−2.11, +0.03] | 0.22 | 0.45 |
| **Grassland** | **Burned / converted (percentage points)** | **−0.09 [−0.14, −0.04]** | **< 0.001** | **0.001** |
| **Wetlands** | **Converted area (% of the mean)** | **−2.10 [−3.07, −1.04]** | **0.003** | **0.017** |
| Wetlands | Burned / converted (percentage points) | +0.03 [−0.03, +0.08] | 0.42 | 0.45 |

Sen’s slope (median change per year); 95% CI and p of the Mann–Kendall statistic from an AR(1) sieve bootstrap, which accounts for autocorrelation. Hectares are divided by the mean of the 40 years.

## Figure 4. Is fire rising in the 5 years before conversion?

| Converted to | Slope from t = −5 to −1, percentage points per year [95% CI] | Peak year, t = −5 to −1 (% of draws with the same peak) | p | p (Holm) |
|---|---|---|---|---|
| Pasture | +0.08 [−0.25, +0.36] | −1 (56%) | 0.57 | 1.00 |
| Agriculture | +0.12 [−0.58, +0.79] | −2 (97%) | 0.72 | 1.00 |

Conversions of 1990–2020 (fixed group), observed in all the years from t = −5 to t = −1. p is for the slope.

## Figure 5. Is fire rising in the 5 years before conversion?

| Converted to | Native vegetation | Slope from t = −5 to −1, percentage points per year [95% CI] | Peak year, t = −5 to −1 (% of draws with the same peak) | p | p (Holm) |
|---|---|---|---|---|---|
| **Pasture** | **Forest** | **+0.90 [+0.54, +1.31]** | **−1 (100%)** | **< 0.001** | **0.004** |
| Pasture | Savanna | −0.24 [−0.59, +0.06] | −5 (51%) | 0.15 | 0.61 |
| **Pasture** | **Grassland** | **−0.60 [−0.91, −0.30]** | **−5 (97%)** | **< 0.001** | **0.004** |
| Pasture | Wetlands | −0.22 [−0.60, +0.19] | −5 (53%) | 0.31 | 0.93 |
| **Agriculture** | **Forest** | **+2.12 [+1.38, +2.83]** | **−1 (54%)** | **< 0.001** | **0.004** |
| Agriculture | Savanna | +0.05 [−0.72, +0.74] | −2 (98%) | 0.88 | 0.93 |
| **Agriculture** | **Grassland** | **−1.51 [−2.39, −0.61]** | **−5 (55%)** | **< 0.001** | **0.004** |
| Agriculture | Wetlands | +0.28 [−0.33, +0.96] | −2 (52%) | 0.37 | 0.93 |

Conversions of 1990–2020 (fixed group), observed in all the years from t = −5 to t = −1. p is for the slope.

## Figure 6. 5 years after compared with 5 years before

| Converted to | Native vegetation | Change (%) [95% CI] | p | p (Holm) |
|---|---|---|---|---|
| **Pasture** | **All native vegetation** | **−53 [−59, −47]** | **< 0.001** | **< 0.001** |
| **Agriculture** | **All native vegetation** | **−77 [−82, −71]** | **< 0.001** | **< 0.001** |

Conversions of 1990–2020, observed in all the years of both periods. Block bootstrap over conversion years.

## Figure 6. 5 years after compared with 5 years before, by native vegetation type

| Converted to | Native vegetation | Change (%) [95% CI] | p | p (Holm) |
|---|---|---|---|---|
| **Pasture** | **Forest** | **−26 [−40, −13]** | **< 0.001** | **0.004** |
| **Pasture** | **Savanna** | **−59 [−65, −54]** | **< 0.001** | **0.004** |
| **Pasture** | **Grassland** | **−64 [−70, −57]** | **< 0.001** | **0.004** |
| **Pasture** | **Wetlands** | **−47 [−55, −37]** | **< 0.001** | **0.004** |
| **Agriculture** | **Forest** | **−69 [−76, −60]** | **< 0.001** | **0.004** |
| **Agriculture** | **Savanna** | **−81 [−84, −76]** | **< 0.001** | **0.004** |
| **Agriculture** | **Grassland** | **−65 [−80, −55]** | **< 0.001** | **0.004** |
| **Agriculture** | **Wetlands** | **−29 [−45, −15]** | **< 0.001** | **0.004** |

Conversions of 1990–2020, observed in all the years of both periods. Block bootstrap over conversion years.

## Figure 7. Did the area with each number of years with fire change?

| Converted to | Years with fire | Before (% of the area) | After (% of the area) | Change (%) [95% CI] | p | p (Holm) |
|---|---|---|---|---|---|---|
| **Pasture** | **2 or more** | **21.4** | **6.5** | **−70 [−80, −55]** | **< 0.001** | **0.011** |
| **Pasture** | **1** | **19.3** | **11.3** | **−41 [−47, −36]** | **< 0.001** | **0.011** |
| **Pasture** | **2** | **8.9** | **3.4** | **−61 [−70, −52]** | **< 0.001** | **0.011** |
| **Pasture** | **3** | **4.6** | **1.4** | **−70 [−79, −57]** | **< 0.001** | **0.011** |
| **Pasture** | **4** | **2.7** | **0.7** | **−74 [−84, −58]** | **< 0.001** | **0.011** |
| **Pasture** | **5** | **1.6** | **0.4** | **−77 [−87, −58]** | **< 0.001** | **0.011** |
| **Pasture** | **6** | **1.1** | **0.2** | **−80 [−90, −58]** | **< 0.001** | **0.011** |
| **Pasture** | **7** | **0.7** | **0.1** | **−82 [−91, −57]** | **0.001** | **0.011** |
| **Pasture** | **8** | **0.5** | **0.1** | **−83 [−93, −57]** | **0.002** | **0.011** |
| **Pasture** | **9** | **0.4** | **0.1** | **−85 [−94, −59]** | **0.002** | **0.011** |
| **Pasture** | **10 or more** | **1.0** | **0.1** | **−89 [−96, −59]** | **0.004** | **0.012** |
| **Agriculture** | **2 or more** | **55.7** | **9.4** | **−83 [−88, −74]** | **< 0.001** | **0.011** |
| Agriculture | 1 | 18.3 | 14.1 | −23 [−38, +0] | 0.052 | 0.052 |
| **Agriculture** | **2** | **13.1** | **4.2** | **−68 [−72, −63]** | **< 0.001** | **0.011** |
| **Agriculture** | **3** | **10.0** | **1.7** | **−83 [−86, −77]** | **< 0.001** | **0.011** |
| **Agriculture** | **4** | **7.8** | **1.0** | **−88 [−92, −80]** | **< 0.001** | **0.011** |
| **Agriculture** | **5** | **6.2** | **0.6** | **−90 [−95, −81]** | **< 0.001** | **0.011** |
| **Agriculture** | **6** | **5.0** | **0.4** | **−92 [−96, −81]** | **< 0.001** | **0.011** |
| **Agriculture** | **7** | **3.9** | **0.3** | **−92 [−96, −80]** | **< 0.001** | **0.011** |
| **Agriculture** | **8** | **2.9** | **0.2** | **−92 [−97, −77]** | **< 0.001** | **0.011** |
| **Agriculture** | **9** | **2.0** | **0.2** | **−90 [−97, −70]** | **0.001** | **0.011** |
| **Agriculture** | **10 or more** | **4.9** | **0.7** | **−85 [−96, −45]** | **0.008** | **0.016** |

Conversions of 1990–2020, all the years observed, with the same weight for each conversion year. The chi-square test on hectares is not used: it treats each hectare as independent and is always significant.

## Figure 9. Did the share of each month change?

| Converted to | Month | Before (%) | After (%) | Difference, percentage points [95% CI] | p | p (Holm) |
|---|---|---|---|---|---|---|
| **Pasture** | **Jan** | **0.4** | **1.2** | **+0.8 [+0.5, +1.1]** | **< 0.001** | **0.012** |
| **Pasture** | **Feb** | **0.1** | **0.3** | **+0.2 [+0.1, +0.2]** | **< 0.001** | **0.012** |
| **Pasture** | **Mar** | **0.1** | **0.2** | **+0.1 [+0.1, +0.2]** | **< 0.001** | **0.012** |
| **Pasture** | **Apr** | **0.1** | **0.4** | **+0.3 [+0.2, +0.4]** | **< 0.001** | **0.012** |
| **Pasture** | **May** | **0.6** | **1.4** | **+0.8 [+0.6, +1.0]** | **< 0.001** | **0.012** |
| Pasture | Jun | 2.8 | 2.6 | −0.3 [−0.6, +0.1] | 0.15 | 0.69 |
| **Pasture** | **Jul** | **11.3** | **6.0** | **−5.3 [−6.1, −4.4]** | **< 0.001** | **0.012** |
| **Pasture** | **Aug** | **27.6** | **16.3** | **−11.3 [−12.6, −10.1]** | **< 0.001** | **0.012** |
| Pasture | Sep | 36.3 | 36.5 | +0.2 [−1.1, +1.4] | 0.75 | 1.00 |
| **Pasture** | **Oct** | **16.1** | **25.7** | **+9.6 [+8.8, +10.4]** | **< 0.001** | **0.012** |
| **Pasture** | **Nov** | **3.4** | **6.9** | **+3.5 [+2.9, +4.1]** | **< 0.001** | **0.012** |
| **Pasture** | **Dec** | **1.1** | **2.4** | **+1.3 [+1.0, +1.6]** | **< 0.001** | **0.012** |
| **Agriculture** | **Jan** | **1.0** | **2.6** | **+1.6 [+0.9, +2.2]** | **< 0.001** | **0.012** |
| **Agriculture** | **Feb** | **0.3** | **0.8** | **+0.5 [+0.3, +0.7]** | **< 0.001** | **0.012** |
| **Agriculture** | **Mar** | **0.2** | **1.7** | **+1.5 [+1.1, +2.0]** | **< 0.001** | **0.012** |
| **Agriculture** | **Apr** | **0.4** | **4.3** | **+4.0 [+2.9, +5.2]** | **< 0.001** | **0.012** |
| **Agriculture** | **May** | **1.2** | **9.6** | **+8.4 [+6.4, +10.4]** | **< 0.001** | **0.012** |
| **Agriculture** | **Jun** | **4.9** | **10.2** | **+5.3 [+4.3, +6.4]** | **< 0.001** | **0.012** |
| Agriculture | Jul | 13.1 | 11.7 | −1.4 [−3.0, +0.6] | 0.14 | 0.69 |
| **Agriculture** | **Aug** | **29.0** | **16.1** | **−12.9 [−14.7, −11.2]** | **< 0.001** | **0.012** |
| **Agriculture** | **Sep** | **29.1** | **20.8** | **−8.3 [−11.5, −4.8]** | **< 0.001** | **0.012** |
| Agriculture | Oct | 14.5 | 14.9 | +0.3 [−1.2, +1.9] | 0.67 | 1.00 |
| Agriculture | Nov | 5.1 | 4.8 | −0.4 [−1.1, +0.4] | 0.35 | 1.00 |
| **Agriculture** | **Dec** | **1.3** | **2.6** | **+1.3 [+0.9, +1.8]** | **< 0.001** | **0.012** |

Conversions of 1990–2020. Figure 9 shows an asterisk only for significant changes of at least 2 percentage points.
