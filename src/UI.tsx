import { useState, useEffect, useRef } from "react";
import katex from "katex";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  CircleCheck,
  Layers,
  Play,
  RefreshCw,
  BookOpen,
  Lightbulb,
  TriangleAlert,
  ClipboardList,
  BookMarked,
  ArrowUpLeft,
} from "lucide-react";
import {
  course,
  lessons,
  units,
  unitFor,
  questions,
  flash,
  type Lesson,
  type Unit,
} from "./data/course";
import { useCourse } from "./store";
import { Lines, Volume } from "./Geometry";
import { QuestionPanel } from "./Quiz";

export function MathText({ v, block = false }: { v: string; block?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [scroll, scrollTo] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !block) return;
    const update = () => scrollTo(el.scrollWidth > el.clientWidth + 1);
    const observer = new ResizeObserver(update);
    observer.observe(el);
    void document.fonts.ready.then(update);
    return () => observer.disconnect();
  }, [block, v]);
  return (
    <>
      <span
        dir="ltr"
        ref={ref}
        tabIndex={scroll ? 0 : undefined}
        className={block ? "formula" : "math"}
        dangerouslySetInnerHTML={{
          __html: katex.renderToString(v, {
            throwOnError: false,
            displayMode: block,
            trust: false,
          }),
        }}
      />
      {scroll && (
        <small className="scroll-tip">مرّر المعادلة أفقيًا لعرضها كاملة</small>
      )}
    </>
  );
}
export const Rich = ({ s }: { s: string }) => (
  <>{s.split("$").map((x, i) => (i % 2 ? <MathText v={x} key={i} /> : x))}</>
);
export function Save({ id }: { id: string }) {
  const { saved, toggle } = useCourse(),
    on = saved.includes(id);
  return (
    <button
      className="icon"
      aria-pressed={on}
      aria-label={on ? "إزالة من المحفوظات" : "حفظ الدرس"}
      onClick={() => toggle("saved", id)}
    >
      <Bookmark fill={on ? "currentColor" : "none"} />
    </button>
  );
}
export function UnitMark({ id }: { id: string }) {
  return (
    <svg
      className={"unit-mark unit-" + id}
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {id === "1" ? (
        <>
          <path d="M14 10H9V38H14M34 10H39V38H34" />
          {[15, 24, 33].flatMap((y) =>
            [17, 25, 33].map((x) => (
              <circle
                cx={x - 1}
                cy={y}
                r="2"
                stroke="none"
                fill="currentColor"
                key={x + y * 40}
              />
            )),
          )}
        </>
      ) : id === "2" ? (
        <>
          <path d="M9 9V39M39 9V39M17 17L31 31M17 31L31 17" />
          {[17, 31].flatMap((y) =>
            [17, 31].map((x) => (
              <circle
                cx={x}
                cy={y}
                r="3"
                fill="currentColor"
                key={x + y * 40}
              />
            )),
          )}
        </>
      ) : id === "10" ? (
        <>
          <path d="M24 9V26L39 35M24 26L8 35M19 14L24 8L29 14M8 28V35H16M32 35H39V28" />
          <path d="M24 26L37 16M31 16H37V22" />
        </>
      ) : id === "11" ? (
        <>
          <path d="M10 37C10 7 34 40 35 10M28 14L35 9L39 16M7 25H41M23 8V39" />
        </>
      ) : (
        <>
          <path
            d="M6 31L21 39L42 27L27 20Z"
            fill="currentColor"
            fillOpacity=".16"
          />
          <path d="M9 28Q12 9 26 16Q38 24 39 10M24 34V7M20 12L24 7L28 12" />
        </>
      )}
    </svg>
  );
}
export function PathList({ single = false }: { single?: boolean }) {
  const { done, resume } = useCourse();
  const [open, setOpen] = useState<string[]>([unitFor(resume.id).id]);
  const all = open.length === units.length;
  return (
    <section className="path">
      <div className="line section-head">
        <h2>{single ? "فهرس الدروس" : "مسار المذاكرة"}</h2>
        <button
          className="text-btn"
          onClick={() => setOpen(all ? [] : units.map((u) => u.id))}
        >
          {all ? "طيّ الكل" : "توسيع الكل"}
          <ChevronDown className={all ? "up" : ""} />
        </button>
      </div>
      <div className="mobile-progress">
        <span>
          أكملت {done.length} من {lessons.length} درسًا
        </span>
        <div className="bar">
          <i style={{ width: (done.length * 100) / lessons.length + "%" }} />
        </div>
      </div>
      {units.map((u) => {
        const show = open.includes(u.id);
        return (
          <section className="unit" key={u.id}>
            <h3>
              <button
                className="unit-header"
                aria-expanded={show}
                onClick={() =>
                  setOpen(
                    show ? open.filter((k) => k !== u.id) : [...open, u.id],
                  )
                }
              >
                <UnitMark id={u.id} />
                <span className="flex1">
                  <small>الوحدة {u.number}</small>
                  {u.title}
                </span>
                <span className="ratio" dir="ltr">
                  {u.lessons.filter((l) => done.includes(l.id)).length} /{" "}
                  {u.lessons.length}
                </span>
                <ChevronDown className={show ? "up" : ""} />
              </button>
            </h3>
            {show && (
              <div className="unit-body">
                {u.lessons.map((l) => {
                  const completed = done.includes(l.id),
                    active = l === resume && !completed;
                  return (
                    <a
                      key={l.id}
                      className={"lesson-row " + (active ? "current" : "")}
                      href={"#/lesson/" + l.id}
                      aria-current={active ? "step" : undefined}
                    >
                      <span className={"node " + (completed ? "checked" : "")}>
                        {completed ? (
                          <Check />
                        ) : active ? (
                          <Play fill="currentColor" />
                        ) : null}
                      </span>
                      <bdi className="index">{l.id}</bdi>
                      <span className="flex1">{l.title}</span>
                      {active && <small>الدرس الحالي</small>}
                      <ChevronLeft className="tail" />
                    </a>
                  );
                })}
                <div className="unit-foot">
                  <a href={"#/review/" + u.id}>
                    <BookOpen /> ملخص الوحدة
                  </a>
                  <a href={"#/quiz/unit/" + u.id}>
                    <ClipboardList />
                    اختبار الوحدة
                  </a>
                </div>
              </div>
            )}
          </section>
        );
      })}
    </section>
  );
}
export function Flash({
  list,
  start = 0,
  compact = false,
}: {
  list: Lesson[];
  start?: number;
  compact?: boolean;
}) {
  const [i, setI] = useState(start),
    [flip, setFlip] = useState(false);
  const l = list[i % list.length],
    pair = flash[lessons.indexOf(l)];
  function move(n: number) {
    setI((i + n + list.length) % list.length);
    setFlip(false);
  }
  return (
    <section className={"flash " + (compact ? "compact" : "")}>
      <div className="line">
        <h3>
          <Layers />
          {compact ? "بطاقة مراجعة" : "بطاقات المراجعة"}
        </h3>
        <bdi>
          {i + 1} / {list.length}
        </bdi>
      </div>
      <button
        key={i + "-" + flip}
        className="face"
        onClick={() => setFlip(!flip)}
        aria-pressed={flip}
      >
        <span>
          <Rich s={pair[+flip]} />
        </span>
        <small>
          <RefreshCw />
          {flip ? "عرض السؤال" : "إظهار الإجابة"}
        </small>
      </button>
      <div className="line">
        <button
          className="icon"
          aria-label="البطاقة السابقة"
          onClick={() => move(-1)}
        >
          <ArrowRight />
        </button>
        <a href={"#/lesson/" + l.id}>
          الدرس <bdi>{l.id}</bdi>
          <ArrowUpLeft />
        </a>
        <button
          className="icon"
          aria-label="البطاقة التالية"
          onClick={() => move(1)}
        >
          <ArrowLeft />
        </button>
      </div>
    </section>
  );
}
export function Progress() {
  const { done, resume, latest, wrong } = useCourse();
  const ratio = Math.round((done.length * 100) / lessons.length);
  return (
    <section className="progress panel">
      <div className="line">
        <h3>تقدّمك في المقرر</h3>
        <BookMarked />
      </div>
      <div className="total">
        <div
          className="ring"
          style={{
            background:
              "conic-gradient(var(--green) " + ratio + "%,var(--edge) 0)",
          }}
        >
          <strong dir="ltr">{ratio}%</strong>
        </div>
        <div className="flex1">
          <b>
            {done.length} من {lessons.length} درسًا
          </b>
          <small>
            {done.length === lessons.length
              ? "اكتملت جميع الدروس"
              : done.length
                ? "واصل من حيث توقفت"
                : "ابدأ أول درس من المسار"}
          </small>
        </div>
      </div>
      <div className="stats">
        <a href="#/practice">
          <strong>{latest.size}</strong>أسئلة محلولة
        </a>
        <a href="#/practice/wrong">
          <strong>{wrong.length}</strong>أسئلة للمراجعة
        </a>
      </div>
      {done.length > 0 && done.length < lessons.length && (
        <a href={"#/lesson/" + resume.id} className="text-btn">
          {resume.title}
          <ArrowLeft />
        </a>
      )}
    </section>
  );
}
export function Home() {
  const { resume, done } = useCourse();
  const [first, ...rest] = course.title.split(" ");
  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <div className="eyebrow">
            <span>{course.code}</span>
            <i />
            {course.university}
          </div>
          <h1>
            {first} <em>{rest.join(" ")}</em>
          </h1>
          <div className="meta">
            <span>
              <Layers />
              {units.length} وحدات
            </span>
            <i />
            <span>
              <BookOpen />
              {lessons.length} درسًا
            </span>
            <i />
            <span>
              <CircleCheck />
              {questions.length} سؤالًا
            </span>
          </div>
          <div className="actions">
            <a className="btn primary" href={"#/lesson/" + resume.id}>
              {done.length === lessons.length ? "راجع المقرر" : "أكمل المذاكرة"}
              <ArrowLeft />
            </a>
            <a className="btn" href="#/quiz/final">
              <ClipboardList />
              اختبار شامل
            </a>
          </div>
        </div>
        <Volume />
      </section>
      <div className="layout">
        <PathList />
        <aside>
          <Progress />
          <Flash list={lessons} start={lessons.indexOf(resume)} compact />
        </aside>
      </div>
    </>
  );
}
export function Crumb({ label, unit }: { label: string; unit?: Unit }) {
  return (
    <div className="crumb">
      <a href="#/">الرئيسية</a>
      <ChevronLeft />
      {unit && (
        <>
          <a href={"#/review/" + unit.id}>الوحدة {unit.number}</a>
          <ChevronLeft />
        </>
      )}
      <span>{label}</span>
    </div>
  );
}
function StepExample({ ex, i }: { ex: string[]; i: number }) {
  const [count, setCount] = useState(ex.length - 1);
  return (
    <section className="example">
      <div className="line">
        <strong>مثال {i + 1}</strong>
        <button
          className="text-btn"
          onClick={() => setCount(count === ex.length - 1 ? 0 : ex.length - 1)}
        >
          {count === ex.length - 1 ? "جرّب بنفسك" : "كشف الحل كاملًا"}
        </button>
      </div>
      <h3>
        <Rich s={ex[0]} />
      </h3>
      <ol>
        {ex.slice(1, count + 1).map((line, j) => (
          <li key={line}>
            <span className="num">{j + 1}</span>
            <span className="flex1">
              <Rich s={line} />
            </span>
          </li>
        ))}
      </ol>
      {count < ex.length - 1 && (
        <button className="btn small" onClick={() => setCount(count + 1)}>
          إظهار الخطوة {count + 1}
          <ArrowLeft />
        </button>
      )}
    </section>
  );
}
export function LessonPage({ l }: { l: Lesson }) {
  const unit = unitFor(l.id),
    { done, toggle } = useCourse(),
    index = lessons.indexOf(l);
  const complete = done.includes(l.id);
  const q = questions.find((q) => q.lesson === l.id && q.kind === "check")!;
  const [choice, set] = useState<number>();
  return (
    <>
      <Crumb label={"الدرس " + l.id} unit={unit} />
      <div className="reader-layout">
        <article className="reader panel">
          <div className="line">
            <span className="tag">
              الدرس <bdi>{l.id}</bdi>
            </span>
            <Save id={l.id} />
          </div>
          <h1>{l.title}</h1>
          <bdi className="english">{l.english}</bdi>
          <div className="goal">
            <Lightbulb />
            <span>بعد الدرس، {l.goal}</span>
          </div>
          <h2>الفكرة الأساسية</h2>
          <p>
            <Rich s={l.explain[0]} />
          </p>
          <MathText v={l.formula} block />
          <p>
            <Rich s={l.explain[1]} />
          </p>
          {l.id === "1.1" && <Lines />}
          {l.id === "10.4" && <Volume lesson />}
          <h2>أمثلة محلولة</h2>
          {l.examples.map((ex, i) => (
            <StepExample key={i} ex={ex} i={i} />
          ))}
          <div className="warning">
            <TriangleAlert />
            <div>
              <strong>انتبه لهذا الخطأ</strong>
              <br />
              <Rich s={l.warning} />
            </div>
          </div>
          <h2>تحقّق من فهمك</h2>
          <QuestionPanel q={q} chosen={choice} onAnswer={set} inline />
          <div className="actions">
            <a className="btn primary" href={"#/quiz/lesson/" + l.id}>
              تدرّب على الدرس
              <ArrowLeft />
            </a>
            <button
              className={"btn " + (complete ? "success" : "")}
              onClick={() => toggle("done", l.id)}
              aria-pressed={complete}
            >
              <Check />
              {complete ? "تم إكمال الدرس" : "تحديد كمكتمل"}
            </button>
          </div>
          <p className="source">
            المرجع <bdi dir="ltr">{course.reference}</bdi>، صفحات الملف{" "}
            <bdi>{l.pages}</bdi> ·{" "}
            <a href={course.outline} target="_blank" rel="noreferrer">
              خطة المقرر
            </a>
          </p>
          <div className="line paging">
            {index > 0 ? (
              <a href={"#/lesson/" + lessons[index - 1].id}>
                <ArrowRight />
                السابق
              </a>
            ) : (
              <span />
            )}
            {index < lessons.length - 1 ? (
              <a href={"#/lesson/" + lessons[index + 1].id}>
                الدرس التالي
                <ArrowLeft />
              </a>
            ) : (
              <a href="#/quiz/final">
                الاختبار الشامل
                <ArrowLeft />
              </a>
            )}
          </div>
        </article>
        <aside>
          <div className="panel lesson-menu">
            <small>الوحدة {unit.number}</small>
            <h3>{unit.title}</h3>
            {unit.lessons.map((item) => (
              <a
                key={item.id}
                href={"#/lesson/" + item.id}
                aria-current={l === item ? "page" : undefined}
              >
                <bdi>{item.id}</bdi>
                <span className="flex1">{item.title}</span>
                {done.includes(item.id) && <Check />}
              </a>
            ))}
            <a className="text-btn" href={"#/quiz/unit/" + unit.id}>
              <ClipboardList />
              اختبار الوحدة
            </a>
          </div>
        </aside>
      </div>
    </>
  );
}
