// Titles and captions of the figures, as in the manuscript (always in English), and one sentence on what each figure shows.
//   name     short title above the figure and in the menu; title: full title, which opens the caption; titlePt: its translation
//   caption  text after the title; captionPt: its translation, folded below it in the Portuguese page ("Ver tradução")
//   shows    what the figure shows: one sentence of up to 25 words, only with what is in the manuscript
const CAPTIONS = {
    fig3: {
        name: { en: 'Annual conversion and burned area', pt: 'Conversão anual e área queimada' },
        n: 'Figure 3', title: 'Annual conversion of native vegetation to pasture and agriculture and burned area in the conversion year in the Cerrado (1986–2025)',
        titlePt: 'Conversão anual da vegetação nativa em pastagem e agricultura e área queimada no ano da conversão no Cerrado (1986–2025)',
        caption: '(a) Area converted in each year; bars are stacked, and their height is the total converted area. (b) Percentage of the converted area that burned in the conversion year. Dashed lines indicate the area-weighted mean for 1986–2025 (3.0% for pasture and 4.6% for agriculture).',
        captionPt: '(a) Área convertida em cada ano; as barras são empilhadas, e a altura é a área convertida total. (b) Porcentagem da área convertida que queimou no ano da conversão. As linhas tracejadas indicam a média ponderada pela área de 1986–2025 (3,0% para pastagem e 4,6% para agricultura).',
        shows: { en: 'Annual conversion declined over the period, and the percentage burned in the conversion year was higher in agriculture (4.6%) than in pasture (3.0%).', pt: 'A conversão anual diminuiu no período, e a porcentagem queimada no ano da conversão foi maior na agricultura (4,6%) do que na pastagem (3,0%).' },
    },
    figS3: {
        name: { en: 'Annual conversion by vegetation type', pt: 'Conversão anual por fitofisionomia' },
        n: 'Figure S3', title: 'Annual conversion of native vegetation and burned area in the conversion year, by native vegetation type, in the Cerrado (1986–2025)',
        titlePt: 'Conversão anual da vegetação nativa e área queimada no ano da conversão, por fitofisionomia, no Cerrado (1986–2025)',
        caption: 'Conversions to pasture and agriculture are combined. (a) Area converted in each year. (b) Percentage of the converted area of each type that burned in the conversion year; the first value in each panel is the percentage for the whole period. Trends are Sen’s slopes; asterisks indicate significant trends (p < 0.05, Mann–Kendall test with Holm correction).',
        captionPt: 'As conversões para pastagem e agricultura estão somadas. (a) Área convertida em cada ano. (b) Porcentagem da área convertida de cada fitofisionomia que queimou no ano da conversão; o primeiro valor em cada painel é a porcentagem de todo o período. As tendências são inclinações de Sen; asteriscos indicam tendências significativas (p < 0,05, teste de Mann–Kendall com correção de Holm).',
        shows: { en: 'Savanna accounted for 63% of the converted area and forest for 28%, whereas grassland and wetlands accounted for 6% and 3%.', pt: 'A Savana representou 63% da área convertida e a Floresta, 28%; o Campo e as Áreas úmidas representaram 6% e 3%.' },
    },
    figS2: {
        name: { en: 'Windows of 3 to 15 years', pt: 'Janelas de 3 a 15 anos' },
        n: 'Figure S2', title: 'Change in burned area after native vegetation conversion to pasture and agriculture in the Cerrado (1985–2025), for windows of 3, 5, 7, 10, and 15 years on each side of conversion',
        titlePt: 'Mudança na área queimada depois da conversão da vegetação nativa em pastagem e agricultura no Cerrado (1985–2025), para janelas de 3, 5, 7, 10 e 15 anos de cada lado da conversão',
        caption: 'Numbers in parentheses are the conversion years with all years observed. The gray band marks the five-year window used in this study. Error bars are 95% confidence intervals, and asterisks indicate significant changes (p < 0.05, block bootstrap).',
        captionPt: 'Os números entre parênteses são os anos de conversão com todos os anos observados. A faixa cinza marca a janela de cinco anos usada neste estudo. As barras de erro são intervalos de confiança de 95%, e os asteriscos indicam mudanças significativas (p < 0,05, bootstrap em blocos).',
        shows: { en: 'The decrease after conversion was significant for all windows, from 3 to 15 years.', pt: 'A queda depois da conversão foi significativa em todas as janelas, de 3 a 15 anos.' },
    },
    fig4: {
        name: { en: 'Fire trajectories', pt: 'Trajetórias do fogo' },
        n: 'Figure 4', title: 'Fire trajectories before and after native vegetation conversion to (a) pasture and (b) agriculture in the Cerrado (1985–2025)',
        titlePt: 'Trajetórias do fogo antes e depois da conversão da vegetação nativa em (a) pastagem e (b) agricultura no Cerrado (1985–2025)',
        caption: 'Bars show the percentage of the converted area that burned in each year relative to conversion (t = 0), calculated as the total burned area divided by the total converted area of the conversion years (1990–2020) observed at t. Dark bars, delimited by dotted lines, show the five years before and after conversion, observed for all 31 conversion years; lighter bars show the other relative years, observed for 5 to 30 of them.',
        captionPt: 'As barras mostram a porcentagem da área convertida que queimou em cada ano relativo à conversão (t = 0), calculada como a área queimada total dividida pela área convertida total dos anos de conversão (1990–2020) observados em t. As barras escuras, delimitadas por linhas pontilhadas, mostram os cinco anos antes e depois da conversão, observados em todos os 31 anos de conversão; as barras mais claras mostram os outros anos relativos, observados em 5 a 30 deles.',
        shows: { en: 'The percentage burned fell from the five years before to the five years after conversion, by 53% in pasture and 77% in agriculture.', pt: 'A porcentagem queimada caiu dos cinco anos antes para os cinco anos depois da conversão: 53% na pastagem e 77% na agricultura.' },
    },
    figS4: {
        name: { en: 'Variability among conversion years', pt: 'Variabilidade entre anos de conversão' },
        n: 'Figure S4', title: 'Variability among conversion years in the percentage of the converted area burned before and after native vegetation conversion to (a) pasture and (b) agriculture in the Cerrado (1985–2025)',
        titlePt: 'Variabilidade, entre os anos de conversão, da porcentagem da área convertida que queimou antes e depois da conversão da vegetação nativa em (a) pastagem e (b) agricultura no Cerrado (1985–2025)',
        caption: 'Boxes show the median and quartiles among conversion years (1990–2020), each contributing one value regardless of its area; whiskers extend up to 1.5 × IQR, and values beyond them are not shown. Solid lines show the area-weighted mean, interrupted at the conversion year (t = 0, gray boxes). Dotted lines delimit the five years before and after conversion, observed for all 31 conversion years; the other relative years are observed for 5 to 30 of them. IQR: interquartile range.',
        captionPt: 'As caixas mostram a mediana e os quartis entre os anos de conversão (1990–2020), cada um com um valor, qualquer que seja sua área; as hastes vão até 1,5 × IQR, e os valores além delas não aparecem. As linhas contínuas mostram a média ponderada pela área, interrompida no ano da conversão (t = 0, caixas cinza). As linhas pontilhadas delimitam os cinco anos antes e depois da conversão, observados em todos os 31 anos de conversão; os outros anos relativos são observados em 5 a 30 deles. IQR: intervalo interquartil.',
        shows: { en: 'The decrease after conversion is also evident in the distribution among conversion years.', pt: 'A queda depois da conversão também aparece na distribuição entre os anos de conversão.' },
    },
    fig5: {
        name: { en: 'Trajectories by vegetation type', pt: 'Trajetórias por fitofisionomia' },
        n: 'Figure 5', title: 'Fire trajectories before and after native vegetation conversion to pasture (a–d) and agriculture (e–h) in the Cerrado (1985–2025), by native vegetation type',
        titlePt: 'Trajetórias do fogo antes e depois da conversão da vegetação nativa em pastagem (a–d) e agricultura (e–h) no Cerrado (1985–2025), por fitofisionomia',
        caption: 'Bars show the percentage of the converted area that burned in each year relative to conversion (t = 0), calculated as in Figure 4. Dark bars, delimited by dotted lines, show the five years before and after conversion, observed for all 31 conversion years (1990–2020); lighter bars show the other relative years, observed for 16 to 30 of them. Asterisks indicate a significant linear slope from t = −5 to t = −1 (p < 0.05, block bootstrap with Holm correction). Y-axis scales differ between rows.',
        captionPt: 'As barras mostram a porcentagem da área convertida que queimou em cada ano relativo à conversão (t = 0), calculada como na Figura 4. As barras escuras, delimitadas por linhas pontilhadas, mostram os cinco anos antes e depois da conversão, observados em todos os 31 anos de conversão (1990–2020); as barras mais claras mostram os outros anos relativos, observados em 16 a 30 deles. Asteriscos indicam inclinação linear significativa de t = −5 a t = −1 (p < 0,05, bootstrap em blocos com correção de Holm). As escalas do eixo y são diferentes entre as linhas de painéis.',
        shows: { en: 'Forest was the only vegetation type in which fire increased significantly toward conversion, both to pasture and to agriculture.', pt: 'A Floresta foi a única fitofisionomia em que o fogo aumentou significativamente em direção à conversão, para pastagem e para agricultura.' },
    },
    fig6: {
        name: { en: 'Burned area before and after conversion', pt: 'Área queimada antes e depois da conversão' },
        n: 'Figure 6', title: 'Burned area before and after native vegetation conversion to (a) pasture and (b) agriculture in the Cerrado (1985–2025)',
        titlePt: 'Área queimada antes e depois da conversão da vegetação nativa em (a) pastagem e (b) agricultura no Cerrado (1985–2025)',
        caption: 'Bars show the mean percentage of the converted area that burned per year in the earlier years (t = −31 to −6), the five years before (t = −5 to −1), and the five years after conversion (t = +1 to +5). All periods include the same areas, converted in 1995–2020 (26 conversion years with at least five earlier years observed). Values above the bars are relative changes from the previous period. Error bars are 95% confidence intervals, and asterisks indicate significant changes (p < 0.05, block bootstrap with Holm correction).',
        captionPt: 'As barras mostram a porcentagem média da área convertida que queimou por ano nos anos anteriores (t = −31 a −6), nos cinco anos antes (t = −5 a −1) e nos cinco anos depois da conversão (t = +1 a +5). Todos os períodos incluem as mesmas áreas, convertidas em 1995–2020 (26 anos de conversão com pelo menos cinco anos anteriores observados). Os valores acima das barras são mudanças relativas em relação ao período anterior. As barras de erro são intervalos de confiança de 95%, e os asteriscos indicam mudanças significativas (p < 0,05, bootstrap em blocos com correção de Holm).',
        shows: { en: 'In forest, burned area doubled before conversion to pasture (+104%) and tripled before agriculture (+211%); after conversion, it decreased in all vegetation types.', pt: 'Na Floresta, a área queimada dobrou antes da pastagem (+104%) e triplicou antes da agricultura (+211%); depois da conversão, caiu em todas as fitofisionomias.' },
    },
    fig7: {
        name: { en: 'Fire frequency', pt: 'Frequência do fogo' },
        n: 'Figure 7', title: 'Fire frequency before and after native vegetation conversion to pasture and agriculture in the Cerrado (1985–2025)',
        titlePt: 'Frequência do fogo antes e depois da conversão da vegetação nativa em pastagem e agricultura no Cerrado (1985–2025)',
        caption: '(a, b) Percentage of the converted area by number of years with fire, considering all years observed before and after conversion to (a) pasture and (b) agriculture. Values in the upper right corners are the percentages of the converted area that burned in two or more years, before and after conversion, and their relative change. (c, d) Relative change in the area of each frequency class after conversion to (c) pasture and (d) agriculture. Values are averages across conversion years (1990–2020) with equal weight, so that the mean number of observed years is the same before and after conversion. Error bars are 95% confidence intervals, and asterisks indicate significant changes (p < 0.05, block bootstrap with Holm correction).',
        captionPt: '(a, b) Porcentagem da área convertida por número de anos com fogo, considerando todos os anos observados antes e depois da conversão em (a) pastagem e (b) agricultura. Os valores nos cantos superiores direitos são as porcentagens da área convertida que queimou em dois ou mais anos, antes e depois da conversão, e a mudança relativa entre elas. (c, d) Mudança relativa da área de cada classe de frequência depois da conversão em (c) pastagem e (d) agricultura. Os valores são médias entre os anos de conversão (1990–2020) com peso igual, de modo que o número médio de anos observados é o mesmo antes e depois da conversão. As barras de erro são intervalos de confiança de 95%, e os asteriscos indicam mudanças significativas (p < 0,05, bootstrap em blocos com correção de Holm).',
        shows: { en: 'The area that burned in two or more years decreased by 70% after conversion to pasture and by 83% after conversion to agriculture.', pt: 'A área que queimou em dois ou mais anos diminuiu 70% depois da conversão em pastagem e 83% depois da conversão em agricultura.' },
    },
    fig8: {
        name: { en: 'Maps of fire frequency change', pt: 'Mapas da mudança na frequência do fogo' },
        n: 'Figure 8', title: 'Normalized Fire Frequency Change (NFFC) after native vegetation conversion to (a) pasture and (b) agriculture in the Cerrado (1985–2025)',
        titlePt: 'Mudança normalizada da frequência do fogo (NFFC) depois da conversão da vegetação nativa em (a) pastagem e (b) agricultura no Cerrado (1985–2025)',
        caption: 'The NFFC is the difference between the mean annual fire frequency after and before conversion divided by their sum (Eq. 1), from −1 (fire only before conversion) to +1 (fire only after conversion). Teal shades indicate a decrease in fire frequency, whereas orange shades indicate an increase; pale yellow indicates values close to zero. Values include all conversion years (1986–2025) and are shown in hexagonal cells of 15 km². White areas represent cells with little or no converted area or without fire in both periods. State boundaries follow the official digital municipal mesh (IBGE 2025).',
        captionPt: 'A NFFC é a diferença entre a frequência média anual do fogo depois e antes da conversão dividida pela soma das duas (Eq. 1), de −1 (fogo só antes da conversão) a +1 (fogo só depois da conversão). Tons de petróleo indicam queda na frequência do fogo, e tons de laranja indicam aumento; amarelo-claro indica valores próximos de zero. Os valores incluem todos os anos de conversão (1986–2025) e são mostrados em células hexagonais de 15 km². As áreas em branco são células com pouca ou nenhuma área convertida ou sem fogo nos dois períodos. Os limites dos estados seguem a malha municipal digital oficial (IBGE 2025).',
        shows: { en: 'Cells where fire frequency decreased contain 82% of the area converted to pasture and 92% of the area converted to agriculture.', pt: 'As células em que a frequência do fogo diminuiu contêm 82% da área convertida em pastagem e 92% da convertida em agricultura.' },
    },
    fig9: {
        name: { en: 'Fire seasonality', pt: 'Sazonalidade do fogo' },
        n: 'Figure 9', title: 'Fire seasonality before and after native vegetation conversion to pasture and agriculture in the Cerrado (1985–2025)',
        titlePt: 'Sazonalidade do fogo antes e depois da conversão da vegetação nativa em pastagem e agricultura no Cerrado (1985–2025)',
        caption: '(a, b) Monthly share of the burned area, considering all years observed before and after conversion to (a) pasture and (b) agriculture. (c, d) Change in the monthly share (after minus before) for (c) pasture and (d) agriculture. Values are averages across conversion years (1990–2020) with equal weight, and error bars are 95% confidence intervals. Only changes of at least 2 percentage points are labeled; asterisks indicate significant changes (p < 0.05, block bootstrap with Holm correction).',
        captionPt: '(a, b) Proporção mensal da área queimada, considerando todos os anos observados antes e depois da conversão em (a) pastagem e (b) agricultura. (c, d) Mudança da proporção mensal (depois menos antes) em (c) pastagem e (d) agricultura. Os valores são médias entre os anos de conversão (1990–2020) com peso igual, e as barras de erro são intervalos de confiança de 95%. Só as mudanças de pelo menos 2 pontos percentuais têm o valor escrito; os asteriscos indicam mudanças significativas (p < 0,05, bootstrap em blocos com correção de Holm).',
        shows: { en: 'After conversion, the share of burning increased in October–November in pasture and in April–June in agriculture.', pt: 'Depois da conversão, a parcela da queima aumentou em outubro–novembro na pastagem e em abril–junho na agricultura.' },
    },
    // images made by analysis/fig2_figS1_workflow.py
    fig2: {
        name: { en: 'Methodological workflow', pt: 'Fluxograma metodológico' },
        n: 'Figure 2', title: 'Methodological workflow for reconstructing fire histories relative to native vegetation conversion in the Cerrado (1985–2025)',
        titlePt: 'Fluxograma metodológico para reconstruir o histórico do fogo em relação à conversão da vegetação nativa no Cerrado (1985–2025)',
        caption: '(1) Input datasets and study area. (2) Temporal alignment: (a) time relative to conversion (t), with the earlier years, the five years before, and the five years after conversion; (b) conversion trajectories for all native vegetation and for each native vegetation type. Only direct conversions are analyzed. (3) Analytical steps: (a) conversion and burned area in the conversion year; (b) fire before and after conversion; (c) fire frequency and Normalized Fire Frequency Change (NFFC) in hexagonal cells; (d) fire seasonality; and (e) confidence intervals and robustness checks. Labels on the right give the conversion years used in each step (n, number of conversion years). The hexagon map is illustrative.',
        captionPt: '(1) Dados de entrada e área de estudo. (2) Alinhamento temporal: (a) tempo relativo à conversão (t), com os anos anteriores, os cinco anos antes e os cinco anos depois da conversão; (b) trajetórias de conversão para toda a vegetação nativa e para cada fitofisionomia. Só as conversões diretas são analisadas. (3) Etapas da análise: (a) conversão e área queimada no ano da conversão; (b) fogo antes e depois da conversão; (c) frequência do fogo e mudança normalizada da frequência do fogo (NFFC) em células hexagonais; (d) sazonalidade do fogo; e (e) intervalos de confiança e verificações de robustez. Os rótulos à direita trazem os anos de conversão usados em cada etapa (n, número de anos de conversão). O mapa de hexágonos é ilustrativo.',
    },
    figS1: {
        name: { en: 'Conversion years compared', pt: 'Anos de conversão comparados' },
        n: 'Figure S1', title: 'Conversion years used to compare fire before and after native vegetation conversion in the Cerrado',
        titlePt: 'Anos de conversão usados para comparar o fogo antes e depois da conversão da vegetação nativa no Cerrado',
        caption: '(a) Each row is one conversion year (examples; dots indicate the years between them) and each cell is one calendar year, from five years before (t = −5) to five years after conversion (t = +5). Only areas converted in 1990–2020 have all these years within the fire record (1985–2025, shaded). Areas converted in 1986–1989 and 2021–2025 (lighter rows) were excluded because some of these years were not observed (dashed cells). (b) Conversion years compared (dark bars) and excluded (light bars), and percentage of the total converted area retained, with windows of 3 to 15 years before and after conversion. The highlighted row is the window used in this study.',
        captionPt: '(a) Cada linha é um ano de conversão (exemplos; os pontos indicam os anos entre eles) e cada célula é um ano-calendário, de cinco anos antes (t = −5) a cinco anos depois da conversão (t = +5). Só as áreas convertidas em 1990–2020 têm todos esses anos dentro do registro de fogo (1985–2025, sombreado). As áreas convertidas em 1986–1989 e 2021–2025 (linhas mais claras) foram excluídas porque alguns desses anos não foram observados (células tracejadas). (b) Anos de conversão comparados (barras escuras) e excluídos (barras claras), e porcentagem da área convertida total mantida, com janelas de 3 a 15 anos antes e depois da conversão. A linha destacada é a janela usada neste estudo.',
        shows: { en: 'The five-year window retained 31 of the 40 conversion years, with 72% of the area converted to pasture and 84% to agriculture.', pt: 'A janela de cinco anos manteve 31 dos 40 anos de conversão, com 72% da área convertida em pastagem e 84% em agricultura.' },
    },
};

// File of each figure, the same name in its own button and in the ZIP with all of them
const FILE_NAMES = { // number and a short name of the figure, used in every download
    'ga-en': 'Graphical_abstract_EN', 'ga-pt': 'Graphical_abstract_PT',
    fig2: 'Figure_2_Methodological_workflow',
    fig3: 'Figure_3_Conversion_and_burned_area',
    fig4: 'Figure_4_Fire_trajectories',
    fig5: 'Figure_5_Trajectories_by_vegetation_type',
    fig6: 'Figure_6_Burned_area_before_after',
    fig7: 'Figure_7_Fire_frequency',
    fig8: 'Figure_8_Maps_fire_frequency_change',
    fig9: 'Figure_9_Fire_seasonality',
    figS1: 'Figure_S1_Conversion_years_compared',
    figS2: 'Figure_S2_Window_length_comparison',
    figS3: 'Figure_S3_Conversion_by_vegetation_type',
    figS4: 'Figure_S4_Variability_among_years',
};

// Supplementary tables: title and note as in the manuscript, name for the menu
const TABLES = {
    'table-S1-lulc-classes': {
        n: 'Table S1', name: { en: 'Land-cover classes', pt: 'Classes de cobertura' },
        title: { en: 'Land-use and land-cover (LULC) aggregation framework for biome-wide and physiognomy-stratified analyses (MapBiomas Collection 11).',
            pt: 'Classes de cobertura e uso da terra agregadas para as análises de todo o bioma e por fitofisionomia (Coleção 11 do MapBiomas).' },
    },
    'table-S2-conversion-year': {
        n: 'Table S2', name: { en: 'Fire in the conversion year', pt: 'Fogo no ano da conversão' },
        title: { en: 'Summary of native vegetation conversion to pasture and agriculture and associated fire metrics during the conversion year (t = 0) in the Cerrado (1986–2025).',
            pt: 'Resumo da conversão da vegetação nativa em pastagem e agricultura e das métricas de fogo no ano da conversão (t = 0) no Cerrado (1986–2025).' },
        note: { en: '* Total area burned in the conversion year (t = 0) divided by the total converted area. Converted area is the sum of annual conversions. Trends are Sen\'s slopes; p-values were obtained with the Mann–Kendall test and adjusted with the Holm correction.',
            pt: '* Área total queimada no ano da conversão (t = 0) dividida pela área convertida total. A área convertida é a soma das conversões anuais. As tendências são inclinações de Sen; os valores de p foram obtidos com o teste de Mann–Kendall e ajustados com a correção de Holm.' },
    },
    'table-S3-before-after': {
        n: 'Table S3', name: { en: 'Five years before and after', pt: 'Cinco anos antes e depois' },
        title: { en: 'Burned area in the five years before and after native vegetation conversion to pasture and agriculture in the Cerrado (1985–2025), for all native vegetation and by native vegetation type.',
            pt: 'Área queimada nos cinco anos antes e depois da conversão da vegetação nativa em pastagem e agricultura no Cerrado (1985–2025), para toda a vegetação nativa e por fitofisionomia.' },
        note: { en: 'Values are the mean percentage of the converted area that burned per year before (t = −5 to −1) and after conversion (t = +1 to +5), for conversions of 1990–2020 (31 conversion years). The last column compares the five years before conversion with the earlier years (t = −31 to −6) of the same areas, for conversions of 1995–2020 (26 conversion years). Significance was assessed with a block bootstrap and Holm correction; p-values refer to the change after conversion. * p < 0.05.',
            pt: 'Os valores são a porcentagem média da área convertida que queimou por ano antes (t = −5 a −1) e depois da conversão (t = +1 a +5), para conversões de 1990–2020 (31 anos de conversão). A última coluna compara os cinco anos antes da conversão com os anos anteriores (t = −31 a −6) das mesmas áreas, para conversões de 1995–2020 (26 anos de conversão). A significância foi avaliada com bootstrap em blocos e correção de Holm; os valores de p se referem à mudança depois da conversão. * p < 0,05.' },
    },
    'table-S4-slope-before-conversion': {
        n: 'Table S4', name: { en: 'Slope before conversion', pt: 'Inclinação antes da conversão' },
        title: { en: 'Linear slope of the percentage of the converted area burned from t = −5 to t = −1, by native vegetation type and land use, in the Cerrado (conversion years 1990–2020).',
            pt: 'Inclinação linear da porcentagem da área convertida que queimou de t = −5 a t = −1, por fitofisionomia e uso da terra, no Cerrado (anos de conversão 1990–2020).' },
        note: { en: 'Slopes are in percentage points (p.p.) per year. p-values were obtained with a block bootstrap and adjusted with the Holm correction. * p < 0.05.',
            pt: 'As inclinações estão em pontos percentuais (p.p.) por ano. Os valores de p foram obtidos com bootstrap em blocos e ajustados com a correção de Holm. * p < 0,05.' },
    },
};

// The page follows the order of the article. Used by results.js (contents) and nav.js (side menu).
const PAGE = [
    { id: 'summary', title: { en: 'Overview', pt: 'Visão geral' }, items: ['graphical-abstract', 'highlights'] },
    { id: 'methods', title: { en: 'Methods', pt: 'Métodos' }, items: ['fig2', 'table-S1-lulc-classes', 'figS1', 'figS2'] },
    { id: 'conversion', title: { en: '3.1 Conversion and fire, 1985–2025', pt: '3.1 Conversão e fogo, 1985–2025' }, items: ['fig3', 'table-S2-conversion-year', 'figS3'] },
    { id: 'trajectories', title: { en: '3.2 Burned area trajectories', pt: '3.2 Trajetórias da área queimada' }, items: ['fig4', 'figS4', 'fig5', 'table-S4-slope-before-conversion'] },
    { id: 'before-after', title: { en: '3.3 Five years before and after', pt: '3.3 Cinco anos antes e depois' }, items: ['fig6', 'table-S3-before-after'] },
    { id: 'frequency', title: { en: '3.4 Frequency before and after', pt: '3.4 Frequência antes e depois' }, items: ['fig7'] },
    { id: 'maps', title: { en: '3.5 Spatial variation in frequency', pt: '3.5 Variação espacial da frequência' }, items: ['fig8'] },
    { id: 'seasonality', title: { en: '3.6 Changes in seasonality', pt: '3.6 Mudanças na sazonalidade' }, items: ['fig9'] },
];
const anchor = (id) => id.replace(/^fig(\d)/, 'fig-$1'); // address of a figure in the page: fig3 → #fig-3
