import { useState } from "react";
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ClipboardList,
  RotateCcw,
  BookOpen,
  ArrowRight,
  CircleCheck,
  CircleX,
  History,
  ListChecks,
} from "lucide-react";
import {
  lessons,
  units,
  questions,
  lessonFor,
  unitFor,
  type Question,
} from "./data/course";
import { Crumb, Rich, UnitMark } from "./UI";
import { useCourse } from "./store";

export function QuestionPanel({
  q,
  chosen,
  onAnswer,
  inline = false,
}: {
  q: Question;
  chosen?: number;
  onAnswer: (i: number) => void;
  inline?: boolean;
}) {
  const { record } = useCourse();
  const [selected, select] = useState<number>();
  const locked = chosen !== undefined;
  const pass = chosen === q.answer;
  return (
    <div className="question">
      <h3 id={"question-" + q.id}>
        <Rich s={q.prompt} />
      </h3>
      <div
        role="group"
        aria-labelledby={"question-" + q.id}
        className="options"
      >
        {q.options.map((s, i) => {
          const correct = locked && i === q.answer,
            wrong = locked && chosen === i && !pass;
          return (
            <button
              key={i}
              className={
                "option " +
                (correct
                  ? "correct"
                  : wrong
                    ? "incorrect"
                    : (chosen ?? selected) === i
                      ? "selected"
                      : "")
              }
              aria-pressed={(chosen ?? selected) === i}
              disabled={locked}
              onClick={() => select(i)}
            >
              <span className="letter">{"أبجد"[i]}</span>
              <span className="flex1">
                <Rich s={s} />
              </span>
              {correct ? (
                <CircleCheck aria-label="الصواب" />
              ) : wrong ? (
                <CircleX aria-label="إجابتك خاطئة" />
              ) : null}
            </button>
          );
        })}
      </div>
      {!locked ? (
        <button
          disabled={selected === undefined}
          className="btn primary confirm"
          onClick={() => {
            if (selected !== undefined) {
              record(q, selected);
              onAnswer(selected);
            }
          }}
        >
          تحقّق من الإجابة
          <Check />
        </button>
      ) : (
        <div
          role="status"
          className={"feedback " + (pass ? "correct" : "incorrect")}
        >
          <strong>
            {pass ? <CircleCheck /> : <CircleX />}
            {pass
              ? "إجابة صحيحة"
              : "الإجابة الصحيحة هي (" + "أبجد"[q.answer] + ")"}
          </strong>
          <p>
            <Rich s={q.why} />
          </p>
          {!inline && (
            <a href={"#/lesson/" + q.lesson}>
              <BookOpen />
              راجع درس {lessonFor(q.lesson).title}
            </a>
          )}
        </div>
      )}
    </div>
  );
}
export function Practice({ filter }: { filter?: string }) {
  const { wrong, answers, latest } = useCourse();
  const [unit, setUnit] = useState(units[0].id);
  const u = unitFor(unit);
  const answered = latest.size;
  return (
    <>
      <Crumb label="التدريب" />
      <h1 className="page-title">التدريب والاختبارات</h1>
      <div className="practice-intro panel">
        <div>
          <h2>الاختبار الشامل</h2>
          <p>{lessons.length} سؤالًا تغطي جميع الدروس، مع تفسير لكل إجابة.</p>
        </div>
        <a href="#/quiz/final" className="btn primary">
          ابدأ الاختبار
          <ArrowLeft />
        </a>
      </div>
      <div className="layout training">
        <div className="stack">
          <section className="panel padded">
            <h2>اختبارات الوحدات</h2>
            {units.map((u) => (
              <a
                className="training-row"
                key={u.id}
                href={"#/quiz/unit/" + u.id}
              >
                <UnitMark id={u.id} />
                <span className="flex1">{u.title}</span>
                <small>{u.lessons.length} أسئلة</small>
                <ChevronLeft />
              </a>
            ))}
          </section>
          <section className="panel padded">
            <div className="line">
              <h2>تمارين الدروس</h2>
              <select
                aria-label="اختر وحدة التدريب"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
              >
                {units.map((u) => (
                  <option key={u.id} value={u.id}>
                    الوحدة {u.number}
                  </option>
                ))}
              </select>
            </div>
            {u.lessons.map((l) => (
              <a
                className="training-row"
                key={l.id}
                href={"#/quiz/lesson/" + l.id}
              >
                <bdi>{l.id}</bdi>
                <span className="flex1">{l.title}</span>
                <small>تمرينان</small>
                <ChevronLeft />
              </a>
            ))}
          </section>
        </div>
        <aside className={filter === "wrong" ? "priority" : ""}>
          <section className="panel padded mistakes">
            <h3>
              <ListChecks />
              مراجعة الأخطاء
            </h3>
            <p>
              {wrong.length
                ? "أسئلة تحتاج إلى محاولة أخرى. بعد الإجابة الصحيحة تختفي من هذه القائمة."
                : "لا توجد أسئلة معلّقة. ستظهر هنا الأسئلة التي تخطئ فيها."}
            </p>
            {wrong.length > 0 && (
              <a className="btn primary" href="#/quiz/wrong">
                أعد الأسئلة الخاطئة ({wrong.length})
              </a>
            )}
            {Array.from(new Set(wrong.map((q) => q.lesson))).map((id) => (
              <a key={id} className="training-row" href={"#/lesson/" + id}>
                {lessonFor(id).title}
                <ChevronLeft />
              </a>
            ))}
          </section>
          <section className="panel padded history">
            <h3>
              <History />
              آخر المحاولات
            </h3>
            <p>
              أجبت بشكل صحيح عن {answered - wrong.length} من {answered} حسب آخر
              إجابة لكل سؤال.
            </p>
            {answers
              .slice(-6)
              .reverse()
              .map((a) => {
                const q = questions.find((q) => q.id === a.id);
                return (
                  q && (
                    <a
                      key={a.at}
                      href={"#/lesson/" + q.lesson}
                      className="training-row"
                    >
                      {q.answer === a.chosen ? (
                        <CircleCheck className="good" />
                      ) : (
                        <CircleX className="bad" />
                      )}
                      <span className="flex1">{lessonFor(q.lesson).title}</span>
                      <small>
                        {new Date(a.at).toLocaleDateString("ar-EG", {
                          day: "numeric",
                          month: "short",
                        })}
                      </small>
                    </a>
                  )
                );
              })}
          </section>
        </aside>
      </div>
    </>
  );
}
export function Quiz({ mode, id }: { mode: string; id?: string }) {
  const { wrong } = useCourse();
  const [list, setList] = useState(() =>
    mode === "wrong"
      ? wrong
      : questions.filter((q) =>
          mode === "unit"
            ? q.kind === "unit" && q.lesson.startsWith(id + ".")
            : mode === "lesson"
              ? q.lesson === id && ["base", "advanced"].includes(q.kind)
              : mode === "final" && q.kind === "final",
        ),
  );
  const [index, move] = useState(0);
  const [choices, set] = useState<number[]>([]);
  if (!list.length) return <Practice filter="wrong" />;
  const title =
    mode === "unit"
      ? "اختبار الوحدة " + unitFor(id!).number
      : mode === "lesson"
        ? "تمارين الدرس " + id
        : mode === "final"
          ? "الاختبار الشامل"
          : "مراجعة الأخطاء";
  const q = list[index],
    errors = list.filter((q, i) => choices[i] !== q.answer);
  function proceed() {
    move(index + 1);
    window.scrollTo(0, 0);
  }
  function retry(l: Question[]) {
    setList(l);
    move(0);
    set([]);
    window.scrollTo(0, 0);
  }
  return (
    <div className="quiz">
      <div className="line quiz-title">
        <a href="#/practice">
          <ArrowRight />
          التدريب
        </a>
        <span>{title}</span>
      </div>
      {q ? (
        <section className="panel quiz-sheet">
          <div className="line">
            <span className="tag">
              السؤال {index + 1} من {list.length}
            </span>
            <small>
              {q.kind === "base"
                ? "تمرين أساسي"
                : q.kind === "advanced"
                  ? "تطبيق متقدّم"
                  : "الدرس " + q.lesson}
            </small>
          </div>
          <div className="bar">
            <i style={{ width: (choices.length / list.length) * 100 + "%" }} />
          </div>
          <QuestionPanel
            key={q.id}
            q={q}
            chosen={choices[index]}
            onAnswer={(i) => set([...choices, i])}
          />
          {choices[index] !== undefined && (
            <button onClick={proceed} className="btn primary confirm">
              {index === list.length - 1 ? "عرض النتيجة" : "السؤال التالي"}
              <ArrowLeft />
            </button>
          )}
        </section>
      ) : (
        <section className="panel quiz-sheet results">
          <ClipboardList />
          <h1>نتيجة المحاولة</h1>
          <strong>
            {list.length - errors.length} من {list.length}
          </strong>
          <p>
            {errors.length
              ? "راجع السبب تحت كل سؤال، ثم جرّب من جديد."
              : "أجبت عن جميع الأسئلة بشكل صحيح."}
          </p>
          <div className="actions">
            {errors.length > 0 && (
              <button className="btn primary" onClick={() => retry(errors)}>
                <RotateCcw />
                أعد الأسئلة الخاطئة
              </button>
            )}
            <button className="btn" onClick={() => retry(list)}>
              إعادة المحاولة
            </button>
            <a href="#/practice" className="btn">
              كل الاختبارات
            </a>
          </div>
          {errors.map((q) => (
            <section className="mistake-detail" key={q.id}>
              <h3>
                <Rich s={q.prompt} />
              </h3>
              <p>
                الصواب <Rich s={q.options[q.answer]} />
              </p>
              <p>
                <Rich s={q.why} />
              </p>
              <a className="text-btn" href={"#/lesson/" + q.lesson}>
                راجع {lessonFor(q.lesson).title}
                <ChevronLeft />
              </a>
            </section>
          ))}
        </section>
      )}
    </div>
  );
}
