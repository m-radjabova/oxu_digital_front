import PageSizeSelect from '../../components/ui/PageSizeSelect'
import PageHeading from '../../components/PageHeading'
import Button from '../../components/ui/Button'
import { useColumnTable } from '../../hooks/useColumnTable'
import TableFilters from '../../components/ui/TableFilters'
import { researchClass } from '../../components/research/researchStyles'
import { MiniBar, StackedStrip } from "../../components/charts/Charts";
import ResearchSkeleton from "../../components/research/ResearchSkeleton";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ScienceOutlinedIcon from "@mui/icons-material/ScienceOutlined";
import UploadOutlinedIcon from "@mui/icons-material/UploadOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import BarChartOutlinedIcon from "@mui/icons-material/BarChartOutlined";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import ScheduleOutlinedIcon from "@mui/icons-material/ScheduleOutlined";
import HighlightOffOutlinedIcon from "@mui/icons-material/HighlightOffOutlined";
import MenuBookOutlinedIcon from "@mui/icons-material/MenuBookOutlined";
import LayersOutlinedIcon from "@mui/icons-material/LayersOutlined";
import EmojiEventsOutlinedIcon from "@mui/icons-material/EmojiEventsOutlined";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import Modal from "../../components/ui/Modal";
import { api, apiDownload } from "../../lib/api";

type Kind = "article" | "manual" | "monograph" | "book" | "thesis" | "dgu";
type Rating = {
  points: Record<Kind, number>;
  counts: Record<Kind, number>;
  scores?: Partial<Record<Kind, number>>;
  total: number;
  university: { rank: number; members: number };
  departments: {
    id: string;
    name: string;
    rank: number;
    total: number;
    members: number;
  }[];
};
type Doc = {
  id: string;
  kind?: Kind;
  documentName: string;
  author: string;
  department?: { name: string };
  createdAt: string;
  publishedAt: string;
  status?: string;
  reviewNote?: string;
  journal?: string;
  monographTitle?: string;
  publisher?: string;
  thesisType?: 'national' | 'international';
  conferenceName?: string;
  conferenceLocation?: string;
  withStudent?: boolean;
  impactFactor?: number;
  scopus?: boolean;
  pageCount?: number;
  coauthors?: string;
  url?: string;
  topic?: string;
  issn?: string;
  pages?: string;
  authorCount?: number;
  score: number;
};
const kinds: Kind[] = ["article", "manual", "monograph", "book", "thesis", "dgu"];
const labels: Record<Kind, string> = {
  article: "Maqola",
  manual: "O‘quv qo‘llanma",
  monograph: "Monografiya",
  book: "Kitob",
  thesis: "Tezis",
  dgu: "DGU / patent",
};
const icons = {
  article: <MenuBookOutlinedIcon />,
  manual: <DescriptionOutlinedIcon />,
  monograph: <LayersOutlinedIcon />,
  book: <MenuBookOutlinedIcon />,
  thesis: <DescriptionOutlinedIcon />,
  dgu: <DescriptionOutlinedIcon />,
};
const statuses = {
  approved: { label: "Tasdiqlangan", icon: <CheckCircleOutlineRoundedIcon /> },
  pending: { label: "Ko‘rib chiqilmoqda", icon: <ScheduleOutlinedIcon /> },
  rejected: { label: "Rad etilgan", icon: <HighlightOffOutlinedIcon /> },
};
const stateOf = (doc: Doc) =>
  doc.status === "approved" || doc.status === "rejected"
    ? doc.status
    : "pending";
function AcademicEmblem() {
  return (
    <svg
      className={researchClass("sr-emblem")}
      viewBox="0 0 180 155"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="sr-gold"
          x1="20"
          y1="20"
          x2="160"
          y2="150"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#fff2ae" />
          <stop offset=".5" stopColor="#ffc34c" />
          <stop offset="1" stopColor="#ed902d" />
        </linearGradient>
      </defs>
      <circle cx="90" cy="78" r="67" stroke="white" strokeOpacity=".1" />
      <circle cx="90" cy="78" r="57" stroke="white" strokeOpacity=".07" />
      {[-1, 1].map((side) => (
        <g
          key={side}
          transform={side === 1 ? "translate(180 0) scale(-1 1)" : undefined}
        >
          <path
            d="M73 137C22 125 13 68 40 24"
            stroke="#f1b344"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {Array.from({ length: 7 }, (_, i) => (
            <g
              key={i}
              transform={`translate(${33 - Math.sin((i / 6) * Math.PI) * 9} ${35 + i * 14}) rotate(${-15 - i * 11})`}
            >
              <ellipse
                rx="5"
                ry="11"
                transform="rotate(-35)"
                fill="url(#sr-gold)"
              />
              <ellipse
                cx="-11"
                cy="5"
                rx="4.5"
                ry="10"
                transform="rotate(-15)"
                fill="url(#sr-gold)"
              />
            </g>
          ))}
        </g>
      ))}
      <path
        d="m50 65 40-20 40 20-40 20-40-20Z"
        fill="url(#sr-gold)"
        stroke="#ffe5a2"
        strokeWidth="2"
      />
      <path d="M65 76v24c16 11 34 11 50 0V76L90 89 65 76Z" fill="#f9b535" />
      <path d="M130 65v31" stroke="#ffe38a" strokeWidth="3" />
      <path d="m130 92-5 12h10l-5-12Z" fill="#ffcf62" />
      <path
        d="m78 140 12-7 12 7"
        stroke="#f7c15b"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
export default function ResearchRatingPage() {
  const navigate = useNavigate();
  const [rating, setRating] = useState<Rating | null>(null);
  const [docs, setDocs] = useState<Doc[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("overview");
  const [search, setSearch] = useState("");
  const [kind, setKind] = useState("all");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [selected, setSelected] = useState<Doc | null>(null);
  const [upload, setUpload] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let active = true;
    Promise.all([
      api<Rating>("/research/my-rating", { dedupe: false }),
      api<Doc[]>("/articles", { dedupe: false }),
    ])
      .then(([data, documents]) => {
        if (active) {
          setRating(data);
          setDocs(documents);
          setError("");
        }
      })
      .catch((e) => {
        if (active)
          setError(e instanceof Error ? e.message : "Ma’lumotlar yuklanmadi.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [version]);
  async function download(doc: Doc) {
    setDownloading(true);
    try {
      const blob = await apiDownload(`/articles/${doc.id}/file`);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "ilmiy-hujjat.pdf";
      link.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "PDF yuklanmadi.");
    } finally {
      setDownloading(false);
    }
  }
  const approved = docs.filter((d) => stateOf(d) === "approved").length;
  const approvalPercent = docs.length
    ? Math.round((approved / docs.length) * 100)
    : 0;
  const rowsSource = docs.filter(
    (d) =>
      (kind === "all" || (d.kind || "article") === kind) &&
      (status === "all" || stateOf(d) === status) &&
      d.documentName
        .toLocaleLowerCase()
        .includes(search.trim().toLocaleLowerCase()),
  );
  const tableModel = useColumnTable(rowsSource, [{id:'name',label:'Hujjat',value:r=>r.documentName},{id:'kind',label:'Turi',value:r=>labels[r.kind||'article'],kind:'select'},{id:'status',label:'Holat',value:r=>statuses[stateOf(r)].label,kind:'select'},{id:'date',label:'Yuklangan sana',value:r=>new Date(r.createdAt).toLocaleDateString('sv-SE',{timeZone:'Asia/Tashkent'})}], ()=>setPage(1))
  const rows = tableModel.rows

  const pages = Math.max(1, Math.ceil(rows.length / limit));
  const current = Math.min(page, pages);
  const visible = rows.slice((current - 1) * limit, current * limit);
  const ranking = rating && (
    <section className={researchClass("sr-card sr-ranking")}>
      <h2>
        <EmojiEventsOutlinedIcon /> Reyting va natijalar
      </h2>
      <div className={researchClass("sr-university")}>
        <small>Universitet bo‘yicha o‘rningiz</small>
        <b>
          {rating.university.rank}
          <span>-o‘rin</span>
        </b>
        <p>{rating.university.members} nafar professor-o‘qituvchi orasida</p>
      </div>
      <h3>Kafedra bo‘yicha</h3>
      {rating.departments.length ? (
        rating.departments.map((d) => (
          <div className={researchClass("sr-department")} key={d.id}>
            <div>
              <b>{d.name}</b>
              <small>
                {d.members} nafar o‘qituvchi · {d.total} ball
              </small>
            </div>
            <strong>
              {d.rank}
              <small>-o‘rin</small>
            </strong>
          </div>
        ))
      ) : (
        <p className={researchClass("sr-muted")}>Faol kafedra biriktirilmagan.</p>
      )}
    </section>
  );
  const composition = rating && (
    <section className={researchClass("sr-card sr-composition")}>
      <h2>
        Reyting tarkibi{" "}
        <InfoOutlinedIcon titleAccess="Faqat tasdiqlangan hujjatlar ballari hisoblanadi" />
      </h2>
      {kinds.map((k) => {
        const score = rating.scores?.[k] ?? rating.counts[k] * rating.points[k];
        const percent = rating.total
          ? Math.round((score / rating.total) * 100)
          : 0;
        return (
          <div className={researchClass(`sr-composition-row ${k}`)} key={k}>
            <span className={researchClass("sr-type-icon")}>{icons[k]}</span>
            <div>
              <b>{labels[k]}</b>
              <small>
                {rating.counts[k]} ta hujjat
              </small>
              <div className={researchClass("sr-mini-track")}>
                <MiniBar value={percent} height={5} title={labels[k]} />
              </div>
            </div>
            <strong>
              {score}
              <small> ball</small>
            </strong>
          </div>
        );
      })}
      <div className={researchClass("sr-composition-total")}>
        <span>Jami ball</span>
        <b>{rating.total}</b>
      </div>
    </section>
  );
  if (loading) return <div className={researchClass("scientific-research")}><PageHeading eyebrow="Ilmiy faoliyat" title="Ilmiy hujjatlarim" description="Ilmiy faoliyatingizga oid hujjatlar, ularning bahosi va reyting ko‘rsatkichlari." icon={<ScienceOutlinedIcon />} /><ResearchSkeleton variant="rating" /></div>;
  return (
    <div className={researchClass("scientific-research")}>

      <PageHeading eyebrow="Ilmiy faoliyat" title="Ilmiy hujjatlarim" description="Ilmiy faoliyatingizga oid hujjatlar, ularning bahosi va reyting ko‘rsatkichlari." icon={<ScienceOutlinedIcon />} action={<Button startIcon={<UploadOutlinedIcon />} onClick={() => setUpload(true)}>Hujjat yuklash</Button>} />
      <nav className={researchClass("sr-tabs")} aria-label="Ilmiy hujjatlar bo‘limlari">
        {[
          {
            key: "overview",
            label: "Umumiy ko‘rinish",
            icon: <TrendingUpRoundedIcon />,
          },
          {
            key: "documents",
            label: "Hujjatlar ro‘yxati",
            icon: <DescriptionOutlinedIcon />,
          },
          {
            key: "rating",
            label: "Reyting va natijalar",
            icon: <TrendingUpRoundedIcon />,
          },
          {
            key: "statistics",
            label: "Statistika",
            icon: <BarChartOutlinedIcon />,
          },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            aria-pressed={tab === t.key}
            className={researchClass(tab === t.key ? "active" : "")}
            onClick={() => { setTab(t.key); setPage(1) }}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </nav>
      {error && (
        <div role="alert" className={researchClass("sr-error")}>
          {error}{" "}
          <button onClick={() => setVersion((v) => v + 1)}>
            Qayta urinish
          </button>
        </div>
      )}
      {loading ? (
        <div className={researchClass("sr-card sr-loading")} role="status">
          Ilmiy hujjatlar va reyting yuklanmoqda...
        </div>
      ) : (
        rating && (
          <>
            {tab === "overview" && <div className={researchClass("sr-top")}>
              <div className={researchClass("sr-stat-grid")}>
                {[
                  {
                    label: "Jami hujjatlar",
                    count: docs.length,
                    tone: "purple",
                    icon: <DescriptionOutlinedIcon />,
                  },
                  {
                    label: "Tasdiqlangan",
                    count: approved,
                    tone: "green",
                    icon: <CheckCircleOutlineRoundedIcon />,
                  },
                  {
                    label: "Ko‘rib chiqilmoqda",
                    count: docs.filter((d) => stateOf(d) === "pending").length,
                    tone: "orange",
                    icon: <ScheduleOutlinedIcon />,
                  },
                  {
                    label: "Rad etilgan",
                    count: docs.filter((d) => stateOf(d) === "rejected").length,
                    tone: "red",
                    icon: <HighlightOffOutlinedIcon />,
                  },
                ].map((stat) => (
                  <div key={stat.label} className={researchClass(`sr-stat ${stat.tone}`)}>
                    <span>{stat.icon}</span>
                    <div>
                      <p>{stat.label}</p>
                      <b>
                        {stat.count}
                        <small> ta</small>
                      </b>
                    </div>
                  </div>
                ))}
              </div>
              <section className={researchClass("sr-hero")}>
                <AcademicEmblem />
                <p>Joriy reytingingiz</p>
                <div className={researchClass("sr-hero-score")}>
                  {rating.total.toFixed(2)}
                  <span>ball</span>
                </div>
                <div className={researchClass("sr-hero-ranks")}>
                  <div className={researchClass("sr-hero-rank")}>
                    <span>Universitet bo‘yicha</span>
                    <strong>
                      {rating.university.rank}-o‘rin{" "}
                      <small>/ {rating.university.members} nafar</small>
                    </strong>
                  </div>
                  <div className={researchClass("sr-hero-rank")}>
                    <span>Kafedra bo‘yicha</span>
                    {rating.departments.length ? (
                      rating.departments.map((department) => (
                        <div className={researchClass("sr-hero-department")} key={department.id}>
                          <strong>
                            {department.rank}-o‘rin{" "}
                            <small>/ {department.members} nafar</small>
                          </strong>
                          <small>{department.name}</small>
                        </div>
                      ))
                    ) : (
                      <strong>Kafedra biriktirilmagan</strong>
                    )}
                  </div>
                </div>
                <div className={researchClass("sr-hero-foot")}>
                  <span>Tasdiqlangan hujjatlar</span>
                  <b>{approvalPercent}%</b>
                </div>
                <div
                  className={researchClass("sr-hero-track")}
                  role="progressbar"
                  aria-label="Tasdiqlangan hujjatlar ulushi"
                  aria-valuenow={approvalPercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <MiniBar
                    value={approvalPercent}
                    height={10}
                    color="#ffffff"
                    background="var(--color-sidebar-active)"
                    title="Tasdiqlangan hujjatlar foizi"
                  />
                </div>
              </section>
            </div>
            }
            <div className={researchClass("sr-content")}>
              <main>
                {(tab === "overview" || tab === "documents") && (
                  <section className={researchClass("sr-card sr-documents")}>
                    <div className={researchClass("sr-table-heading")}>
                      <h2>
                        <DescriptionOutlinedIcon /> Hujjatlar ro‘yxati
                      </h2>
                      <div className={researchClass("sr-filters")}>
                        <select
                          aria-label="Hujjat turi"
                          value={kind}
                          onChange={(e) => {
                            setKind(e.target.value);
                            setPage(1);
                          }}
                        >
                          <option value="all">Hujjat turi: Barchasi</option>
                          {kinds.map((k) => (
                            <option value={k} key={k}>
                              {labels[k]}
                            </option>
                          ))}
                        </select>
                        <select
                          aria-label="Holati"
                          value={status}
                          onChange={(e) => {
                            setStatus(e.target.value);
                            setPage(1);
                          }}
                        >
                          <option value="all">Holati: Barchasi</option>
                          {Object.entries(statuses).map(([key, value]) => (
                            <option key={key} value={key}>
                              {value.label}
                            </option>
                          ))}
                        </select>
                        <label>
                          <SearchOutlinedIcon />
                          <input
                            aria-label="Hujjat qidirish"
                            placeholder="Hujjat nomi bo‘yicha qidirish..."
                            value={search}
                            onChange={(e) => {
                              setSearch(e.target.value);
                              setPage(1);
                            }}
                          />
                        </label>
                      </div>
                    </div>
                    <TableFilters model={tableModel} /><div className={researchClass("sr-table-scroll")}>
                      <table>
                        <thead>
                          <tr>
                            {[
                              "#",
                              "Hujjat nomi",
                              "Hujjat turi",
                              "Yuklangan sana",
                              "Ball",
                              "Holati",
                              "Amallar",
                            ].map((text) => (
                              <th key={text}>{text}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {visible.map((d, i) => (
                            <tr key={d.id}>
                              <td>{(current - 1) * limit + i + 1}</td>
                              <td>
                                <button
                                  className={researchClass("sr-document-name")}
                                  onClick={() => setSelected(d)}
                                >
                                  <span className={researchClass("sr-pdf")}>PDF</span>
                                  <div>
                                    <b>{d.documentName}</b>
                                    <small>{d.author}</small>
                                  </div>
                                </button>
                              </td>
                              <td>
                                <span
                                  className={researchClass(`sr-kind ${d.kind || "article"}`)}
                                >
                                  {icons[d.kind || "article"]}
                                  {labels[d.kind || "article"]}
                                </span>
                              </td>
                              <td className={researchClass("sr-date")}>
                                {new Date(d.createdAt).toLocaleString("uz-UZ", {
                                  timeZone: "Asia/Tashkent",
                                  year: "numeric",
                                  month: "2-digit",
                                  day: "2-digit",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </td>
                              <td>
                                <span className={researchClass("sr-points")}>
                                  {stateOf(d) === "approved"
                                    ? d.score.toFixed(2)
                                    : "—"}
                                </span>
                              </td>
                              <td>
                                <span className={researchClass(`sr-status ${stateOf(d)}`)}>
                                  {statuses[stateOf(d)].icon}
                                  {statuses[stateOf(d)].label}
                                </span>
                              </td>
                              <td>
                                <div className={researchClass("sr-actions")}>
                                  <button
                                    title="Tafsilotlar"
                                    aria-label={`${d.documentName}: tafsilotlar`}
                                    onClick={() => setSelected(d)}
                                  >
                                    <VisibilityOutlinedIcon />
                                  </button>
                                  <button
                                    title="PDF yuklab olish"
                                    aria-label={`${d.documentName}: PDF yuklash`}
                                    disabled={downloading}
                                    onClick={() => void download(d)}
                                  >
                                    <DownloadOutlinedIcon />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {!rows.length && (
                      <div className={researchClass("sr-empty")}>
                        Tanlangan filtrlar bo‘yicha hujjat topilmadi.
                      </div>
                    )}
                    <footer className={researchClass("sr-footer")}>
                      <div>
                        Sahifada:{" "}
                        <PageSizeSelect
                          aria-label="Sahifadagi hujjatlar soni"
                          value={limit}
                          onChange={(e) => {
                            setLimit(Number(e.target.value));
                            setPage(1);
                          }}
                        >
                          {[10, 20, 50].map((n) => (
                            <option value={n} key={n}>
                              {n} ta
                            </option>
                          ))}
                        </PageSizeSelect>
                        <b>Jami: {rows.length} ta hujjat</b>
                      </div>
                      <div>
                        <button
                          aria-label="Oldingi sahifa"
                          disabled={current === 1}
                          onClick={() => setPage(current - 1)}
                        >
                          ‹
                        </button>
                        <strong>{current}</strong>
                        <span>/ {pages}</span>
                        <button
                          aria-label="Keyingi sahifa"
                          disabled={current === pages}
                          onClick={() => setPage(current + 1)}
                        >
                          ›
                        </button>
                      </div>
                    </footer>
                  </section>
                )}
                {tab === "rating" && ranking}
                {tab === "statistics" && (
                  <section className={researchClass("sr-card sr-statistics")}>
                    <h2>
                      <BarChartOutlinedIcon /> Hujjatlar statistikasi
                    </h2>
                    <p className={researchClass("sr-muted")}>
                      Hujjat turlari va tekshiruv holatlari bo‘yicha
                    </p>
                    {kinds.map((k) => {
                      const group = docs.filter(
                        (d) => (d.kind || "article") === k,
                      );
                      return (
                        <div key={k} className={researchClass("sr-chart-row")}>
                          <div>
                            <b>{labels[k]}</b>
                            <span>{group.length} ta</span>
                          </div>
                          <StackedStrip
                            height={15}
                            title={labels[k]}
                            data={(
                              ["approved", "pending", "rejected"] as const
                            ).map((state) => ({
                              name: statuses[state].label,
                              value: group.filter((d) => stateOf(d) === state)
                                .length,
                              color: {
                                approved: "#47bf81",
                                pending: "#f4b15e",
                                rejected: "#ef738c",
                              }[state],
                            }))}
                          />
                        </div>
                      );
                    })}
                    <div className={researchClass("sr-chart-legend")}>
                      {Object.entries(statuses).map(([key, s]) => (
                        <span key={key}>
                          <i className={researchClass(key)} />
                          {s.label}
                        </span>
                      ))}
                    </div>
                  </section>
                )}
              </main>
              <aside>
                {tab === "statistics" && ranking}
                {tab !== "statistics" && composition}
                {tab === "rating" && (
                  <section className={researchClass("sr-card sr-rules")}><details className="p-3 text-sm"><summary className="cursor-pointer font-semibold">ⓘ Ball qanday hisoblanadi?</summary><p>Tasdiqlangan hujjatlar ball oladi. Asosiy ball jami mualliflar soniga bo‘linadi (asosiy muallif va hammualliflar). Maqola, monografiya va kitob uchun har turdan o‘quv yilida bir marta ball beriladi. Respublika tezisi bir marta 0,5 ball, xalqaro tezis ikki martagacha 1 balldan baholanadi.</p></details>
                    <h2>Ball berish tartibi</h2>
                    {kinds.map((k) => (
                      <div key={k}>
                        <span>{labels[k]}</span>
                        <b>{k === 'thesis' ? '0,5 / 1' : rating.points[k]} ball</b>
                      </div>
                    ))}
                  </section>
                )}
              </aside>
            </div>
          </>
        )
      )}
      <Modal
        open={upload}
        onClose={() => setUpload(false)}
        title="Ilmiy hujjat yuklash"
        description="Hujjat turini tanlang"
        size="md"
      >
        <div className={researchClass("sr-upload-options")}>
          {kinds.map((k) => (
            <button
              key={k}
              onClick={() =>
                navigate(
                  k === "article"
                    ? "/teacher/documents/articles/new"
                    : `/teacher/research-documents?kind=${k}`,
                )
              }
            >
              {icons[k]}
              <span>
                <b>{labels[k]}</b>
                <small>
                  Tasdiqlanganda{" "}
                  {k === 'thesis' ? '0,5 / 1' : (rating?.points[k] ??
                    { article: 1, manual: 4, monograph: 5, book: 6, thesis: 1, dgu: 2 }[k])}{" "}
                  ball
                </small>
              </span>
              <UploadOutlinedIcon />
            </button>
          ))}
        </div>
      </Modal>
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.documentName}
        description="Ilmiy hujjat tafsilotlari"
        size="lg"
      >
        {selected && (
          <div className={researchClass("sr-detail")}>
            <span className={researchClass(`sr-status ${stateOf(selected)}`)}>
              {statuses[stateOf(selected)].icon}
              {statuses[stateOf(selected)].label}
            </span>
            <dl>
              {Object.entries({
                "Hujjat turi": labels[selected.kind || "article"],
                Muallif: selected.author,
                Kafedra: selected.department?.name,
                [["monograph", "book"].includes(selected.kind || "") ? "Chop etishga ruxsat sanasi" : "Chop etilgan sana"]: selected.publishedAt?.slice(0, 10),
                Hammualliflar: selected.coauthors,
                "Mualliflar soni": selected.authorCount,
                [selected.kind === "book" ? "Kitobning nomlanishi" : "Monografiyaning nomlanishi"]: selected.monographTitle,
                Nashriyot: selected.publisher,
                "Internet manzili": selected.url,
                "Tezis turi": selected.kind === 'thesis' ? (selected.thesisType === 'national' ? 'Respublika' : 'Xalqaro') : undefined,
                "Konferensiya": selected.conferenceName,
                "O‘tkazilgan joy": selected.conferenceLocation,
                "Talaba bilan": selected.kind === 'thesis' ? (selected.withStudent ? 'Ha' : 'Yo‘q') : undefined,
                "Scopus": selected.kind === 'thesis' ? (selected.scopus ? 'Ha' : 'Yo‘q') : undefined,
                "Impakt faktori": selected.impactFactor,
                "Betlar soni": selected.pageCount,
                Mavzu: selected.topic,
                Jurnal: selected.journal,
                ISSN: selected.issn,
                Betlar: selected.pages,
                "Admin izohi": selected.reviewNote,
                "Berilgan ball":
                  stateOf(selected) === "approved"
                    ? selected.score
                    : "Hali berilmagan",
              })
                .filter(([, value]) => value !== undefined && value !== "")
                .map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
            </dl>
            <button
              className={researchClass("sr-upload")}
              disabled={downloading}
              onClick={() => void download(selected)}
            >
              <DownloadOutlinedIcon />
              PDF yuklab olish
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}
