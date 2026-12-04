export type Source = {
  name: string;
  url: string;
  category: string;
  logo: string;
  uf: string | null; // nulo: cobre o Brasil todo
  priority: 1 | 2 | 3; // quanto maior, menos notícias por coleta
};

type Fonte = [nome: string, feed: string, categoria: string, site: string, uf?: string | null, prioridade?: 1 | 2 | 3];

// Quem tem RSS entra pelo endereço. Quem não tem entra por uma busca no Google Notícias.
// Para adicionar uma fonte, teste o feed antes.
const FONTES: Fonte[] = [
  // Portais nacionais
  // Sem feed que funcione: Agro em Campo, Agrolink, Notícias Agrícolas, Agrofy, Portal do Agronegócio, Portal DBO.
  ["Canal Rural", "https://www.canalrural.com.br/feed/", "Agronegócio", "canalrural.com.br"],
  ["Globo Rural", "https://globorural.globo.com/rss/globorural/", "Agronegócio", "globorural.globo.com"],
  ["G1 Agronegócio", "https://g1.globo.com/rss/g1/economia/agronegocio/", "Mercado", "g1.globo.com"],
  ["AgFeed", "https://agfeed.com.br/feed/", "Agronegócio", "agfeed.com.br"],
  ["Farmnews", "https://www.farmnews.com.br/feed/", "Agronegócio", "farmnews.com.br", null, 2],
  ["Pensar Agro", "https://pensaragro.com.br/feed/", "Agronegócio", "pensaragro.com.br", null, 2],
  // Economia e mercado
  // Sem feed que funcione: InfoMoney, Valor, Reuters Brasil, CNN Brasil.
  ["Money Times Agro", "https://www.moneytimes.com.br/tag/agronegocio/feed/", "Mercado", "moneytimes.com.br"],
  ["Forbes Agro", "https://forbes.com.br/forbesagro/feed/", "Mercado", "forbes.com.br"],
  // Clima
  // Sem feed que funcione: Climatempo, CPTEC/INPE.
  ["Metsul", "https://metsul.com/feed/", "Clima", "metsul.com"],
  ["INMET", "site:inmet.gov.br when:45d", "Clima", "inmet.gov.br"],
  // Governo federal e pesquisa
  ["Embrapa", "site:embrapa.br when:45d", "Agricultura", "embrapa.br"],
  ["Ministério da Agricultura", "site:gov.br/agricultura when:45d", "Política Agro", "gov.br"],
  ["CONAB", "site:conab.gov.br when:45d", "Mercado", "conab.gov.br"],
  // Pecuária
  // Sem feed que funcione: MilkPoint, Scot Consultoria.
  ["BeefPoint", "https://www.beefpoint.com.br/feed/", "Pecuária", "beefpoint.com.br"],
  ["Compre Rural", "https://www.comprerural.com/feed/", "Pecuária", "comprerural.com"],
  // Cooperativas
  ["Castrolanda", "https://www.castrolanda.coop.br/feed/", "Agronegócio", "castrolanda.coop.br", "PR", 2],
  ["Coamo", '"Coamo"', "Agronegócio", "coamo.com.br", "PR", 2],
  ["C.Vale", '"C.Vale" cooperativa', "Agronegócio", "cvale.com.br", "PR", 3],
  ["Cocamar", '"Cocamar"', "Agronegócio", "cocamar.com.br", "PR", 3],
  ["Aurora Coop", '"Aurora Coop"', "Pecuária", "aurora.coop.br", null, 3],
  // Federações estaduais de agricultura
  ["Sistema FAEP", '"Sistema FAEP"', "Política Agro", "sistemafaep.org.br", "PR", 2],
  ["Famato", '"Famato"', "Política Agro", "famato.org.br", "MT", 2],
  ["Faeg", '"Faeg" agro', "Política Agro", "faeg.com.br", "GO", 3],
  ["Farsul", '"Farsul"', "Política Agro", "farsul.org.br", "RS", 2],
  ["Famasul", '"Famasul"', "Política Agro", "famasul.com.br", "MS", 2],
  ["Faemg", '"Faemg" agro', "Política Agro", "sistemafaemg.com.br", "MG", 3],
  // Agências de defesa e extensão rural de cada estado
  ["ADAPAR", "site:adapar.pr.gov.br/Noticia when:45d", "Sanidade", "adapar.pr.gov.br", "PR"],
  ["Giro Paraná", '"IDR-Paraná" OR "Adapar" when:45d', "Agronegócio", "pr.gov.br", "PR"],
  ["EPAGRI", "https://www.epagri.sc.gov.br/feed/", "Agricultura", "epagri.sc.gov.br", "SC", 2],
  ["CIDASC", "site:cidasc.sc.gov.br when:45d", "Sanidade", "cidasc.sc.gov.br", "SC", 2],
  ["INDEA-MT", "site:indea.mt.gov.br when:45d", "Sanidade", "mt.gov.br", "MT", 2],
  ["IAGRO-MS", "site:iagro.ms.gov.br when:45d", "Sanidade", "ms.gov.br", "MS", 2],
  ["Agrodefesa-GO", "site:agrodefesa.go.gov.br when:45d", "Sanidade", "go.gov.br", "GO", 2],
  ["Adepará", "site:adepara.pa.gov.br when:45d", "Sanidade", "pa.gov.br", "PA", 2],
  ["Agro RS", "site:agricultura.rs.gov.br when:45d", "Agronegócio", "rs.gov.br", "RS", 2],
  ["IMA-MG", "site:ima.mg.gov.br when:45d", "Sanidade", "ima.mg.gov.br", "MG", 2],
  ["Emater-MG", "site:emater.mg.gov.br when:45d", "Agricultura", "emater.mg.gov.br", "MG", 2],
  ["Defesa Agro SP", "site:defesa.agricultura.sp.gov.br when:45d", "Sanidade", "sp.gov.br", "SP", 2],
  ["ADAB", "site:adab.ba.gov.br when:45d", "Sanidade", "adab.ba.gov.br", "BA", 3],
];

const googleNews = (busca: string) =>
  `https://news.google.com/rss/search?q=${encodeURIComponent(busca)}&hl=pt-BR&gl=BR&ceid=BR:pt-419`;

export const sources: Source[] = FONTES.map(([name, feed, category, site, uf = null, priority = 1]) => ({
  name,
  url: feed.startsWith("http") ? feed : googleNews(feed),
  category,
  logo: `https://www.google.com/s2/favicons?domain=${site}&sz=128`,
  uf,
  priority,
}));
