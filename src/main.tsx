import { useState, useEffect, useRef, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import {
  Moon,
  Sun,
  Search,
  House,
  BookOpen,
  Layers,
  ClipboardCheck,
  X,
  ChevronLeft,
  Bookmark,
  ArrowUpLeft,
} from "lucide-react";
import "@fontsource-variable/alexandria";
import "@fontsource/ibm-plex-sans-arabic/400.css";
import "@fontsource/ibm-plex-sans-arabic/500.css";
import "@fontsource/ibm-plex-sans-arabic/600.css";
import "@fontsource/ibm-plex-sans-arabic/700.css";
import "katex/dist/katex.min.css";
import "./theme.css";
import "./style.css";
import { course, units, lessons, lessonFor } from "./data/course";
import { useProgress, Context, useCourse, path, matches } from "./store";
import {
  Crumb,
  LessonPage,
  PathList,
  Home,
  Rich,
  MathText,
  Flash,
  Save,
  Progress,
} from "./UI";
import { Quiz, Practice } from "./Quiz";
import icon from "../icon.svg";
const nav = [
  ["", "الرئيسية", House],
  ["lessons", "الدروس", BookOpen],
  ["review", "المراجعة", Layers],
  ["practice", "التدريب", ClipboardCheck],
] as const;
function Header({ section }: { section: string }) {
  const { dark, patch, saved } = useCourse();
  const [s, search] = useState("");
  const ref = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLInputElement>(null);
  function open() {
    search("");
    ref.current?.showModal();
    field.current?.focus();
  }
  useEffect(() => {
    const listener = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        open();
      }
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);
  const results = matches(s);
  return (
    <header>
      <div className="wrap nav">
        <a className="brand" href="#/">
          <img alt="" src={icon} />
          مِحور
        </a>
        <nav aria-label="التنقّل الرئيسي">
          {nav.map(([key, label, Icon]) => (
            <a
              key={key}
              href={"#/" + key}
              aria-current={key === section ? "page" : undefined}
            >
              <Icon />
              {label}
            </a>
          ))}
        </nav>
        <div className="tools">
          <button className="icon" aria-label="البحث في المقرر" onClick={open}>
            <Search />
          </button>
          <a
            className="icon"
            href="#/saved"
            aria-label={"الدروس المحفوظة " + saved.length}
          >
            <Bookmark />
          </a>
          <i />
          <button
            className="icon"
            aria-label={dark ? "الوضع الفاتح" : "الوضع الداكن"}
            onClick={() => patch({ dark: !dark })}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
        </div>
      </div>
      <dialog
        ref={ref}
        aria-label="بحث الدروس"
        onClick={(e) => {
          if (e.target === ref.current) ref.current.close();
        }}
      >
        <div className="search-modal">
          <div className="line">
            <Search />
            <input
              ref={field}
              type="search"
              value={s}
              onChange={(e) => search(e.target.value)}
              aria-label="بحث في الدروس والقوانين"
              placeholder="ابحث عن درس، مفهوم أو قانون…"
              onKeyDown={(e) => {
                if (e.key === "Enter" && results[0]) {
                  ref.current?.close();
                  location.hash = "/lesson/" + results[0].id;
                }
              }}
            />
            <button
              className="icon"
              onClick={() => ref.current?.close()}
              aria-label="إغلاق البحث"
            >
              <X />
            </button>
          </div>
          <div className="search-results">
            {results.map((l) => (
              <a
                className="training-row"
                key={l.id}
                href={"#/lesson/" + l.id}
                onClick={() => ref.current?.close()}
              >
                <bdi>{l.id}</bdi>
                <span className="flex1">
                  {l.title}
                  <small>{l.english}</small>
                </span>
                <ChevronLeft />
              </a>
            ))}
            {!results.length && (
              <p>ما لقينا نتيجة. جرّب كلمة أخرى أو رقم الدرس.</p>
            )}
          </div>
        </div>
      </dialog>
    </header>
  );
}
function Review({ id }: { id: string }) {
  const [s, search] = useState("");
  const u = units.find((u) => u.id === id);
  const list = matches(s).filter((l) => !u || u.lessons.includes(l));
  return (
    <>
      <Crumb label="المراجعة" />
      <h1 className="page-title">مراجعة المقرر</h1>
      <div className="tabs">
        {[undefined, ...units].map((v) => (
          <a
            aria-current={u === v ? "page" : undefined}
            href={"#/review/" + (v?.id || "")}
            key={v?.id || "all"}
          >
            {v ? "الوحدة " + v.number : "الكل"}
          </a>
        ))}
      </div>
      <div className="layout review">
        <section>
          <label className="searchbar">
            <Search />
            <input
              placeholder="ابحث في الملخصات والقوانين…"
              type="search"
              value={s}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          {units
            .filter((v) => v.lessons.some((l) => list.includes(l)))
            .map((v) => (
              <section className="panel padded summary" key={v.id}>
                <h2>{v.title}</h2>
                <p>{v.overview}</p>
                {v.lessons
                  .filter((l) => list.includes(l))
                  .map((l) => (
                    <details key={l.id}>
                      <summary>
                        <bdi>{l.id}</bdi>
                        {l.title}
                        <ChevronLeft />
                      </summary>
                      <p>
                        <Rich s={l.explain[0]} />
                      </p>
                      <MathText block v={l.formula} />
                      <p>
                        <Rich s={l.explain[1]} />
                      </p>
                      <a className="text-btn" href={"#/lesson/" + l.id}>
                        الشرح والأمثلة
                        <ArrowUpLeft />
                      </a>
                    </details>
                  ))}
                <a className="text-btn" href={"#/quiz/unit/" + v.id}>
                  اختبار الوحدة
                  <ChevronLeft />
                </a>
              </section>
            ))}
          {!list.length && <p>لا توجد ملخصات مطابقة في هذا النطاق.</p>}
        </section>
        <aside>
          <Flash key={u?.id} list={u?.lessons || lessons} />
        </aside>
      </div>
    </>
  );
}
function Saved() {
  const { saved } = useCourse();
  return (
    <>
      <Crumb label="المحفوظات" />
      <h1 className="page-title">الدروس المحفوظة</h1>
      <div className="panel padded">
        {!saved.length ? (
          <p>
            اضغط علامة الحفظ أعلى أي درس للوصول إليه من هنا.{" "}
            <a className="text-btn" href="#/lessons">
              تصفّح الدروس
            </a>
          </p>
        ) : (
          saved.map((id) => (
            <div className="line training-row" key={id}>
              <a className="flex1" href={"#/lesson/" + id}>
                {lessonFor(id).title}
              </a>
              <Save id={id} />
            </div>
          ))
        )}
      </div>
    </>
  );
}
function Sources() {
  return (
    <>
      <Crumb label="المصادر" />
      <article className="reader panel">
        <h1>مصادر المقرر</h1>
        <p>
          مِحور دليل مذاكرة مستقل لمقرر {course.code} في {course.university}. كُتب
          الشرح والتدريب بصياغة تعليمية خاصة بالموقع. الأسئلة للتدريب ولا تمثل
          اختبارًا رسميًا.
        </p>
        <h2>ترتيب الدروس</h2>
        <p>
          يتبع الفهرس نسخة المقرر <bdi>{course.reference}</bdi> المكوّنة من ١٧٨
          صفحة. إحالات الدروس حسب عدّاد ملف PDF بما فيه صفحتا الفهرس. لم يُنشر
          الملف نفسه.
        </p>
        {units.map((u) => (
          <a className="training-row" key={u.id} href={"#/review/" + u.id}>
            الفصل {u.id} · {u.title}
            <ChevronLeft />
          </a>
        ))}
        <h2>التوصيف ومراجع القراءة</h2>
        <p>
          <a href={course.outline}>خطة ريض 107، الفصل الأول ٢٠٢٣–٢٠٢٤، ص ١–٢</a>
          . تجمع المذكرة موضوعات المحددات في ثلاثة دروس، بينما تفصل الخطة
          المرافقات وكرامر في بند رابع. يرد الانحناء مع المماس ومركبتي التسارع.
        </p>
        <p>
          <a href={course.description}>وصف المقرر في جامعة الملك سعود</a> يذكر
          الإحداثيات الأسطوانية والكروية. أُضيفت علاقات التحويل ضمن السطوح. قد
          يختلف نطاق اختبار الشعبة حسب إعلان المدرّس.
        </p>
        <p>
          تسمي الخطة كتابي{" "}
          <bdi>Elementary Linear Algebra, Applications Version (11th ed.)</bdi>{" "}
          للفصلين ١ و٢، و<bdi>Calculus (Swokowski et al., 6th ed.)</bdi> للفصول
          ١٠ و١١ و١٢.
        </p>
      </article>
    </>
  );
}
function App() {
  const progress = useProgress();
  const [route, routeTo] = useState(path);
  const [page, id, param] = route;
  const l = page === "lesson" && lessonFor(id);
  const section =
    page === "lesson" ? "lessons" : page === "quiz" ? "practice" : page;
  useEffect(() => {
    const handler = () => {
      routeTo(path());
      window.scrollTo(0, 0);
      document.querySelector("main")?.focus({ preventScroll: true });
    };
    window.addEventListener("hashchange", handler);
    return () => window.removeEventListener("hashchange", handler);
  }, []);
  useEffect(() => {
    if (l) progress.patch({ last: l.id });
    document.title =
      (l ? l.title : nav.find((t) => t[0] === section)?.[1] || "مِحور") +
      " | " +
      course.title +
      " · " +
      course.code;
  }, [l, section]);
  return (
    <Context.Provider value={progress}>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.querySelector("main")?.focus();
        }}
      >
        تخطَّ إلى المحتوى
      </a>
      <Header section={section} />
      <main id="main" className="wrap" tabIndex={-1}>
        {progress.failed && (
          <p role="alert">
            تعذّر حفظ التقدّم على جهازك. اسمح بالتخزين المحلي للمتصفح.
          </p>
        )}
        <div key={route.join("/")}>
          {!page ? (
            <Home />
          ) : l ? (
            <LessonPage l={l} />
          ) : page === "review" ? (
            <Review id={id} />
          ) : page === "practice" ? (
            <Practice filter={id} />
          ) : page === "quiz" ? (
            <Quiz mode={id} id={param} />
          ) : page === "lessons" ? (
            <>
              <Crumb label="الدروس" />
              <div className="layout">
                <PathList single />
                <aside>
                  <Progress />
                </aside>
              </div>
            </>
          ) : page === "saved" ? (
            <Saved />
          ) : page === "sources" ? (
            <Sources />
          ) : (
            <p>
              تعذّر العثور على الصفحة. <a href="#/">العودة للرئيسية</a>
            </p>
          )}
        </div>
      </main>
      <footer className="wrap line">
        <span>مِحور · {course.code}</span>
        <span>يُحفظ تقدّمك في هذا المتصفح</span>
        <a href="#/sources">
          مصادر المقرر
          <ArrowUpLeft />
        </a>
      </footer>
    </Context.Provider>
  );
}
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
