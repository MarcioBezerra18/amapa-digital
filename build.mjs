
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const siteUrlArgument = process.argv.indexOf("--site-url");
const cliSiteUrl = siteUrlArgument >= 0 ? process.argv[siteUrlArgument + 1] : null;
if (siteUrlArgument >= 0 && (!cliSiteUrl || cliSiteUrl.startsWith("--"))) {
  throw new Error("Informe a URL depois de --site-url.");
}
const configuredSiteUrl = new URL(cliSiteUrl || process.env.SITE_URL || "http://localhost:3000");
if (configuredSiteUrl.search || configuredSiteUrl.hash) {
  throw new Error("SITE_URL não pode conter query string nem fragmento.");
}
if (!["http:", "https:"].includes(configuredSiteUrl.protocol) || configuredSiteUrl.username || configuredSiteUrl.password) {
  throw new Error("SITE_URL deve usar HTTP ou HTTPS e não pode incluir credenciais.");
}
const DOMAIN = configuredSiteUrl.origin;
const BASE_PATH = configuredSiteUrl.pathname.replace(/\/+$/, "");
const sitePath = route => `${BASE_PATH}${route.startsWith("/") ? route : `/${route}`}` || "/";
const siteUrl = route => `${DOMAIN}${sitePath(route)}`;
const isLocalSite = ["localhost", "127.0.0.1", "[::1]"].includes(configuredSiteUrl.hostname);
const OUT = "public";
const BRAND = "AMAPÁ DIGITAL";
const AGENSI = "https://www.agensi.io/creators/amap-digital";
const GITHUB = "https://github.com/MarcioBezerra18/Skills-para-Jornalismo";

const agensiListings = {
  editorial: {
    slug: "editorial-production-distribution",
    title: "Editorial Production & Distribution"
  },
  seo: {
    slug: "news-portal-seo-discover-auditor",
    title: "News Portal SEO & Discover Auditor"
  },
  verification: {
    slug: "newsroom-verification-toolkit",
    title: "Newsroom Verification Toolkit"
  }
};

const tools = [
  {
    slug: "checklist-de-publicacao",
    en: "publication-checklist",
    title: "Checklist de publicação",
    titleEn: "Publication checklist",
    summary: "Uma revisão editorial final para identificar riscos antes de uma reportagem chegar ao público.",
    summaryEn: "A final editorial review designed to identify risks before a story reaches the public.",
    problem: "Na reta final de uma publicação, detalhes jurídicos, éticos e de proteção de dados podem passar despercebidos. Esta ferramenta organiza uma última conferência antes de o conteúdo ser publicado.",
    problemEn: "In the final stages of publication, legal, ethical and data-protection issues can be overlooked. This tool organizes a final review before content goes live.",
    use: ["Conferir dados pessoais e informações sensíveis.", "Verificar cuidados especiais envolvendo crianças e adolescentes.", "Revisar direito de resposta, atribuição e proteção de fontes.", "Checar imagens, documentos, créditos e transparência sobre o uso de IA."],
    useEn: ["Review personal and sensitive information.", "Check safeguards involving children and teenagers.", "Review right of reply, attribution and source protection.", "Check images, documents, credits and disclosure of AI use."],
    output: "Uma lista de itens conformes, ressalvas e bloqueios que precisam ser resolvidos antes da publicação.",
    outputEn: "A list of compliant items, warnings and blockers that must be addressed before publication.",
    category: "Edição e responsabilidade",
    categoryEn: "Editing and accountability"
  },
  {
    slug: "traducao-editorial",
    en: "editorial-translation",
    agensi: agensiListings.editorial,
    title: "Tradução editorial",
    titleEn: "Editorial translation",
    summary: "Adaptação jornalística entre idiomas com preservação de contexto, citações e precisão.",
    summaryEn: "Journalistic adaptation across languages while preserving context, quotations and accuracy.",
    problem: "Traduzir uma reportagem exige mais do que substituir palavras. Cargos, instituições, referências culturais, moedas e unidades precisam continuar compreensíveis sem alterar o sentido original.",
    problemEn: "Translating a news story takes more than replacing words. Titles, institutions, cultural references, currencies and units must remain understandable without changing the original meaning.",
    use: ["Preservar o sentido e a integridade das citações.", "Contextualizar instituições e cargos sem criar equivalências falsas.", "Indicar conversões de moeda e unidades com referência temporal.", "Sinalizar trechos ambíguos e necessidades de revisão humana."],
    useEn: ["Preserve the meaning and integrity of quotations.", "Explain institutions and titles without creating false equivalents.", "Identify currency and unit conversions with time references.", "Flag ambiguous passages and areas requiring human review."],
    output: "Uma versão editorial no idioma de destino, acompanhada de notas sobre escolhas de tradução e pontos que exigem conferência.",
    outputEn: "An editorial version in the target language, accompanied by notes on translation choices and items requiring verification.",
    category: "Redação",
    categoryEn: "Writing"
  },
  {
    slug: "seo-geo-aeo",
    en: "seo-geo-aeo",
    agensi: agensiListings.seo,
    title: "Auditoria SEO, GEO e AEO",
    titleEn: "SEO, GEO and AEO audit",
    summary: "Avaliação da presença de um portal de notícias em buscadores tradicionais e sistemas de resposta por IA.",
    summaryEn: "An assessment of a news website's visibility in traditional search engines and AI-powered answer systems.",
    problem: "Um portal pode produzir conteúdo relevante e ainda ter dificuldades de descoberta por problemas técnicos, estrutura editorial ou ausência de informações claras para mecanismos de busca.",
    problemEn: "A news website may publish valuable reporting and still struggle to be discovered because of technical issues, editorial structure or unclear information for search systems.",
    use: ["Examinar títulos, descrições, indexação e arquitetura de páginas.", "Avaliar dados estruturados e sinais de confiabilidade editorial.", "Verificar sitemap, robots.txt e elementos técnicos.", "Identificar oportunidades de resposta direta e descoberta por IA."],
    useEn: ["Review titles, descriptions, indexing and page architecture.", "Assess structured data and editorial trust signals.", "Check sitemap, robots.txt and technical elements.", "Identify opportunities for direct answers and AI discovery."],
    output: "Relatório priorizado com problemas encontrados, evidências, recomendações e oportunidades de melhoria.",
    outputEn: "A prioritized report of findings, evidence, recommendations and improvement opportunities.",
    category: "SEO e descoberta",
    categoryEn: "SEO and discovery"
  },
  {
    slug: "portais-de-transparencia",
    en: "public-spending-portals",
    title: "Portais de transparência",
    titleEn: "Public spending portals",
    summary: "Investigação de despesas públicas, contratos, fornecedores e pagamentos.",
    summaryEn: "Investigating public spending, contracts, suppliers and payments.",
    problem: "Dados de gastos públicos aparecem em etapas e sistemas diferentes. Interpretar um valor isoladamente pode levar a conclusões incorretas sobre a execução de um contrato.",
    problemEn: "Public spending data is spread across different stages and systems. Reading a figure in isolation can lead to incorrect conclusions about contract execution.",
    use: ["Separar empenho, liquidação e pagamento.", "Cruzar fornecedor, CNPJ, contrato, aditivos e despesas.", "Construir uma linha do tempo financeira.", "Identificar lacunas documentais e perguntas para direito de resposta."],
    useEn: ["Distinguish commitment, verification and payment stages.", "Cross-check suppliers, tax IDs, contracts, amendments and expenses.", "Build a financial timeline.", "Identify documentary gaps and questions for a right of reply."],
    output: "Ficha de fornecedor, cronologia, achados documentados e pontos que ainda precisam de confirmação.",
    outputEn: "A supplier profile, timeline, documented findings and points that still require confirmation.",
    category: "Dados públicos",
    categoryEn: "Public data"
  },
  {
    slug: "politica-de-ia-ajor",
    en: "newsroom-ai-policy",
    title: "Política de IA para redações",
    titleEn: "AI policy for newsrooms",
    summary: "Desenvolvimento de diretrizes editoriais para uso transparente e responsável da inteligência artificial.",
    summaryEn: "Developing editorial guidelines for transparent and responsible use of artificial intelligence.",
    problem: "O uso de IA em uma redação precisa de limites claros. Sem regras, equipes podem expor dados, reproduzir erros ou publicar conteúdo sem supervisão adequada.",
    problemEn: "AI use in a newsroom needs clear boundaries. Without rules, teams may expose data, reproduce errors or publish material without proper oversight.",
    use: ["Definir usos permitidos, restritos e proibidos.", "Estabelecer revisão humana e transparência.", "Mapear riscos de alucinação, viés e dependência.", "Criar orientações para proteção de fontes e dados."],
    useEn: ["Define permitted, restricted and prohibited uses.", "Establish human review and transparency standards.", "Map hallucination, bias and overreliance risks.", "Create guidance for source and data protection."],
    output: "Minuta de política editorial de IA, matriz de riscos e modelo de nota de transparência.",
    outputEn: "A draft newsroom AI policy, risk matrix and transparency-note template.",
    category: "Ética e IA",
    categoryEn: "Ethics and AI"
  },
  {
    slug: "pedido-lai",
    en: "freedom-of-information-request",
    title: "Pedido de acesso à informação",
    titleEn: "Freedom of information request",
    summary: "Preparação de pedidos objetivos com base na Lei de Acesso à Informação.",
    summaryEn: "Preparing precise information requests under Brazil's Access to Information Law.",
    problem: "Pedidos genéricos ou dirigidos ao órgão errado podem atrasar uma apuração. A ferramenta ajuda a identificar o documento, o custodiante e o formato de resposta desejado.",
    problemEn: "Vague requests or requests sent to the wrong agency can delay an investigation. This tool helps identify the record, responsible office and preferred response format.",
    use: ["Identificar o órgão que mantém o documento.", "Descrever registros e períodos de forma objetiva.", "Solicitar dados em formato aberto quando aplicável.", "Preparar recursos e acompanhar prazos conforme as regras pertinentes."],
    useEn: ["Identify the agency that holds the record.", "Describe documents and time periods precisely.", "Request open data formats when appropriate.", "Prepare appeals and track deadlines under applicable rules."],
    output: "Minuta do pedido, justificativa do recorte, cronograma e modelo de recurso.",
    outputEn: "A request draft, scope rationale, timeline and appeal template.",
    category: "Apuração",
    categoryEn: "Investigations"
  },
  {
    slug: "jornalismo-legislativo",
    en: "legislative-journalism",
    title: "Jornalismo legislativo",
    titleEn: "Legislative journalism",
    summary: "Acompanhamento de proposições, votações, parlamentares e despesas legislativas.",
    summaryEn: "Tracking bills, votes, lawmakers and legislative expenses.",
    problem: "A cobertura legislativa exige acompanhar informações distribuídas entre proposições, comissões, votações e registros de despesas. A ferramenta organiza esses dados para apoiar a apuração.",
    problemEn: "Legislative reporting requires tracking information spread across bills, committees, votes and expense records. This tool organizes those records to support reporting.",
    use: ["Localizar proposições e acompanhar sua tramitação.", "Identificar autoria, relatoria e situação atual.", "Conferir votação, quórum e tipo de deliberação.", "Analisar despesas e cruzar fornecedores com documentos públicos."],
    useEn: ["Find bills and follow their progress.", "Identify sponsors, rapporteurs and current status.", "Check votes, quorum and voting procedure.", "Review expenses and cross-check suppliers against public records."],
    output: "Linha do tempo legislativa, quadro de votação, dados de despesas e perguntas para aprofundamento.",
    outputEn: "A legislative timeline, voting summary, expense data and questions for further reporting.",
    category: "Política",
    categoryEn: "Politics"
  },
  {
    slug: "distribuicao-e-redes",
    en: "news-distribution-and-social",
    agensi: agensiListings.editorial,
    title: "Distribuição e redes sociais",
    titleEn: "News distribution and social media",
    summary: "Adaptação de reportagens verificadas para diferentes canais de distribuição.",
    summaryEn: "Adapting verified reporting for different distribution channels.",
    problem: "Uma reportagem precisa alcançar públicos em formatos variados sem perder precisão. A adaptação deve preservar os fatos e não transformar uma chamada curta em uma afirmação mais forte que a matéria.",
    problemEn: "A news story must reach audiences in different formats without losing accuracy. Adaptation should preserve the facts and never make a short post stronger than the reporting supports.",
    use: ["Preparar versões para newsletter.", "Estruturar fios para plataformas de texto.", "Criar roteiros de carrossel e chamadas.", "Adequar linguagem e extensão sem acrescentar fatos."],
    useEn: ["Prepare newsletter versions.", "Structure threads for text-based platforms.", "Create carousel scripts and headlines.", "Adapt tone and length without adding facts."],
    output: "Pacote de distribuição por canal, com textos derivados exclusivamente da reportagem aprovada.",
    outputEn: "A channel-by-channel distribution package based exclusively on the approved story.",
    category: "Distribuição",
    categoryEn: "Distribution"
  },
  {
    slug: "diario-oficial",
    en: "official-gazette-monitor",
    title: "Monitor de Diário Oficial",
    titleEn: "Official Gazette monitor",
    summary: "Leitura e organização de atos oficiais, contratos, licitações e nomeações.",
    summaryEn: "Reading and organizing official acts, contracts, procurement notices and appointments.",
    problem: "Publicações oficiais podem revelar decisões relevantes, mas os dados estão dispersos em atos com formatos e nomenclaturas diferentes.",
    problemEn: "Official publications can reveal important decisions, but information is scattered across records with different formats and terminology.",
    use: ["Classificar contratos, aditivos, licitações e nomeações.", "Extrair datas, valores, órgãos e fornecedores.", "Reconstruir a sequência documental de um processo.", "Gerar perguntas e pedidos de informação a partir de lacunas."],
    useEn: ["Classify contracts, amendments, procurement notices and appointments.", "Extract dates, amounts, agencies and suppliers.", "Reconstruct a process's documentary timeline.", "Generate questions and information requests from gaps."],
    output: "Resumo estruturado dos atos, linha do tempo, possíveis pautas e pontos que exigem confirmação.",
    outputEn: "A structured summary of official acts, timeline, potential story leads and points requiring confirmation.",
    category: "Apuração documental",
    categoryEn: "Document-based reporting"
  },
  {
    slug: "dados-do-ibge",
    en: "ibge-statistical-data",
    title: "Dados do IBGE",
    titleEn: "IBGE statistical data",
    summary: "Consulta e interpretação de estatísticas oficiais brasileiras.",
    summaryEn: "Accessing and interpreting official Brazilian statistics.",
    problem: "Indicadores estatísticos exigem atenção ao período, metodologia, recorte geográfico e tipo de comparação. Um número correto pode ser interpretado incorretamente quando perde seu contexto.",
    problemEn: "Statistical indicators require attention to time period, methodology, geographic scope and comparison type. A correct number can be misinterpreted when stripped of context.",
    use: ["Localizar séries e tabelas do IBGE.", "Registrar período, unidade e data de consulta.", "Distinguir valores nominais, reais e ajustes sazonais.", "Sinalizar margens de erro e limitações de recortes pequenos."],
    useEn: ["Locate IBGE statistical series and tables.", "Record periods, units and access dates.", "Distinguish nominal, real and seasonally adjusted values.", "Flag margins of error and limitations in small samples."],
    output: "Ficha de dados, resultado interpretado, metodologia e ressalvas para publicação.",
    outputEn: "A data sheet, interpreted result, methodology and publication caveats.",
    category: "Jornalismo de dados",
    categoryEn: "Data journalism"
  },
  {
    slug: "dados-eleitorais-tse",
    en: "electoral-data-tse",
    title: "Dados eleitorais do TSE",
    titleEn: "TSE electoral data",
    summary: "Análise de candidaturas, bens declarados, receitas, despesas e resultados eleitorais.",
    summaryEn: "Analyzing candidacies, declared assets, campaign income, expenses and election results.",
    problem: "Bases eleitorais precisam ser comparadas com recortes consistentes. Situação da candidatura, prestação de contas e identificação de doadores não podem ser tratados como equivalentes.",
    problemEn: "Electoral datasets must be compared using consistent scopes. Candidacy status, campaign accounts and donor identification must not be treated as interchangeable.",
    use: ["Definir eleição, turno, cargo e território.", "Consultar candidaturas e prestações de contas.", "Conferir identificadores de candidatos e doadores.", "Registrar critérios, duplicidades e limites de comparação."],
    useEn: ["Define election, round, office and territory.", "Review candidacies and campaign finance records.", "Verify candidate and donor identifiers.", "Record criteria, duplicates and comparison limits."],
    output: "Recorte documentado, tabela de resultados, metodologia e ressalvas.",
    outputEn: "A documented scope, results table, methodology and caveats.",
    category: "Dados eleitorais",
    categoryEn: "Electoral data"
  },
  {
    slug: "verificacao-de-imagem",
    en: "image-verification",
    agensi: agensiListings.verification,
    title: "Verificação de imagem e vídeo",
    titleEn: "Image and video verification",
    summary: "Análise de proveniência, contexto e possíveis manipulações em conteúdos visuais.",
    summaryEn: "Analyzing provenance, context and possible manipulation in visual content.",
    problem: "Imagens antigas, fora de contexto ou manipuladas podem circular como se fossem atuais. Nenhum detector isolado é suficiente para estabelecer autenticidade.",
    problemEn: "Old, out-of-context or manipulated images can circulate as if they were current. No single detector is sufficient to establish authenticity.",
    use: ["Investigar origem e primeira publicação conhecida.", "Verificar metadados e credenciais de conteúdo disponíveis.", "Comparar contexto visual e referências geográficas.", "Separar indícios técnicos de evidências confirmadas."],
    useEn: ["Investigate origin and earliest known publication.", "Check available metadata and content credentials.", "Compare visual context and geographic references.", "Separate technical indicators from confirmed evidence."],
    output: "Ficha de proveniência, avaliação de confiança, conclusão provisória e evidências que faltam.",
    outputEn: "A provenance report, confidence assessment, provisional conclusion and missing evidence.",
    category: "Verificação",
    categoryEn: "Verification"
  },
  {
    slug: "verificacao-de-claim",
    en: "claim-verification",
    agensi: agensiListings.verification,
    title: "Verificação de alegações",
    titleEn: "Claim verification",
    summary: "Identificação e checagem de afirmações factuais em discursos, entrevistas e publicações.",
    summaryEn: "Identifying and checking factual statements in speeches, interviews and posts.",
    problem: "Textos e discursos misturam fatos, opiniões, previsões e frases ambíguas. A checagem começa por delimitar exatamente o que pode ser verificado.",
    problemEn: "Texts and speeches mix facts, opinions, predictions and ambiguous statements. Fact-checking begins by defining exactly what can be verified.",
    use: ["Preservar a formulação original da alegação.", "Classificar fato, opinião, previsão ou ambiguidade.", "Priorizar afirmações relevantes e verificáveis.", "Buscar documentos primários e registrar a data das evidências."],
    useEn: ["Preserve the original wording of the claim.", "Classify fact, opinion, prediction or ambiguity.", "Prioritize relevant and verifiable statements.", "Find primary documents and record evidence dates."],
    output: "Quadro de alegações, fontes consultadas, conclusão fundamentada e ressalvas.",
    outputEn: "A claim-by-claim table, consulted sources, supported conclusion and caveats.",
    category: "Fact-checking",
    categoryEn: "Fact-checking"
  },
  {
    slug: "verificacao-de-fonte",
    en: "source-verification",
    agensi: agensiListings.verification,
    title: "Verificação de fontes",
    titleEn: "Source verification",
    summary: "Avaliação de autoria, independência, financiamento e rastreabilidade de informações.",
    summaryEn: "Assessing authorship, independence, funding and traceability of information.",
    problem: "Uma página bem apresentada não é necessariamente uma fonte confiável. É preciso investigar quem publica, de onde vêm os dados e se outras fontes independentes confirmam a informação.",
    problemEn: "A polished website is not necessarily a reliable source. Reporters need to investigate who publishes it, where its data comes from and whether independent sources corroborate the information.",
    use: ["Identificar autoria, mantenedor e financiamento.", "Localizar a origem primária de dados e documentos.", "Aplicar leitura lateral e comparar cobertura independente.", "Avaliar limitações, conflitos de interesse e transparência."],
    useEn: ["Identify authorship, ownership and funding.", "Trace data and documents to primary sources.", "Use lateral reading and compare independent coverage.", "Assess limitations, conflicts of interest and transparency."],
    output: "Ficha de avaliação com recomendação de uso, ressalvas e justificativa editorial.",
    outputEn: "An assessment sheet with a recommendation, caveats and editorial rationale.",
    category: "Verificação",
    categoryEn: "Verification"
  },
  {
    slug: "titulo-e-linha-fina",
    en: "headlines-and-decks",
    agensi: agensiListings.editorial,
    title: "Título e linha fina",
    titleEn: "Headlines and decks",
    summary: "Criação de títulos e linhas finas claros, atraentes e fiéis ao conteúdo apurado.",
    summaryEn: "Creating clear, engaging headlines and decks that accurately reflect the reporting.",
    problem: "Um título pode atrair cliques e ainda distorcer a matéria. A ferramenta trabalha alternativas editoriais sem acrescentar informação que não esteja sustentada pelo texto.",
    problemEn: "A headline can attract clicks while distorting the story. This tool develops editorial alternatives without adding information unsupported by the article.",
    use: ["Criar opções com enfoques editoriais distintos.", "Conferir clareza, precisão e correspondência com a matéria.", "Escrever linha fina que acrescente informação.", "Adaptar chamadas para distribuição sem sensacionalismo."],
    useEn: ["Create options with distinct editorial angles.", "Check clarity, accuracy and consistency with the story.", "Write a deck that adds useful information.", "Adapt promotional copy without sensationalism."],
    output: "Três propostas de título, linha fina, chamada e recomendação editorial.",
    outputEn: "Three headline proposals, a deck, promotional copy and an editorial recommendation.",
    category: "Edição",
    categoryEn: "Editing"
  },
  {
    slug: "transcricao-de-entrevista",
    en: "interview-transcription",
    agensi: agensiListings.editorial,
    title: "Transcrição de entrevista",
    titleEn: "Interview transcription",
    summary: "Organização de entrevistas com preservação das falas, marcação de tempo e pendências.",
    summaryEn: "Organizing interviews while preserving speech, timestamps and follow-up items.",
    problem: "Uma transcrição pode perder valor jornalístico quando falas são reescritas, retiradas do contexto ou atribuídas incorretamente. A ferramenta prioriza fidelidade e rastreabilidade.",
    problemEn: "A transcript can lose journalistic value when statements are rewritten, taken out of context or misattributed. This tool prioritizes fidelity and traceability.",
    use: ["Separar interlocutores e marcar tempos.", "Sinalizar trechos inaudíveis e dados não confirmados.", "Preservar citações literais e contexto.", "Organizar contradições, promessas e perguntas sem resposta."],
    useEn: ["Separate speakers and add timestamps.", "Flag inaudible passages and unconfirmed details.", "Preserve verbatim quotations and context.", "Organize contradictions, promises and unanswered questions."],
    output: "Transcrição organizada, citações candidatas, pendências e pontos para nova apuração.",
    outputEn: "An organized transcript, candidate quotations, follow-up items and leads for further reporting.",
    category: "Apuração",
    categoryEn: "Investigations"
  },
  {
    slug: "arquivo-de-evidencias",
    en: "web-evidence-archive",
    title: "Arquivo de evidências na web",
    titleEn: "Web evidence archive",
    summary: "Preservação de páginas públicas com data de captura e contexto para consulta em reportagens.",
    summaryEn: "Preserve public web pages with capture dates and context for readers to consult alongside stories.",
    problem: "Páginas públicas podem mudar ou desaparecer depois da apuração. Uma captura datada ajuda a registrar o que foi consultado, mas não prova sozinha a autenticidade nem substitui a checagem da fonte.",
    problemEn: "Public pages can change or disappear after reporting. A dated capture records what was consulted, but does not by itself prove authenticity or replace source verification.",
    use: ["Capture a página pública com ArchiveWeb.page durante a navegação.", "Registre a URL original, data e horário da captura e o contexto de consulta.", "Confira se o ReplayWeb.page reproduz a captura como esperado.", "Incorpore a cópia arquivada à reportagem e mantenha o link para a página original."],
    useEn: ["Capture the public page with ArchiveWeb.page while browsing.", "Record the original URL, capture date and time, and context.", "Check that ReplayWeb.page renders the capture as expected.", "Embed the archived copy in the story and retain a link to the original page."],
    output: "Uma referência consultável com cópia arquivada, origem e data da captura, acompanhada de ressalvas sobre alterações posteriores.",
    outputEn: "A consultable reference with an archived copy, source and capture date, alongside caveats about later changes.",
    category: "Apuração documental",
    categoryEn: "Document-based reporting"
  },
  {
    slug: "alertas-ambientais-mapbiomas",
    en: "mapbiomas-environmental-alerts",
    title: "Alertas ambientais do MapBiomas",
    titleEn: "MapBiomas environmental alerts",
    summary: "Consulta e contextualização de alertas validados para investigar mudanças de cobertura da terra no Amapá.",
    summaryEn: "Explore and contextualize validated alerts to investigate land-cover changes in Amapá.",
    problem: "Um alerta de monitoramento é um indício para apuração, não uma conclusão sobre autoria, legalidade ou responsabilidade. Recortes espaciais, datas e metodologia precisam acompanhar qualquer comparação.",
    problemEn: "A monitoring alert is a lead for reporting, not a conclusion about authorship, legality or responsibility. Spatial scope, dates and methodology must accompany every comparison.",
    use: ["Filtre alertas validados e confira a metodologia e a data de cada registro.", "Compare imagens e limites no plugin oficial para QGIS.", "Exporte o recorte geográfico e documente filtros, projeção e fonte.", "Antes de publicar um mapa Leaflet, revise escala, legenda, atribuição e incertezas."],
    useEn: ["Filter validated alerts and check each record's methodology and date.", "Compare imagery and boundaries with the official QGIS plugin.", "Export the geographic scope and document filters, projection and source.", "Before publishing a Leaflet map, review scale, legend, attribution and uncertainty."],
    output: "Um recorte geográfico reproduzível, com fonte, período, filtros e limites de interpretação explicitados.",
    outputEn: "A reproducible geographic scope with its source, period, filters and interpretation limits stated.",
    category: "Dados públicos",
    categoryEn: "Public data"
  },
  {
    slug: "caderno-de-apuracao-documental",
    en: "documentary-research-notebook",
    title: "Caderno de apuração documental",
    titleEn: "Documentary research notebook",
    summary: "Organização de PDFs, notas e documentos de uma pauta em um espaço de consulta com fontes rastreáveis.",
    summaryEn: "Organize PDFs, notes and records for a story in a workspace with traceable sources.",
    problem: "Consultar muitos documentos com IA pode misturar fontes, ocultar contradições ou expor materiais sensíveis. Um caderno por pauta ajuda a separar evidências e lacunas.",
    problemEn: "Using AI across many documents can mix sources, hide contradictions or expose sensitive material. A separate notebook for each story helps keep evidence and gaps distinct.",
    use: ["Crie um caderno por pauta e registre a origem e a data de cada material.", "Consulte trechos com referência ao documento e à página, quando disponível.", "Compare versões, datas, números e declarações sem fundir divergências.", "Use modelos locais ou serviços externos conforme a política de proteção da redação."],
    useEn: ["Create one notebook per story and record each item's source and date.", "Ask about passages with document and page references where available.", "Compare versions, dates, figures and statements without collapsing disagreements.", "Choose local models or external services under the newsroom's data-protection policy."],
    output: "Uma ficha de evidências com referências aos documentos, divergências, perguntas em aberto e itens que exigem conferência humana.",
    outputEn: "An evidence sheet with document references, discrepancies, open questions and items requiring human review.",
    category: "Apuração documental",
    categoryEn: "Document-based reporting"
  }
];

const esc = (s = "") => String(s).replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[c]));

const mkdir = async p => fs.mkdir(p, { recursive: true });
const write = async (p, content) => {
  await mkdir(path.dirname(p));
  await fs.writeFile(p, content, "utf8");
};

const groups = [
  { id: "reporting", pt: "Apuração", en: "Reporting", categories: ["Apuração", "Apuração documental", "Política"] },
  { id: "verification", pt: "Verificação", en: "Verification", categories: ["Verificação", "Fact-checking"] },
  { id: "data", pt: "Dados públicos", en: "Public data", categories: ["Dados públicos", "Jornalismo de dados", "Dados eleitorais"] },
  { id: "editing", pt: "Edição e ética", en: "Editing and ethics", categories: ["Redação", "Edição", "Edição e responsabilidade", "Ética e IA"] },
  { id: "distribution", pt: "Distribuição e SEO", en: "Distribution and SEO", categories: ["Distribuição", "SEO e descoberta"] }
];

const newsroomResources = [
  {
    id: "plugins",
    title: "Plugins e componentes gratuitos",
    titleEn: "Free plugins and components",
    items: [
      {
        name: "ArchiveWeb.page + ReplayWeb.page",
        author: "Webrecorder",
        authorUrl: "https://webrecorder.net/",
        description: "Capture páginas públicas durante a navegação e incorpore a cópia arquivada à reportagem com a data da captura.",
        descriptionEn: "Capture public pages while browsing and embed the archived copy in a story with its capture date.",
        links: [["ArchiveWeb.page", "https://webrecorder.net/archivewebpage/"], ["ReplayWeb.page", "https://webrecorder.net/replaywebpage/"]]
      },
      {
        name: "MapBiomas Alerta para QGIS",
        author: "MapBiomas",
        authorUrl: "https://github.com/mapbiomas/alert_QGIS_plugin",
        description: "Plugin oficial para filtrar alertas validados, comparar imagens e exportar dados geográficos. Requer conta gratuita.",
        descriptionEn: "Official plugin to filter validated alerts, compare imagery and export geographic data. A free account is required.",
        links: [["Plugin oficial", "https://github.com/mapbiomas/alert_QGIS_plugin"]]
      },
      {
        name: "TimelineJS",
        author: "Northwestern University Knight Lab",
        authorUrl: "https://github.com/NUKnightLab/TimelineJS3",
        description: "Crie cronologias interativas com textos, documentos e mídia. Projeto aberto sob licença MPL 2.0.",
        descriptionEn: "Create interactive timelines with text, documents and media. Open source under the MPL 2.0 license.",
        links: [["Projeto", "https://github.com/NUKnightLab/TimelineJS3"], ["Licença", "https://github.com/NUKnightLab/TimelineJS3/blob/master/LICENSE"]]
      },
      {
        name: "Datawrapper",
        author: "Datawrapper",
        authorUrl: "https://www.datawrapper.de/",
        description: "Publique gráficos, mapas e tabelas interativas. O plano gratuito permite incorporações e publicações com crédito à ferramenta; confirme as condições vigentes.",
        descriptionEn: "Publish interactive charts, maps and tables. The free plan allows embeds and publishing with tool credit; check current terms.",
        links: [["Planos", "https://www.datawrapper.de/pricing"]]
      },
      {
        name: "InVID–WeVerify–vera.ai",
        author: "InVID-WeVerify e vera.ai",
        authorUrl: "https://www.veraai.eu/posts/verification-plugin",
        description: "Extensão para extrair quadros de vídeos e encaminhá-los a buscas reversas de imagem, como parte da verificação de origem.",
        descriptionEn: "Browser extension to extract video keyframes and send them to reverse-image searches as part of provenance checks.",
        links: [["Projeto vera.ai", "https://www.veraai.eu/posts/verification-plugin"], ["Extensão", "https://chromewebstore.google.com/detail/fake-news-debunker-invid/mhccpoafgdgbhnjfhkcmgknndkeenfhe"]]
      },
      {
        name: "Zotero Connector",
        author: "Zotero / Corporation for Digital Scholarship",
        authorUrl: "https://www.zotero.org/",
        description: "Salve páginas, artigos e referências em uma biblioteca de fontes. O Zotero oferece 300 MB gratuitos para sincronização de arquivos.",
        descriptionEn: "Save pages, articles and references to a source library. Zotero offers 300 MB of free file-sync storage.",
        links: [["Extensão", "https://www.zotero.org/support/connector"], ["Armazenamento", "https://www.zotero.org/storage"]]
      }
    ]
  },
  {
    id: "mcps",
    title: "MCPs para conectar IA a fontes e dados",
    titleEn: "MCPs to connect AI to sources and data",
    items: [
      {
        name: "Data Commons MCP",
        author: "Google Data Commons",
        authorUrl: "https://docs.datacommons.org/mcp/index.html",
        description: "Explore indicadores e séries públicas por território e período; consulte os metadados para identificar fontes. A API exige uma chave gratuita.",
        descriptionEn: "Explore public indicators and time series by place and period; check metadata to identify sources. The API requires a free key.",
        links: [["Documentação", "https://docs.datacommons.org/mcp/index.html"], ["Solicitar chave", "https://apikeys.datacommons.org"]]
      },
      {
        name: "Wikidata MCP",
        author: "Wikimedia Deutschland",
        authorUrl: "https://github.com/wmde/WikidataMCP",
        description: "Pesquise identificadores, propriedades e relações sobre pessoas, organizações e lugares. Use os resultados como pistas e volte às referências originais.",
        descriptionEn: "Search identifiers, properties and relationships about people, organizations and places. Treat results as leads and follow original references.",
        links: [["Documentação", "https://www.wikidata.org/wiki/Wikidata:MCP"], ["Repositório", "https://github.com/wmde/WikidataMCP"]]
      },
      {
        name: "DuckDB via MotherDuck MCP local",
        author: "MotherDuck",
        authorUrl: "https://github.com/motherduckdb/mcp-server-motherduck",
        description: "Consulte CSVs, Parquet e bancos DuckDB locais com SQL. O servidor local pode acessar arquivos disponíveis à conta do sistema; limite o escopo aos dados autorizados.",
        descriptionEn: "Query CSV, Parquet and local DuckDB files with SQL. The local server can access files available to the system account; restrict it to authorized data.",
        links: [["MCP local", "https://github.com/motherduckdb/mcp-server-motherduck"], ["Formatos de dados", "https://duckdb.org/docs/current/data/overview"]]
      },
      {
        name: "Fetch MCP",
        author: "Model Context Protocol contributors",
        authorUrl: "https://github.com/modelcontextprotocol/servers/tree/main/src/fetch",
        description: "Leia o conteúdo de uma URL pública conhecida, como uma nota oficial ou página de metodologia. O servidor oficial tem licença MIT e aplica proteções a endereços privados.",
        descriptionEn: "Read a known public URL, such as an official statement or methodology page. The official server is MIT-licensed and guards private addresses.",
        links: [["Repositório oficial", "https://github.com/modelcontextprotocol/servers/tree/main/src/fetch"]]
      },
      {
        name: "Tavily MCP",
        author: "Tavily",
        authorUrl: "https://docs.tavily.com/documentation/mcp",
        description: "Pesquise na web e extraia conteúdo de páginas. O plano gratuito anunciado oferece 1.000 créditos por mês; o consumo varia conforme a operação.",
        descriptionEn: "Search the web and extract page content. The advertised free plan offers 1,000 credits per month; usage varies by operation.",
        links: [["MCP oficial", "https://docs.tavily.com/documentation/mcp"], ["Cota e créditos", "https://help.tavily.com/articles/8298987937-billing-credits-usage-limits"]]
      }
    ]
  },
  {
    id: "agents",
    title: "Agentes e assistentes",
    titleEn: "Agents and assistants",
    items: [
      {
        name: "GPT Researcher",
        author: "GPT Researcher contributors",
        authorUrl: "https://github.com/assafelovic/gpt-researcher",
        description: "Agente de pesquisa para desdobrar uma pauta em perguntas, reunir fontes e preparar um relatório inicial. O projeto aceita Ollama e permite escolher o provedor de busca.",
        descriptionEn: "Research agent to turn a story idea into questions, gather sources and prepare an initial report. It supports Ollama and configurable search providers.",
        links: [["Projeto", "https://github.com/assafelovic/gpt-researcher"], ["Configuração com Ollama", "https://docs.gptr.dev/docs/gpt-researcher/llms/running-with-ollama"]]
      },
      {
        name: "Open Notebook",
        author: "Open Notebook contributors",
        authorUrl: "https://github.com/lfnovo/open-notebook",
        description: "Caderno de apuração para consultar PDFs, notas e materiais da mesma pauta. Tem licença MIT e pode rodar localmente com Ollama.",
        descriptionEn: "Research notebook for querying PDFs, notes and materials from one story. MIT-licensed and can run locally with Ollama.",
        links: [["Projeto", "https://github.com/lfnovo/open-notebook"], ["Instalação local", "https://github.com/lfnovo/open-notebook/blob/main/docs/0-START-HERE/quick-start-local.md"]]
      },
      {
        name: "Flowise Agentflow",
        author: "FlowiseAI contributors",
        authorUrl: "https://github.com/FlowiseAI/Flowise",
        description: "Construtor visual para fluxos que coletam documentos e montam fichas de evidências com uma etapa de revisão humana antes de qualquer saída.",
        descriptionEn: "Visual builder for flows that collect documents and assemble evidence sheets with a human review step before any output.",
        links: [["Projeto", "https://github.com/FlowiseAI/Flowise"], ["Revisão humana no fluxo", "https://docs.flowiseai.com/tutorials/human-in-the-loop"]]
      }
    ]
  }
];

const resourcePages = {
  pt: { path: "/recursos/tecnologia-redacao/", title: "Tecnologia para a redação", titleEn: "Newsroom technology", description: "Guia de plugins, MCPs e agentes para apuração, verificação, dados públicos e jornalismo no Amapá." },
  en: { path: "/en/resources/newsroom-technology/", title: "Tecnologia para a redação", titleEn: "Newsroom technology", description: "A guide to plugins, MCPs and agents for reporting, verification, public data and journalism in Amapá." }
};

const recommendedOffers = [{
  name: "SUPER SKILLS PARA JORNALISTAS IA",
  description: "Consulte a página de venda para ver o conteúdo, formato, produtor e condições atuais.",
  descriptionEn: "Visit the sales page for the current content, format, provider and terms.",
  url: "https://go.hotmart.com/R108928863S?dp=1"
}];

const editorialPages = {
  pt: { path: "/sobre/criterios-editoriais/", title: "Sobre o catálogo e critérios editoriais", titleEn: "About the catalog and editorial criteria" },
  en: { path: "/en/about/editorial-policy/", title: "Sobre o catálogo e critérios editoriais", titleEn: "About the catalog and editorial criteria" }
};

const guideNotes = {
  "checklist-de-publicacao": {
    limitation: ["Checklist é apoio à revisão e não substitui avaliação jurídica, especializada ou decisão editorial.", "A checklist supports review; it does not replace legal or specialist advice or editorial judgment."],
    sources: [["Código de Ética dos Jornalistas Brasileiros", "https://fenaj.org.br/wp-content/uploads/2014/06/04-codigo_de_etica_dos_jornalistas_brasileiros.pdf"], ["Lei Geral de Proteção de Dados", "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm"]]
  },
  "traducao-editorial": {
    limitation: ["Tradução automática pode alterar nuances, nomes institucionais e citações; confira com o original e, quando necessário, com pessoa fluente no idioma.", "Machine translation can alter nuance, institutional names and quotations; check against the original and consult a fluent reviewer when needed."],
    sources: [["IATE — base terminológica da União Europeia", "https://iate.europa.eu/"], ["Código de Ética dos Jornalistas Brasileiros", "https://fenaj.org.br/wp-content/uploads/2014/06/04-codigo_de_etica_dos_jornalistas_brasileiros.pdf"]]
  },
  "seo-geo-aeo": {
    limitation: ["SEO/GEO/AEO não garantem indexação, posicionamento ou citações por sistemas de IA; mecanismos e recomendações mudam.", "SEO/GEO/AEO do not guarantee indexing, rankings or citations by AI systems; search systems and guidance change."],
    sources: [["Guia de SEO do Google Search Central", "https://developers.google.com/search/docs/fundamentals/seo-starter-guide"], ["Otimização para recursos de IA do Google Search", "https://developers.google.com/search/docs/fundamentals/ai-optimization-guide"]]
  },
  "portais-de-transparencia": {
    limitation: ["Registros podem estar incompletos, atrasados ou usar conceitos diferentes; confira o documento de origem e não trate uma etapa financeira como prova isolada de irregularidade.", "Records may be incomplete, delayed or use different definitions; check source documents and do not treat a financial stage alone as proof of wrongdoing."],
    sources: [["Portal da Transparência do Governo Federal", "https://portaldatransparencia.gov.br/"], ["Lei de Acesso à Informação", "https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2011/lei/l12527.htm"]]
  },
  "politica-de-ia-ajor": {
    limitation: ["Uma política-modelo precisa ser adaptada à legislação, aos riscos, aos contratos e às práticas de cada redação; não é parecer jurídico.", "A model policy must be adapted to each newsroom's laws, risks, contracts and practices; it is not legal advice."],
    sources: [["UNESCO — Recommendation on the Ethics of Artificial Intelligence", "https://www.unesco.org/en/artificial-intelligence/recommendation-ethics"]]
  },
  "pedido-lai": {
    limitation: ["Prazos, canais e procedimentos podem variar conforme o órgão e a esfera; confira a regra aplicável e proteja dados pessoais no pedido.", "Deadlines, channels and procedures can vary by agency and level of government; check the applicable rules and protect personal data in requests."],
    sources: [["Lei de Acesso à Informação", "https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2011/lei/l12527.htm"], ["Fala.BR — acesso à informação", "https://falabr.cgu.gov.br/"]]
  },
  "jornalismo-legislativo": {
    limitation: ["Pautas, tramitações e registros podem ser atualizados; confirme versão, data, quórum e documento oficial antes de publicar.", "Bills, proceedings and records can be updated; verify the version, date, quorum and official record before publication."],
    sources: [["Assembleia Legislativa do Amapá", "https://www.al.ap.leg.br/"], ["Dados Abertos da Câmara dos Deputados", "https://dadosabertos.camara.leg.br/"]]
  },
  "distribuicao-e-redes": {
    limitation: ["Formatos, políticas e alcance das plataformas mudam; uma chamada curta deve manter o mesmo grau de certeza e contexto da reportagem.", "Platform formats, policies and reach change; a short post must preserve the story's level of certainty and context."],
    sources: [["Código de Ética dos Jornalistas Brasileiros", "https://fenaj.org.br/wp-content/uploads/2014/06/04-codigo_de_etica_dos_jornalistas_brasileiros.pdf"]]
  },
  "diario-oficial": {
    limitation: ["Extração automatizada pode falhar em PDFs, tabelas ou OCR; confirme o trecho, a edição e a publicação original antes de interpretar um ato.", "Automated extraction can fail on PDFs, tables or OCR; confirm the passage, issue and original publication before interpreting an act."],
    sources: [["Diário Oficial da União", "https://www.in.gov.br/"], ["Lei de Acesso à Informação", "https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2011/lei/l12527.htm"]]
  },
  "dados-do-ibge": {
    limitation: ["Estimativas, revisões, margens de erro e recortes pequenos limitam comparações; publique período, unidade, metodologia e data de consulta.", "Estimates, revisions, margins of error and small samples limit comparisons; state the period, unit, methodology and access date."],
    sources: [["IBGE — Portal de dados", "https://www.ibge.gov.br/"], ["Documentação da API de serviços do IBGE", "https://servicodados.ibge.gov.br/api/docs/"]]
  },
  "dados-eleitorais-tse": {
    limitation: ["Bases podem ser retificadas e têm definições específicas; candidatura, prestação de contas e resultado eleitoral são registros distintos.", "Datasets can be corrected and have specific definitions; candidacy, campaign accounts and election results are distinct records."],
    sources: [["Portal de Dados Abertos do TSE", "https://dadosabertos.tse.jus.br/"], ["DivulgaCandContas", "https://divulgacandcontas.tse.jus.br/"]]
  },
  "verificacao-de-imagem": {
    limitation: ["Metadados ausentes, credenciais ou detectores não provam autenticidade por si; combine evidências técnicas, contexto e confirmação independente.", "Missing metadata, credentials or detectors do not prove authenticity by themselves; combine technical evidence, context and independent confirmation."],
    sources: [["InVID-WeVerify verification plugin", "https://www.veraai.eu/posts/verification-plugin"], ["C2PA — especificação de proveniência", "https://c2pa.org/specifications/specifications/2.2/index.html"]]
  },
  "verificacao-de-claim": {
    limitation: ["A conclusão depende da formulação exata, do contexto e da evidência disponível; ausência de prova não confirma automaticamente o contrário.", "A conclusion depends on the exact wording, context and available evidence; lack of proof does not automatically confirm the opposite."],
    sources: [["IFCN — Code of Principles", "https://ifcncodeofprinciples.poynter.org/"], ["Código de Ética dos Jornalistas Brasileiros", "https://fenaj.org.br/wp-content/uploads/2014/06/04-codigo_de_etica_dos_jornalistas_brasileiros.pdf"]]
  },
  "verificacao-de-fonte": {
    limitation: ["Indicadores isolados — aparência, domínio, popularidade ou uma citação — não determinam confiabilidade; avalie evidências, independência e contexto.", "Single indicators—design, domain, popularity or one citation—do not establish reliability; assess evidence, independence and context."],
    sources: [["UNESCO — Journalism, 'Fake News' and Disinformation", "https://unesdoc.unesco.org/ark:/48223/pf0000373349"], ["Código de Ética dos Jornalistas Brasileiros", "https://fenaj.org.br/wp-content/uploads/2014/06/04-codigo_de_etica_dos_jornalistas_brasileiros.pdf"]]
  },
  "titulo-e-linha-fina": {
    limitation: ["Sugestões de título não substituem edição; valide cada afirmação contra o texto e evite aumentar a certeza ou omitir contexto essencial.", "Headline suggestions do not replace editing; verify each claim against the story and avoid overstating certainty or omitting essential context."],
    sources: [["Código de Ética dos Jornalistas Brasileiros", "https://fenaj.org.br/wp-content/uploads/2014/06/04-codigo_de_etica_dos_jornalistas_brasileiros.pdf"], ["Guia de SEO do Google Search Central", "https://developers.google.com/search/docs/fundamentals/seo-starter-guide"]]
  },
  "transcricao-de-entrevista": {
    limitation: ["Reconhecimento de fala pode errar nomes, números, sotaques e negações; confira citações diretamente no áudio e proteja gravações e dados pessoais.", "Speech recognition can mishear names, numbers, accents and negations; verify quotations against the audio and protect recordings and personal data."],
    sources: [["Código de Ética dos Jornalistas Brasileiros", "https://fenaj.org.br/wp-content/uploads/2014/06/04-codigo_de_etica_dos_jornalistas_brasileiros.pdf"], ["Lei Geral de Proteção de Dados", "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm"]]
  },
  "arquivo-de-evidencias": {
    limitation: ["Uma captura registra uma reprodução obtida em determinado momento, não certifica autoria, integridade ou veracidade; páginas dinâmicas e conteúdo inacessível podem não ser preservados.", "A capture records a replay obtained at a particular time; it does not certify authorship, integrity or truth. Dynamic or inaccessible content may not be preserved."],
    sources: [["ArchiveWeb.page", "https://webrecorder.net/archivewebpage/"], ["ReplayWeb.page", "https://webrecorder.net/replaywebpage/"]]
  },
  "alertas-ambientais-mapbiomas": {
    limitation: ["Alerta não determina autoria, legalidade ou responsabilidade e não representa sozinho toda a realidade territorial; documente metodologia, filtros, datas e incerteza.", "An alert does not determine authorship, legality or responsibility and does not by itself represent the full territorial reality; document methodology, filters, dates and uncertainty."],
    sources: [["Documentação da API MapBiomas Alerta", "https://docs.api.alerta.mapbiomas.org/pt-BR/"], ["Plugin MapBiomas Alerta para QGIS", "https://github.com/mapbiomas/alert_QGIS_plugin"]]
  },
  "caderno-de-apuracao-documental": {
    limitation: ["Respostas de IA podem omitir documentos, confundir versões ou atribuir trechos incorretamente; confira cada referência no original e não envie material sensível a serviços externos sem autorização.", "AI responses may omit records, confuse versions or misattribute passages; verify every reference in the original and do not send sensitive material to external services without approval."],
    sources: [["Open Notebook — projeto", "https://github.com/lfnovo/open-notebook"], ["Zotero — Connector", "https://www.zotero.org/support/connector"]]
  }
};

// Varredura de verificação do hero (decorativa; aria-hidden)
const scanOverlay = pt => {
  const tags = [
    [.14, "26%", pt ? "Fonte confirmada" : "Source confirmed"],
    [.38, "58%", pt ? "Dado cruzado" : "Data cross-checked"],
    [.62, "34%", pt ? "Citação literal" : "Verbatim quote"]
  ];
  return `<div class="hero-telemetry">
<div class="hero-signals">
<span class="hero-signal"></span><span class="hero-signal"></span><span class="hero-signal"></span>
</div>
<div class="scan-tags">${tags.map(([t, y, label]) => `<span class="scan-tag" style="--t:${t};--y:${y}">${label}</span>`).join("")}</div>
</div>`;
};

const arrow = (direction = "right") => `<span class="arrow arrow--${direction}" aria-hidden="true"></span>`;

function agensiLink(tool, lang, detail = false) {
  if (!tool.agensi) return "";

  const pt = lang === "pt";
  const label = pt ? "Ver na Agensi" : "View on Agensi";
  const href = new URL(`/skills/${tool.agensi.slug}`, AGENSI).href;
  const external = `href="${href}" target="_blank" rel="noopener"`;

  if (detail) {
    return `<div class="agensi-action">
<a class="button button--secondary" ${external} aria-describedby="agensi-listing">${label}${arrow("external")}</a>
<p id="agensi-listing" lang="en">${esc(tool.agensi.title)}</p>
</div>`;
  }

  const name = pt ? tool.title : tool.titleEn;
  return `<a class="text-link card-agensi" ${external} aria-label="${label} — ${esc(name)}">${label}${arrow("external")}</a>`;
}

const pageUrl = (tool, lang) => lang === "pt"
  ? siteUrl(`/skills/${tool.slug}/`)
  : siteUrl(`/en/skills/${tool.en}/`);

function head({lang, title, description, canonical, alternate, type="website", noindex = false}) {
  return `
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#0a0d0b">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description.slice(0,160))}">
<meta name="robots" content="${noindex ? "noindex,follow" : isLocalSite ? "noindex,nofollow" : "index,follow,max-image-preview:large"}">
<meta name="author" content="${BRAND}">
${canonical ? `<link rel="canonical" href="${canonical}">` : ""}
${alternate ? `<link rel="alternate" hreflang="pt-BR" href="${alternate.pt}">
<link rel="alternate" hreflang="en" href="${alternate.en}">
<link rel="alternate" hreflang="x-default" href="${alternate.pt}">` : ""}
<link rel="icon" href="${sitePath("/assets/og-amapa-digital.svg")}" type="image/svg+xml">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="${BRAND}">
<meta property="og:locale" content="${lang === "pt" ? "pt_BR" : "en_US"}">
<meta property="og:locale:alternate" content="${lang === "pt" ? "en_US" : "pt_BR"}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description.slice(0,160))}">
${canonical ? `<meta property="og:url" content="${canonical}">` : ""}
<meta property="og:image" content="${siteUrl("/assets/og-amapa-digital.png")}">
<meta property="og:image:alt" content="${lang === "pt" ? "AMAPÁ DIGITAL — inteligência artificial para o jornalismo" : "AMAPÁ DIGITAL — artificial intelligence for journalism"}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description.slice(0,160))}">
<meta name="twitter:image:alt" content="${lang === "pt" ? "AMAPÁ DIGITAL — inteligência artificial para o jornalismo" : "AMAPÁ DIGITAL — artificial intelligence for journalism"}">
<meta name="twitter:image" content="${siteUrl("/assets/og-amapa-digital.png")}">`;
}

function layout({lang, title, description, canonical, alternate, body, schema, detail = false, noindex = false, homeVariant = null}) {
  const isPt = lang === "pt";
  const home = sitePath(isPt ? "/" : "/en/");
  const otherLanguage = isPt ? "en" : "pt";
  const otherPath = alternate
    ? new URL(alternate[otherLanguage]).pathname
    : sitePath(otherLanguage === "en" ? "/en/" : "/");
  return `<!doctype html>
<html lang="${isPt ? "pt-BR" : "en"}">
<head>
${head({lang,title,description,canonical,alternate,noindex})}
<link rel="stylesheet" href="${sitePath("/assets/style.css")}">
${schema ? `<script type="application/ld+json">${JSON.stringify(schema).replace(/</g,"\\u003c")}</script>` : ""}
</head>
<body>
<a class="skip-link" href="#main-content">${isPt ? "Pular para o conteúdo" : "Skip to content"}</a>
<header class="site-header">
<div class="shell header-inner">
<a class="brand" href="${home}">${BRAND}</a>
<nav class="nav" aria-label="${isPt ? "Navegação principal" : "Main navigation"}">
<a href="${home}#tools">${isPt ? "Catálogo" : "Catalog"}</a>
<a href="${sitePath(isPt ? resourcePages.pt.path : resourcePages.en.path)}">${isPt ? "Recursos" : "Resources"}</a>
<a href="${sitePath(isPt ? editorialPages.pt.path : editorialPages.en.path)}">${isPt ? "Critérios" : "About"}</a>
<a href="${AGENSI}" target="_blank" rel="noopener">Agensi</a>
<a href="${GITHUB}" target="_blank" rel="noopener">GitHub</a>${homeVariant ? `
<div class="home-variant-switch" role="group" aria-label="${isPt ? "Versões da página inicial" : "Home page versions"}">
<a href="${sitePath("/")}"${homeVariant === "current" ? ' aria-current="page"' : ""}>${isPt ? "Home atual" : "Current home"}</a>
<a href="${sitePath("/home2/")}"${homeVariant === "home2" ? ' aria-current="page"' : ""}>Home 2</a>
<a href="${sitePath("/home3/")}"${homeVariant === "home3" ? ' aria-current="page"' : ""}>Home 3</a>
</div>` : ""}
<a class="language-link" href="${otherPath}" lang="${isPt ? "en" : "pt-BR"}" hreflang="${isPt ? "en" : "pt-BR"}">${isPt ? "English" : "Português"}</a>
</nav>
</div>
</header>
<main id="main-content" class="shell ${detail ? "detail-page" : "catalog-page"}${homeVariant && homeVariant !== "current" ? ` home-variant home-variant--${homeVariant}` : ""}" tabindex="-1">${body}</main>
<footer class="site-footer">
<div class="shell footer-inner">
<div>
<p class="brand">${BRAND}</p>
<p>${isPt ? "Ferramentas de inteligência artificial para o jornalismo." : "Artificial intelligence tools for journalism."}</p>
<p><a href="${sitePath(isPt ? editorialPages.pt.path : editorialPages.en.path)}">${isPt ? "Sobre e critérios editoriais" : "About and editorial criteria"}</a></p>
</div>
<small>© <span data-year>${new Date().getFullYear()}</span> ${BRAND}</small>
</div>
</footer>
<script src="${sitePath("/assets/main.js")}" defer></script>
</body></html>`;
}

function schemaFor(title, description, url, lang, breadcrumbs = []) {
  const organizationId = `${siteUrl("/")}#organization`;
  const websiteId = `${siteUrl("/")}#website`;
  const pageId = `${url}#webpage`;
  const graph = [
    {
      "@type": "Organization",
      "@id": organizationId,
      "name": BRAND,
      "url": siteUrl("/"),
      "sameAs": [AGENSI, GITHUB]
    },
    {
      "@type": "WebSite",
      "@id": websiteId,
      "name": BRAND,
      "url": siteUrl("/"),
      "inLanguage": ["pt-BR", "en"],
      "publisher": {"@id": organizationId}
    },
    {
      "@type": "WebPage",
      "@id": pageId,
      "name": title,
      "description": description,
      "url": url,
      "inLanguage": lang === "pt" ? "pt-BR" : "en",
      "isPartOf": {"@id": websiteId},
      "publisher": {"@id": organizationId}
    }
  ];
  if (breadcrumbs.length) {
    graph.push({
      "@type": "BreadcrumbList",
      "itemListElement": breadcrumbs.map((breadcrumb, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "name": breadcrumb.name,
        "item": breadcrumb.url
      }))
    });
  }
  return {
    "@context": "https://schema.org",
    "@graph": graph
  };
}

function catalogPage(lang, homeVariant = "current") {
  const pt = lang === "pt";
  const isAlternateHome = homeVariant !== "current";
  const url = pt ? siteUrl(homeVariant === "current" ? "/" : `/${homeVariant}/`) : siteUrl("/en/");
  const title = pt && homeVariant === "home2"
    ? "AMAPÁ DIGITAL | Home 2 — Jornalismo e inteligência artificial"
    : pt && homeVariant === "home3"
      ? "AMAPÁ DIGITAL | Home 3 — Dados para o jornalismo"
      : pt
        ? "AMAPÁ DIGITAL | IA para jornalismo e redações"
        : "AMAPÁ DIGITAL | AI tools for journalism";
  const desc = pt && homeVariant === "home2"
    ? "Uma versão visual do AMAPÁ DIGITAL inspirada em redações de inteligência artificial, com ferramentas para apuração, verificação e contexto."
    : pt && homeVariant === "home3"
      ? "Uma versão visual do AMAPÁ DIGITAL inspirada em painéis de dados, com ferramentas para apuração, verificação e contexto editorial."
      : pt
    ? "Ferramentas e guias de IA para jornalistas no Amapá: apuração, verificação de fontes, dados públicos e publicação responsável."
    : "AI tools and guides for journalism in Amapá: reporting, source verification, public data and responsible publishing.";
  const cards = tools.map(t => {
    const href = sitePath(pt ? `/skills/${t.slug}/` : `/en/skills/${t.en}/`);
    const name = pt ? t.title : t.titleEn;
    const summary = pt ? t.summary : t.summaryEn;
    const category = pt ? t.category : t.categoryEn;
    const group = groups.find(({ categories }) => categories.includes(t.category));
    return `<article class="card" data-group="${group.id}" data-reveal>
<span class="card-light" aria-hidden="true"></span>
<p class="tag">${esc(category)}</p>
<h3><a class="card-link" href="${href}">${esc(name)}${arrow()}</a></h3>
<p class="card-summary">${esc(summary)}</p>
${agensiLink(t, lang)}
</article>`;
  }).join("\n");
  const filters = [{id: "all", pt: "Todas", en: "All"}, ...groups].map(group =>
    `<button type="button" data-filter="${group.id}" aria-pressed="${group.id === "all"}">${group[lang]}</button>`
  ).join("\n");
  const alternateHero = homeVariant === "home2" ? `
<section class="hero hero--neural" aria-labelledby="hero-title">
<div class="hero-atmosphere" aria-hidden="true">
<div class="hero-grid"><span></span><span></span><span></span></div>
<span class="hero-particles"></span>
</div>
<div class="hero-stage">
<div class="hero-copy">
<p class="hero-kicker">${pt ? "Jornalismo, tecnologia e informação" : "Journalism, technology and information"}</p>
<h1 id="hero-title"><span>${pt ? "Tecnologia que apoia." : "Technology that supports."}</span> <em>${pt ? "Jornalismo que responde." : "Journalism that answers."}</em></h1>
<p class="lead">${pt
  ? "Um espaço de ferramentas para investigar com mais contexto, verificar evidências e manter a responsabilidade editorial nas mãos de pessoas."
  : "A space for tools to investigate with context, verify evidence and keep editorial responsibility in human hands."}</p>
<a class="button" href="#tools">${pt ? "Explorar ferramentas" : "Explore the tools"}${arrow("down")}</a>
<div class="hero-steps" aria-label="${pt ? "Etapas editoriais" : "Editorial stages"}">
<span><b>01</b>${pt ? "Apurar" : "Report"}</span><span><b>02</b>${pt ? "Verificar" : "Verify"}</span><span><b>03</b>${pt ? "Contextualizar" : "Contextualize"}</span>
</div>
</div>
<div class="hero-media" aria-hidden="true">
<img src="${sitePath("/assets/home2-neural-room.webp")}" width="1600" height="800" alt="" fetchpriority="high">
<span class="hero-media-shade"></span>
<div class="hero-media-note"><span class="hero-media-note__signal"></span>${pt ? "IA como apoio. Jornalismo como compromisso." : "AI as support. Journalism as a commitment."}</div>
</div>
<button class="hero-motion-toggle" type="button" data-resume-label="${pt ? "Retomar animações" : "Resume animations"}" hidden>${pt ? "Pausar animações" : "Pause animations"}</button>
</div>
</section>` : `
<section class="hero hero--dashboard" aria-labelledby="hero-title">
<div class="hero-atmosphere" aria-hidden="true">
<div class="hero-grid"><span></span><span></span><span></span></div>
<span class="hero-particles"></span>
</div>
<div class="hero-stage">
<div class="hero-copy">
<p class="hero-kicker">${pt ? "Ferramentas para uma apuração mais clara" : "Tools for clearer reporting"}</p>
<h1 id="hero-title"><span>${pt ? "Menos ruído." : "Less noise."}</span> <em>${pt ? "Mais contexto." : "More context."}</em></h1>
<p class="lead">${pt
  ? "Dados, fontes e evidências em perspectiva. Explore recursos de IA para apoiar o trabalho jornalístico — sem automatizar o julgamento editorial."
  : "Data, sources and evidence in perspective. Explore AI tools that support journalism—without automating editorial judgment."}</p>
<a class="button" href="#tools">${pt ? "Encontrar uma ferramenta" : "Find a tool"}${arrow("down")}</a>
<div class="hero-steps" aria-label="${pt ? "Princípios da apuração" : "Reporting principles"}">
<span><b>01</b>${pt ? "Fontes" : "Sources"}</span><span><b>02</b>${pt ? "Evidências" : "Evidence"}</span><span><b>03</b>${pt ? "Contexto" : "Context"}</span>
</div>
</div>
<div class="hero-media" aria-hidden="true">
<img src="${sitePath("/assets/home3-data-dashboard.webp")}" width="1024" height="768" alt="" fetchpriority="high">
<span class="hero-media-shade"></span>
<div class="hero-media-note"><span class="hero-media-note__signal"></span>${pt ? "Dado sem contexto não é conclusão." : "Data without context is not a conclusion."}</div>
</div>
<button class="hero-motion-toggle" type="button" data-resume-label="${pt ? "Retomar animações" : "Resume animations"}" hidden>${pt ? "Pausar animações" : "Pause animations"}</button>
</div>
</section>`;
  const hero = homeVariant === "current" ? `
<section class="hero" aria-labelledby="hero-title">
<div class="hero-atmosphere" aria-hidden="true">
<div class="hero-grid"><span></span><span></span><span></span></div>
<span class="hero-particles"></span>
</div>
<div class="hero-stage">
<div class="hero-copy">
<h1 id="hero-title"><span>${pt ? "Inteligência artificial" : "Artificial intelligence"}</span> <em>${pt ? "para o jornalismo." : "for journalism."}</em></h1>
<p class="lead">${pt
  ? "Ferramentas de IA para apurar, verificar evidências, analisar dados e publicar com responsabilidade editorial."
  : "AI tools for reporting, verifying evidence, analyzing data and publishing with editorial accountability."}</p>
<a class="button" href="#tools">${pt ? "Explorar ferramentas" : "Explore the tools"}${arrow("down")}</a>
</div>
<div class="hero-media" aria-hidden="true">
<img src="${sitePath("/assets/newsroom-scan.webp")}"
     srcset="${sitePath("/assets/newsroom-scan-640.webp")} 640w, ${sitePath("/assets/newsroom-scan.webp")} 1200w"
     sizes="(min-width: 85rem) 78rem, (max-width: 25rem) calc(100vw - 2rem), 92vw"
     width="1200" height="800" alt="" fetchpriority="high">
<span class="scan"></span>
<span class="hero-media-shade"></span>
${scanOverlay(pt)}
</div>
<button class="hero-motion-toggle" type="button" data-resume-label="${pt ? "Retomar animações" : "Resume animations"}" hidden>${pt ? "Pausar animações" : "Pause animations"}</button>
</div>
</section>` : alternateHero;
  const body = `
<div class="reading-progress" aria-hidden="true"></div>${hero}
<section class="training-feature" aria-labelledby="training-feature-title">
<div class="training-feature__copy">
<p class="tag">${pt ? "Formação recomendada" : "Recommended training"}</p>
<h2 id="training-feature-title">${esc(recommendedOffers[0].name)}</h2>
<p class="training-feature__summary">${pt
  ? "Uma oferta externa para quem quer aprofundar o uso de IA no jornalismo. Consulte conteúdo, produtor e condições diretamente na Hotmart."
  : "An external training offer for journalists interested in AI. Check the course content, provider and terms directly on Hotmart."}</p>
<p class="training-feature__disclosure">${pt
  ? "Link de afiliado: a AMAPÁ DIGITAL pode receber comissão por compras realizadas por este link."
  : "Affiliate link: AMAPÁ DIGITAL may earn a commission on purchases made through this link."}</p>
</div>
<div class="training-feature__action">
<span class="training-feature__mark" aria-hidden="true">${pt ? "FORMAÇÃO" : "TRAINING"}<br>01 / IA</span>
<a class="button button--primary" href="${esc(recommendedOffers[0].url)}" target="_blank" rel="sponsored nofollow noopener">${pt ? "Ver na Hotmart" : "View on Hotmart"}${arrow("external")}</a>
</div>
</section>
<section id="tools" class="catalog" aria-labelledby="catalog-title" tabindex="-1">
<div class="catalog-heading">
<div class="catalog-intro" data-reveal>
<h2 id="catalog-title">${pt ? "Catálogo de ferramentas" : "Tools catalog"}</h2>
<p>${pt ? "Recursos organizados por etapas do trabalho jornalístico." : "Resources organized around the stages of journalistic work."}</p>
</div>
<div class="catalog-search" data-search data-reveal hidden>
<label for="catalog-query">${pt ? "Buscar ferramentas" : "Search tools"}</label>
<div class="search-control">
<span class="search-icon" aria-hidden="true"></span>
<input type="search" id="catalog-query" placeholder="${pt ? "Ex.: fontes, IBGE, SEO" : "E.g. sources, IBGE, SEO"}" aria-controls="catalog-results">
</div>
</div>
</div>
<div class="catalog-controls" data-controls data-reveal hidden>
<div class="filters" role="group" aria-label="${pt ? "Filtrar por etapa" : "Filter by stage"}">
${filters}
</div>
<p class="result-count" role="status" aria-atomic="true"></p>
</div>
<div id="catalog-results" class="card-grid">
${cards}
</div>
<div class="empty-state" data-empty hidden>
<h3>${pt ? "Nenhuma ferramenta encontrada" : "No tools found"}</h3>
<p>${pt ? "Experimente outro termo ou escolha outra etapa." : "Try another term or select a different stage."}</p>
<button type="button" class="button button--secondary" data-reset>${pt ? "Limpar busca e filtros" : "Clear search and filters"}</button>
</div>
</section>
<section class="editorial-note" data-reveal>
<h2>${pt ? "Princípio editorial" : "Editorial principle"}</h2>
<p>${pt
  ? "A inteligência artificial pode apoiar tarefas, organizar informações e acelerar processos. A responsabilidade pela apuração, pela verificação e pela publicação permanece com profissionais humanos."
  : "Artificial intelligence can support tasks, organize information and accelerate workflows. Responsibility for reporting, verification and publication remains with human professionals."}</p>
<a class="text-link" href="${AGENSI}" target="_blank" rel="noopener">${pt ? "Conheça o projeto na Agensi" : "Explore the project on Agensi"}${arrow("external")}</a>
<a class="text-link" href="${sitePath(pt ? resourcePages.pt.path : resourcePages.en.path)}">${pt ? "Ver plugins, MCPs e agentes recomendados" : "Explore recommended plugins, MCPs and agents"}${arrow("right")}</a>
</section>`;
  return layout({
    lang,title,description:desc,canonical:url,
    alternate:isAlternateHome ? null : {pt:siteUrl("/"),en:siteUrl("/en/")},
    body,schema:schemaFor(title,desc,url,lang),noindex:isAlternateHome,
    homeVariant:pt ? homeVariant : null,
    detail:false
  });
}

function detailPage(tool, lang) {
  const pt = lang === "pt";
  const notes = guideNotes[tool.slug];
  if (!notes) throw new Error(`Fontes e limitações ausentes para a página ${tool.slug}.`);
  const url = pageUrl(tool, lang);
  const titleText = pt ? tool.title : tool.titleEn;
  const summary = pt ? tool.summary : tool.summaryEn;
  const problem = pt ? tool.problem : tool.problemEn;
  const use = pt ? tool.use : tool.useEn;
  const output = pt ? tool.output : tool.outputEn;
  const category = pt ? tool.category : tool.categoryEn;
  const limitation = notes.limitation[pt ? 0 : 1];
  const title = `${titleText} | AMAPÁ DIGITAL`;
  const description = summary;
  const home = sitePath(pt ? "/" : "/en/");
  const sections = [
    { id: "challenge", title: pt ? "O desafio jornalístico" : "The journalistic challenge", body: `<p>${esc(problem)}</p>` },
    { id: "usage", title: pt ? "Como utilizar" : "How to use it", body: `<ul>${use.map(item => `<li>${esc(item)}</li>`).join("")}</ul>` },
    { id: "output", title: pt ? "Resultado esperado" : "Expected output", body: `<p>${esc(output)}</p>` },
    {
      id: "references",
      title: pt ? "Fontes de referência" : "Reference sources",
      body: `<ul>${notes.sources.map(([label, href]) => `<li><a href="${esc(href)}" target="_blank" rel="noopener">${esc(label)}${arrow("external")}</a></li>`).join("")}</ul>`
    },
    {
      id: "limitations",
      title: pt ? "Limitações e cuidados" : "Limitations and safeguards",
      body: `<p>${esc(limitation)}</p>`
    },
    {
      id: "review",
      title: pt ? "Autoria e revisão" : "Authorship and review",
      body: `<p>${pt
        ? `Orientação e curadoria editorial: ${BRAND}. Data da última revisão editorial: não registrada.`
        : `Editorial guidance and curation: ${BRAND}. Date of last editorial review: not recorded.`}</p>`
    },
    {
      id: "responsibility",
      title: pt ? "Responsabilidade editorial" : "Editorial responsibility",
      body: `<p>${pt
        ? "A ferramenta oferece apoio ao trabalho jornalístico. Documentos, números, citações e conclusões devem ser conferidos por uma pessoa responsável antes de qualquer publicação."
        : "The tool supports journalistic work. Documents, figures, quotations and conclusions must be checked by a responsible person before publication."}</p>`
    }
  ];
  const body = `
<nav class="breadcrumb" aria-label="${pt ? "Você está em" : "Breadcrumb"}">
<a class="text-link" href="${home}#tools">${arrow("left")}${pt ? "Voltar ao catálogo" : "Back to catalog"}</a>
</nav>
<div class="detail-heading">
<p class="tag">${esc(category)}</p>
<h1>${esc(titleText)}</h1>
<p class="lead">${esc(summary)}</p>
<p class="byline">${pt ? "Orientação e curadoria editorial" : "Editorial guidance and curation"}: ${BRAND}</p>
${agensiLink(tool, lang, true)}
</div>
<div class="detail-layout">
<nav class="detail-index" aria-labelledby="index-title">
<p id="index-title">${pt ? "Nesta página" : "On this page"}</p>
<ul>
${sections.map(section => `<li><a href="#${section.id}">${esc(section.title)}</a></li>`).join("\n")}
</ul>
</nav>
<article class="tool-guide">
${sections.map(section => `<section id="${section.id}" tabindex="-1">
<h2>${esc(section.title)}</h2>
${section.body}
</section>`).join("\n")}
</article>
</div>`;
  return layout({
    lang,title,description,canonical:url,
    alternate:{pt:pageUrl(tool,"pt"),en:pageUrl(tool,"en")},
    body,schema:schemaFor(title,description,url,lang,[
      {name:pt ? "Catálogo" : "Catalog",url:`${DOMAIN}${home}`},
      {name:titleText,url}
    ]),detail:true
  });
}

function newsroomTechnologyPage(lang) {
  const pt = lang === "pt";
  const page = pt ? resourcePages.pt : resourcePages.en;
  const url = siteUrl(page.path);
  const title = `${pt ? page.title : page.titleEn} | AMAPÁ DIGITAL`;
  const description = page.description;
  const sections = newsroomResources.map(section => {
    const heading = pt ? section.title : section.titleEn;
    const cards = section.items.map(item => {
      const links = item.links.map(([label, href]) =>
        `<a class="text-link" href="${esc(href)}" target="_blank" rel="noopener">${esc(label)}${arrow("external")}</a>`
      ).join("");
      return `<article class="card resource-card">
<span class="card-light" aria-hidden="true"></span>
<h3>${esc(item.name)}</h3>
<p class="card-summary">${esc(pt ? item.description : item.descriptionEn)}</p>
<p class="resource-author">${pt ? "Projeto autor/desenvolvedor" : "Author/developer project"}: <a href="${esc(item.authorUrl)}" target="_blank" rel="noopener">${esc(item.author)}</a></p>
<p class="resource-review">${pt ? "Revisão editorial" : "Editorial review"}: ${pt ? "não registrada" : "not recorded"}</p>
<div class="resource-links">${links}</div>
</article>`;
    }).join("\n");
    return `<section class="resource-section" aria-labelledby="resource-${section.id}">
<h2 id="resource-${section.id}">${esc(heading)}</h2>
<div class="card-grid">${cards}</div>
</section>`;
  }).join("\n");
  const skills = tools.slice(-3).map(tool => {
    const href = sitePath(pt ? `/skills/${tool.slug}/` : `/en/skills/${tool.en}/`);
    return `<article class="card">
<span class="card-light" aria-hidden="true"></span>
<p class="tag">${esc(pt ? tool.category : tool.categoryEn)}</p>
<h3><a class="card-link" href="${href}">${esc(pt ? tool.title : tool.titleEn)}${arrow()}</a></h3>
<p class="card-summary">${esc(pt ? tool.summary : tool.summaryEn)}</p>
</article>`;
  }).join("\n");
  const body = `
<nav class="breadcrumb" aria-label="${pt ? "Você está em" : "Breadcrumb"}">
<a class="text-link" href="${sitePath(pt ? "/" : "/en/")}#tools">${arrow("left")}${pt ? "Voltar ao catálogo" : "Back to catalog"}</a>
</nav>
<div class="detail-heading">
<p class="tag">${pt ? "Recursos para a redação" : "Newsroom resources"}</p>
<h1>${esc(pt ? page.title : page.titleEn)}</h1>
<p class="lead">${esc(description)}</p>
</div>
<div class="resource-disclaimer">
<p>${pt
  ? "Os projetos e desenvolvedores externos são creditados em cada item; a presença no catálogo não significa parceria ou endosso. Disponibilidade, limites gratuitos, licenças e requisitos podem mudar. Confira as páginas oficiais antes de adotar uma ferramenta. Não envie documentos sigilosos, dados pessoais ou informações de fontes a serviços externos sem autorização da redação."
  : "External projects and developers are credited on each entry; inclusion does not imply partnership or endorsement. Availability, free-tier limits, licenses and requirements may change. Check official pages before adopting a tool. Do not send confidential records, personal data or source information to external services without newsroom approval."}</p>
</div>
${sections}
<section class="resource-section" aria-labelledby="workflow-skills">
<h2 id="workflow-skills">${pt ? "Skills editoriais para testar" : "Editorial skills to try"}</h2>
<div class="card-grid">${skills}</div>
</section>
<section class="resource-section" aria-labelledby="affiliate-offers">
<h2 id="affiliate-offers">${pt ? "Formação recomendada" : "Recommended training"}</h2>
<div class="card-grid">
${recommendedOffers.map(offer => `<article class="card resource-card">
<span class="card-light" aria-hidden="true"></span>
<h3>${esc(offer.name)}</h3>
<p class="card-summary">${esc(pt ? offer.description : offer.descriptionEn)}</p>
<p class="resource-author">${pt ? "Produtor" : "Provider"}: <a href="${esc(offer.url)}" target="_blank" rel="sponsored nofollow noopener">${pt ? "consulte a página da oferta" : "see the offer page"}${arrow("external")}</a></p>
<p class="affiliate-disclosure">${pt
  ? "Link de afiliado: a AMAPÁ DIGITAL pode receber comissão se você comprar por este link. A indicação não é uma avaliação independente; confira produtor, conteúdo, preço e condições na Hotmart."
  : "Affiliate link: AMAPÁ DIGITAL may earn a commission if you purchase through this link. This listing is not an independent review; check the provider, content, price and terms on Hotmart."}</p>
<a class="button button--secondary" href="${esc(offer.url)}" target="_blank" rel="sponsored nofollow noopener">${pt ? "Ver na Hotmart" : "View on Hotmart"}${arrow("external")}</a>
</article>`).join("\n")}
</div>
</section>
<section class="editorial-note">
<h2>${pt ? "Comece com supervisão editorial" : "Start with editorial oversight"}</h2>
<p>${pt
  ? "As instruções de agentes incluídas no repositório são perfis para o Copilot; elas não instalam nem substituem GPT Researcher, Open Notebook ou Flowise. As integrações MCP também precisam ser ativadas e autorizadas localmente."
  : "The agent instructions included in this repository are Copilot profiles; they do not install or replace GPT Researcher, Open Notebook or Flowise. MCP integrations must also be enabled and authorized locally."}</p>
<a class="text-link" href="${GITHUB}" target="_blank" rel="noopener">${pt ? "Ver o projeto no GitHub" : "View the project on GitHub"}${arrow("external")}</a>
</section>`;
  return layout({
    lang,title,description,canonical:url,
    alternate:{pt:siteUrl(resourcePages.pt.path),en:siteUrl(resourcePages.en.path)},
    body,schema:schemaFor(title,description,url,lang,[
      {name:pt ? "Catálogo" : "Catalog",url:`${DOMAIN}${sitePath(pt ? "/" : "/en/")}`},
      {name:pt ? page.title : page.titleEn,url}
    ]),detail:true
  });
}

function editorialPolicyPage(lang) {
  const pt = lang === "pt";
  const page = pt ? editorialPages.pt : editorialPages.en;
  const url = siteUrl(page.path);
  const title = `${pt ? page.title : page.titleEn} | ${BRAND}`;
  const description = pt
    ? "Conheça quem mantém o catálogo, como os recursos são selecionados, citados e revisados e quais limites se aplicam."
    : "Learn who maintains the catalog, how resources are selected, credited and reviewed, and what limitations apply.";
  const sections = pt ? [
    ["Responsabilidade e autoria", `<p>A AMAPÁ DIGITAL responde pela curadoria do catálogo e pela orientação editorial original destas páginas. Quando uma ficha trata de produto, serviço ou projeto externo, o projeto responsável/desenvolvedor é creditado junto aos links oficiais. A inclusão não representa parceria, certificação ou endosso.</p>`],
    ["Critérios de seleção", `<ul><li>Utilidade concreta para apuração, verificação, dados, edição ou publicação.</li><li>Preferência por documentação oficial, código-fonte ou páginas do próprio projeto.</li><li>Indicação explícita de requisitos, custos conhecidos e cuidados de privacidade quando pertinentes.</li><li>Revisão humana: ferramentas de IA apoiam tarefas; não substituem conferência jornalística.</li></ul>`],
    ["Fontes, limites e revisão", `<p>As páginas de orientação listam fontes de referência e limites conhecidos. Links podem mudar e planos, preços, licenças ou cotas são sujeitos a alteração. Uma resposta HTTP bem-sucedida confirma apenas que um endereço respondeu — não confirma a precisão editorial, o preço ou a disponibilidade.</p><p>As datas de revisão só serão publicadas após uma conferência editorial registrada. No momento, as páginas não têm uma data de revisão registrada. Como rotina recomendada, reavaliar links e condições externas a cada 90 dias e quando houver mudança relevante no serviço. Links de afiliado e a possibilidade de comissão são identificados junto à oferta.</p>`],
    ["Como reportar uma correção", `<p>Se encontrar link quebrado, atribuição incorreta ou informação desatualizada, consulte o <a href="${GITHUB}" target="_blank" rel="noopener">repositório do projeto</a> e envie uma correção com a página e a fonte oficial que a sustenta.</p>`]
  ] : [
    ["Responsibility and authorship", `<p>AMAPÁ DIGITAL is responsible for catalog curation and the original editorial guidance on these pages. When an entry covers an external product, service or project, the responsible project/developer is credited alongside its official links. Inclusion does not imply partnership, certification or endorsement.</p>`],
    ["Selection criteria", `<ul><li>Practical value for reporting, verification, data, editing or publishing.</li><li>Preference for official documentation, source code or the project's own pages.</li><li>Clear notes about requirements, known costs and privacy safeguards where relevant.</li><li>Human review: AI tools support tasks; they do not replace journalistic verification.</li></ul>`],
    ["Sources, limitations and review", `<p>Guidance pages list reference sources and known limitations. Links may change, and plans, prices, licenses or quotas can change. A successful HTTP response only confirms that an address responded; it does not confirm editorial accuracy, price or availability.</p><p>Review dates will be published only after an editorial check has been recorded. At present, no review date is recorded for these pages. As a recommended routine, recheck links and external terms every 90 days and whenever a service changes materially. Affiliate links and potential commissions are disclosed alongside the offer.</p>`],
    ["Suggest a correction", `<p>If you find a broken link, incorrect attribution or outdated information, consult the <a href="${GITHUB}" target="_blank" rel="noopener">project repository</a> and submit a correction with the page and supporting official source.</p>`]
  ];
  const body = `
<nav class="breadcrumb" aria-label="${pt ? "Você está em" : "Breadcrumb"}">
<a class="text-link" href="${sitePath(pt ? "/" : "/en/")}">${arrow("left")}${pt ? "Voltar ao catálogo" : "Back to catalog"}</a>
</nav>
<div class="detail-heading">
<p class="tag">${pt ? "Transparência editorial" : "Editorial transparency"}</p>
<h1>${esc(pt ? page.title : page.titleEn)}</h1>
<p class="lead">${esc(description)}</p>
<p class="byline">${pt ? "Curadoria do catálogo" : "Catalog curation"}: ${BRAND}</p>
</div>
<article class="tool-guide editorial-policy">
${sections.map(([heading, content], index) => `<section id="policy-${index + 1}"><h2>${heading}</h2>${content}</section>`).join("\n")}
</article>`;
  return layout({
    lang,title,description,canonical:url,
    alternate:{pt:siteUrl(editorialPages.pt.path),en:siteUrl(editorialPages.en.path)},
    body,schema:schemaFor(title,description,url,lang,[
      {name:pt ? "Catálogo" : "Catalog",url:siteUrl(pt ? "/" : "/en/")},
      {name:pt ? page.title : page.titleEn,url}
    ]),detail:true
  });
}

function notFoundPage(lang) {
  const pt = lang === "pt";
  const title = pt ? "Página não encontrada | AMAPÁ DIGITAL" : "Page not found | AMAPÁ DIGITAL";
  const description = pt
    ? "A página solicitada não foi encontrada. Volte ao catálogo ou consulte os recursos para redações."
    : "The requested page could not be found. Return to the catalog or explore newsroom resources.";
  const body = `
<section class="not-found" aria-labelledby="not-found-title">
<p class="tag">404</p>
<h1 id="not-found-title">${pt ? "Esta página não foi encontrada" : "This page could not be found"}</h1>
<p>${description}</p>
<div class="not-found-links">
<a class="button button--primary" href="${sitePath(pt ? "/" : "/en/")}">${pt ? "Ir ao catálogo" : "Go to catalog"}${arrow()}</a>
<a class="button button--secondary" href="${sitePath(pt ? resourcePages.pt.path : resourcePages.en.path)}">${pt ? "Recursos para a redação" : "Newsroom resources"}${arrow()}</a>
</div>
</section>`;
  return layout({
    lang,title,description,alternate:{pt:siteUrl("/404.html"),en:siteUrl("/en/404.html")},
    body,noindex:true,detail:true
  });
}

const assetNames = [
  "banner-skills-journalism.svg",
  "style.css",
  "main.js",
  "editorial-desk.webp",
  "newsroom-scan.webp",
  "newsroom-scan-640.webp",
  "home2-neural-room.webp",
  "home3-data-dashboard.webp",
  "barlow-condensed-700.woff2",
  "chivo.woff2",
  "barlow-condensed-OFL.txt",
  "chivo-OFL.txt"
];
const siteAssets = await Promise.all(assetNames.map(async name => ({
  name,
  content: await fs.readFile(new URL(`./site-assets/${name}`, import.meta.url))
})));

await fs.rm(OUT, { recursive: true, force: true });
await mkdir(`${OUT}/assets`);

for (const { name, content } of siteAssets) {
  await write(`${OUT}/assets/${name}`, content);
}

await sharp(Buffer.from(await fs.readFile(new URL("./site-assets/banner-skills-journalism.svg", import.meta.url))))
  .png({ compressionLevel: 9 })
  .toFile(`${OUT}/assets/banner-skills-journalism.png`);

await write(`${OUT}/index.html`, catalogPage("pt"));
await write(`${OUT}/home2/index.html`, catalogPage("pt", "home2"));
await write(`${OUT}/home3/index.html`, catalogPage("pt", "home3"));
await write(`${OUT}/en/index.html`, catalogPage("en"));
await write(`${OUT}${resourcePages.pt.path}index.html`, newsroomTechnologyPage("pt"));
await write(`${OUT}${resourcePages.en.path}index.html`, newsroomTechnologyPage("en"));
await write(`${OUT}${editorialPages.pt.path}index.html`, editorialPolicyPage("pt"));
await write(`${OUT}${editorialPages.en.path}index.html`, editorialPolicyPage("en"));
await write(`${OUT}/404.html`, notFoundPage("pt"));
await write(`${OUT}/en/404.html`, notFoundPage("en"));

for (const tool of tools) {
  await write(`${OUT}/skills/${tool.slug}/index.html`, detailPage(tool,"pt"));
  await write(`${OUT}/en/skills/${tool.en}/index.html`, detailPage(tool,"en"));
}

const urls = [
  {pt:siteUrl("/"), en:siteUrl("/en/")},
  {pt:siteUrl(resourcePages.pt.path), en:siteUrl(resourcePages.en.path)},
  {pt:siteUrl(editorialPages.pt.path), en:siteUrl(editorialPages.en.path)},
  ...tools.map(t => ({pt:pageUrl(t,"pt"),en:pageUrl(t,"en")}))
];

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
 xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.map(pair => `
<url>
 <loc>${pair.pt}</loc>
 <xhtml:link rel="alternate" hreflang="pt-BR" href="${pair.pt}"/>
 <xhtml:link rel="alternate" hreflang="en" href="${pair.en}"/>
 <xhtml:link rel="alternate" hreflang="x-default" href="${pair.pt}"/>
</url>
<url>
 <loc>${pair.en}</loc>
 <xhtml:link rel="alternate" hreflang="pt-BR" href="${pair.pt}"/>
 <xhtml:link rel="alternate" hreflang="en" href="${pair.en}"/>
 <xhtml:link rel="alternate" hreflang="x-default" href="${pair.pt}"/>
</url>`).join("")}
</urlset>`;

await write(`${OUT}/sitemap.xml`, sitemap);
await write(`${OUT}/robots.txt`,
`User-agent: *
Allow: /

Sitemap: ${siteUrl("/sitemap.xml")}
`);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#0a0d0b"/><stop offset="1" stop-color="#263222"/></linearGradient></defs>
<rect width="1200" height="630" fill="url(#g)"/>
<circle cx="1030" cy="90" r="260" fill="#c9f85a" opacity=".12"/>
<circle cx="120" cy="620" r="260" fill="#c9f85a" opacity=".10"/>
<rect x="80" y="90" width="12" height="450" fill="#c9f85a"/>
<text x="130" y="220" fill="#c9f85a" font-family="Arial,sans-serif" font-size="26" font-weight="700" letter-spacing="7">JORNALISMO • TECNOLOGIA • INFORMAÇÃO</text>
<text x="125" y="340" fill="#ffffff" font-family="Arial,sans-serif" font-size="86" font-weight="800">AMAPÁ DIGITAL</text>
<text x="132" y="415" fill="#e1eadc" font-family="Arial,sans-serif" font-size="34">Inteligência artificial para o jornalismo</text>
<text x="132" y="520" fill="#c9f85a" font-family="Arial,sans-serif" font-size="22">amapadigital.com.br</text>
</svg>`;

await write(`${OUT}/assets/og-amapa-digital.svg`, svg);
await sharp(Buffer.from(svg))
  .png()
  .resize(1200,630)
  .toFile(`${OUT}/assets/og-amapa-digital.png`);

await write(`${OUT}/_redirects`, `${sitePath("/skills")} ${sitePath("/")} 301\n${sitePath("/skills/")} ${sitePath("/")}\n${sitePath("/*")} ${sitePath("/404.html")} 404\n`);
await write(`${OUT}/.htaccess`, `Options -Indexes
RewriteEngine On
RewriteBase ${sitePath("/")}
ErrorDocument 404 ${sitePath("/404.html")}
RewriteRule ^skills/?$ ${sitePath("/")} [R=301,L]
`);

console.log(`Build concluído: ${10 + tools.length * 2} páginas HTML.`);
console.log(`Sitemap: ${OUT}/sitemap.xml`);
console.log(`Imagem OG: ${OUT}/assets/og-amapa-digital.png`);
