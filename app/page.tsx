"use client";
import React, { useState as state, useEffect } from "react";
import { motion, MotionConfig } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  ChartNoAxesCombined,
  Camera,
  Check,
  CircleAlert,
  Layers,
  LogOut,
  Moon,
  Sun,
  Radical,
  Menu,
  X,
  Upload,
  ChevronRight,
  GraduationCap,
} from "lucide-react";
import {
  save,
  read,
  User,
  Task,
  RecordData as Row,
  photo,
  upload,
  demo,
  normalize,
} from "./db";
import tasks from "../tasks.json";
import Papa from "papaparse";
import { Art } from "./art";
import { Button as B } from "./button";
const source = "https://fipi.ru/ege/demoversii-specifikacii-kodifikatory";
const now = () => new Date().toISOString(),
  uid = () => crypto.randomUUID(),
  date = (a: string) => new Date(a).toLocaleString("ru-RU"),
  day = (d: Date) => d.toLocaleDateString("ru-RU");
const statuses = ["Ожидает проверки", "Проверено", "Требуется исправление"],
  states = ["Не решено", "Решено", "С ошибкой"];
function Select({
  label,
  items,
  value,
  change,
}: {
  label: string;
  items: string[];
  value: string;
  change: (v: string) => void;
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => change(e.target.value)}
    >
      <option value="">{label}</option>
      {items.map((i) => (
        <option key={i}>{i}</option>
      ))}
    </select>
  );
}
function Photo({ path }: { path: string }) {
  let [src, S] = state("");
  useEffect(() => {
    photo(path)
      .then((v) => S(v || "-"))
      .catch(() => S("-"));
  }, [path]);
  return src === "-" ? (
    <>Фото недоступно</>
  ) : src ? (
    <a href={src.startsWith("data:") ? undefined : src} target="_blank">
      <img
        className="shot"
        onClick={(e) => e.currentTarget.classList.toggle("large")}
        src={src}
        alt="Решение ученика"
      />
    </a>
  ) : (
    <>Загрузка…</>
  );
}
function valid(t: Task) {
  if (
    !Number.isInteger(+t.number) ||
    +t.number < 1 ||
    +t.number > 19 ||
    ![
      "topic",
      "difficulty",
      "title",
      "statement",
      "answer",
      "solution",
      "hint",
    ].every(
      (k) =>
        typeof t[k as keyof Task] === "string" &&
        String(t[k as keyof Task]).trim(),
    )
  )
    throw Error("Проверь поля задания и номер от 1 до 19");
  return { ...t, number: +t.number };
}
export default function App() {
  let [p, P] = state("Главная"),
    [ready, R] = state(false),
    [user, U] = state<User>(),
    [rows, D] = state<Row[]>([]),
    [dark, T] = state(false),
    [menu, M] = state(false),
    [msg, N] = state(""),
    [busy, L] = state(false),
    [task, Q] = state<Task>(tasks[0]),
    [result, A] = state<boolean>(),
    [show, H] = state(false),
    [files, F] = state<File[]>([]),
    [agree, G] = state(false),
    [percent, J] = state(0),
    [filter, W] = state(["", "", "", "", ""]),
    [student, S] = state(""),
    [status, V] = state(""),
    [edit, E] = state<Task>(),
    [after, Y] = state("Прогресс");
  let tutor = user?.tutor,
    bank = [
      ...new Map(
        [...tasks, ...rows.flatMap((r) => (r.item ? [r.item] : []))].map(
          (t) => [t.id, t],
        ),
      ).values(),
    ],
    topics = Array.from(new Set(bank.map((t) => t.topic)));
  let people = [
    ...new Map(
      [
        ...demo,
        ...rows.flatMap((r) => (r.user ? [r.user] : [])),
      ].map((u) => [u.id, u]),
    ).values(),
  ].filter((u) => !u.tutor);
  let attempts = rows.filter(
      (r) => r.kind === "attempt" && r.owner === (tutor ? student : user?.id),
    ),
    history = (t: Task) => attempts.filter((r) => r.task === t.id),
    st = (t: Task) =>
      history(t).some((r) => r.ok) ? 1 : history(t).length ? 2 : 0;
  let solved = bank.filter((t) => st(t) === 1).length,
    progress = Math.round((100 * solved) / bank.length),
    dates = attempts.map((r) => day(new Date(r.at))),
    days = Array.from(
      { length: 7 },
      (_, i) => new Date(new Date().setDate(new Date().getDate() - 6 + i)),
    );
  let streak = 0;
  while (
    dates.includes(
      day(new Date(new Date().setDate(new Date().getDate() - streak))),
    )
  )
    streak++;
  let subs = rows.filter(
    (r) =>
      r.kind === "submission" &&
      (tutor ? !student || r.owner === student : r.owner === user?.id) &&
      (!status || status === r.status),
  );
  let routes = [
    "Главная",
    "Задания",
    tutor ? "Ученики" : "Прогресс",
    tutor ? "Проверка" : "Мои решения",
  ];
  function go(v: string) {
    M(false);
    if (!user && !["Главная", "Задания", "Вход", "Задача"].includes(v)) {
      Y(v);
      v = "Вход";
    }
    P(v);
    window.scrollTo(0, 0);
  }
  function open(t: Task) {
    Q(t);
    A(undefined);
    H(false);
    G(false);
    F([]);
    J(0);
    go("Задача");
  }
  function catalog(topic = "") {
    W(["", topic, "", "", ""]);
    go("Задания");
  }
  async function run(fn: () => Promise<void>) {
    if (busy) return;
    L(true);
    try {
      await fn();
    } catch (e) {
      N((e as Error).message || "Ошибка. Попробуй ещё раз");
    } finally {
      L(false);
      R(true);
    }
  }
  async function refresh() {
    let data = await read();
    D(data.sort((a, b) => b.at.localeCompare(a.at)));
    return data;
  }
  async function login(u: User, dest: string) {
    let data = await refresh(),
      saved = data.find((r) => r.id === u.id)?.user;
    let current = { ...(saved || u), tutor: u.tutor };
    if (!saved) {
      await save({
        id: u.id,
        owner: u.id,
        at: now(),
        kind: "profile",
        user: current,
      });
      await refresh();
    }
    localStorage.session = u.id;
    U(current);
    S("");
    V("");
    goLogged(u.tutor ? "Проверка" : dest);
  }
  function goLogged(dest: string) {
    P(dest);
    M(false);
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    T(localStorage.theme === "dark");
    run(async () => {
      let data = await refresh();
      let u = data.find((r) => r.id === localStorage.session)?.user;
      if (u) U(u);
    });
  }, []);
  useEffect(() => {
    if (msg) {
      let i = setTimeout(() => N(""), 4800);
      return () => clearTimeout(i);
    }
  }, [msg]);
  function theme() {
    localStorage.theme = dark ? "light" : "dark";
    T(!dark);
  }
  function form(fn: (d: FormData) => Promise<void>) {
    return (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      let d = new FormData(e.currentTarget);
      run(() => fn(d));
    };
  }
  const val = (d: FormData, k: string) => String(d.get(k) || "").trim();
  function sign(dest: string) {
    Y(dest);
    go("Вход");
  }
  async function logout() {
    localStorage.removeItem("session");
    U(undefined);
    D([]);
    F([]);
    S("");
    V("");
    go("Главная");
    await refresh();
  }
  function add(list: FileList | null) {
    if (!list) return;
    let items = Array.from(list);
    if (
      items.some(
        (f) =>
          !["image/png", "image/jpeg", "image/webp"].includes(f.type) ||
          f.size > 10485760,
      ) ||
      files.length + items.length > 6
    )
      return N("До 6 фото JPG, PNG или WEBP по 10 МБ");
    F([...files, ...items]);
  }
  async function send(d: FormData) {
    if (!user || !agree || !files.length) return;
    let photos = [];
    J(1);
    for (let f of files) {
      photos.push(await upload(f, user.id));
      J(Math.round((photos.length / files.length) * 100));
    }
    await save({
      kind: "submission",
      id: uid(),
      owner: user.id,
      task: task.id,
      comment: val(d, "comment"),
      at: now(),
      photos,
      status: statuses[0],
    });
    F([]);
    G(false);
    V("");
    await refresh();
    go("Мои решения");
    N("Решение отправлено");
  }
  async function put(t: Task) {
    await save({
      kind: "task",
      owner: user!.id,
      id: "task:" + t.id,
      at: now(),
      item: valid(t),
    });
  }
  let found = bank.filter(
    (t) =>
      ["№ " + t.number, t.topic, t.difficulty, states[st(t)]].every(
        (v, i) => !filter[i] || v === filter[i],
      ) &&
      (t.title + " " + t.statement + " " + t.topic)
        .toLowerCase()
        .includes(filter[4].toLowerCase()),
  );
  const summary = (
    <section className="card stack">
      <h2>Прогресс · {progress}%</h2>
      <meter value={progress} max="100" />
      <div className="grid3">
        {[
          "Решено · " + solved + " из " + bank.length,
          "Точность · " +
            Math.round(
              (100 * attempts.filter((a) => a.ok).length) /
                (attempts.length || 1),
            ) +
            "%",
          "Дней подряд · " + streak,
        ].map((v) => (
          <b key={v}>{v}</b>
        ))}
      </div>
    </section>
  );
  const log = (list: Row[]) =>
    list.length ? (
      list.map((r) => (
        <button
          className="line"
          key={r.id}
          onClick={() => open(bank.find((t) => t.id === r.task)!)}
        >
          {r.ok ? <Check /> : <CircleAlert />}
          {bank.find((t) => t.id === r.task)?.title} · {r.answer}
          <small>{date(r.at)}</small>
        </button>
      ))
    ) : (
      <p>Здесь появятся первые попытки.</p>
    );
  const choose = (
    <Select
      label="Все ученики"
      items={people.map((u) => u.email)}
      value={people.find((u) => u.id === student)?.email || ""}
      change={(v) => S(people.find((u) => u.email === v)?.id || "")}
    />
  );
  return (
    <MotionConfig reducedMotion="user">
      <div className={dark ? "app dark" : "app"}>
        <header>
          <div className="bar">
            <button className="logo" onClick={() => go("Главная")}>
              <i>
                <Radical />
              </i>
              Профиль<span>+</span>
            </button>
            <nav className={menu ? "visible" : ""}>
              {routes.map((v) => (
                <button
                  className={v === p ? "on" : ""}
                  key={v}
                  onClick={() => (v === "Задания" ? catalog() : go(v))}
                >
                  {v}
                </button>
              ))}
            </nav>
            <button aria-label="Сменить тему" className="round" onClick={theme}>
              {dark ? <Sun /> : <Moon />}
            </button>
            <B onClick={() => (user ? go("Профиль") : sign("Прогресс"))}>
              {user ? user.name : "Войти"}
              {!user && <ArrowRight />}
            </B>
            <button className="hamb" aria-label="Меню" onClick={() => M(!menu)}>
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </header>
        <div className="demo-notice">Портфолио · локальная демонстрация. Без реальной регистрации и облачной базы. Используйте только вымышленные данные и тестовые изображения.</div>
        {msg && (
          <button className="toast" role="status" onClick={() => N("")}>
            {msg}
          </button>
        )}
        {!ready ? (
          <main className="animate-pulse">
            <div className="card h-96" />
          </main>
        ) : (
          <motion.main
            key={p + task.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={p === "Главная" ? "home" : ""}
          >
            {p === "Главная" && (
              <>
                <section className="hero">
                  <div className="intro">
                    <strong className="badge">
                      <GraduationCap /> ЕГЭ 2027 · Профильный уровень
                    </strong>
                    <h1>
                      Подготовка к<br />
                      профильной
                      <br />
                      математике ЕГЭ
                      <br />
                      <span>
                        без хаоса
                        <svg viewBox="0 0 310 18">
                          <path
                            d="M3 15 Q138 -5 306 10"
                            fill="none"
                            stroke="#38d4be"
                            strokeWidth="6"
                            strokeLinecap="round"
                          />
                        </svg>
                      </span>
                    </h1>
                    <p>
                      Решай задания, отслеживай прогресс и получай обратную
                      связь от репетитора.
                    </p>
                    <div className="row">
                      <B
                        onClick={() =>
                          user
                            ? go(tutor ? "Проверка" : "Прогресс")
                            : sign("Прогресс")
                        }
                      >
                        Начать подготовку <ArrowRight />
                      </B>
                      <B variant="outline" onClick={() => catalog()}>
                        <BookOpen />
                        Посмотреть задания
                      </B>
                    </div>
                  </div>
                  <Art />
                </section>
                <div className="features">
                  {[Layers, CircleAlert, Camera, ChartNoAxesCombined].map(
                    (Icon, i) => (
                      <motion.button
                        key={i}
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.08 }}
                        viewport={{ once: true }}
                        onClick={() => {
                          if (i === 0) catalog();
                          if (i === 1) {
                            W(["", "", "", states[2], ""]);
                            go("Задания");
                          }
                          if (i === 2) open(tasks[0]);
                          if (i === 3) go(routes[2]);
                        }}
                      >
                        <i>
                          <Icon />
                        </i>
                        <b>
                          {
                            [
                              "Задания по темам",
                              "Разбор ошибок",
                              "Фото решений",
                              "Статистика",
                            ][i]
                          }
                        </b>
                        <p>
                          {
                            [
                              "Все 19 номеров ЕГЭ",
                              "Подсказки и решения",
                              "Проверка репетитором",
                              "Прогресс по дням",
                            ][i]
                          }
                        </p>
                      </motion.button>
                    ),
                  )}
                </div>
                <div className="between">
                  <h2>Популярные темы</h2>
                  <button className="link" onClick={() => catalog()}>
                    Все задания <ArrowRight />
                  </button>
                </div>
                <div className="grid3">
                  {[
                    "Планиметрия",
                    "Уравнения",
                    "Вероятность",
                    "Стереометрия",
                    "Производная",
                    "Текстовые задачи",
                  ].map((t) => (
                    <button
                      className="card between"
                      key={t}
                      onClick={() => catalog(t)}
                    >
                      {t}
                      <ChevronRight />
                    </button>
                  ))}
                </div>
                <h2>Что можно попробовать</h2>
                <div className="grid3">
                  {[
                    "Решить пример и посмотреть подсказку.",
                    "Добавить тестовое фото решения.",
                    "Переключиться в роль репетитора и проверить работу.",
                  ].map((v) => (
                    <p key={v} className="card">{v}</p>
                  ))}
                </div>
                {!user && (
                  <B onClick={() => sign("Прогресс")}>
                    Открыть демо <ArrowRight />
                  </B>
                )}
              </>
            )}
            {p === "Вход" && (
              <section className="card narrow stack">
                <h2>Выберите демо-роль</h2>
                <p>Посмотрите интерфейс ученика или репетитора без регистрации. Данные хранятся только в этом браузере; роли не являются реальной системой авторизации.</p>
                <div className="row">
                  {demo.map((u) => (
                    <B key={u.id} onClick={() => run(() => login(u, after))} disabled={busy}>
                      {u.name}
                    </B>
                  ))}
                </div>
              </section>
            )}
            {p === "Задания" && (
              <>
                <h2>Задания ЕГЭ 2027</h2>
                <p>
                  Самостоятельно составленные упражнения по темам 19 номеров. Это демонстрационный набор, не официальный вариант экзамена.
                </p>
                <div className="row filters">
                  <input
                    type="search"
                    placeholder="Поиск по условию"
                    value={filter[4]}
                    onChange={(e) => W([...filter.slice(0, 4), e.target.value])}
                  />
                  {[
                    Array.from({ length: 19 }, (_, i) => "№ " + (i + 1)),
                    topics,
                    ["Базовый", "Средний", "Сложный"],
                    states,
                  ].map((items, i) => (
                    <Select
                      key={i}
                      label={
                        ["Все номера", "Все темы", "Сложность", "Статус"][i]
                      }
                      items={items}
                      value={filter[i]}
                      change={(v) => W(filter.map((f, j) => (j === i ? v : f)))}
                    />
                  ))}
                  <button onClick={() => catalog()}>Сбросить</button>
                </div>
                {tutor && (
                  <div className="row">
                    <B
                      onClick={() => {
                        E(undefined);
                        go("Редактор");
                      }}
                    >
                      Добавить задание
                    </B>
                    <label>
                      Импорт JSON / CSV
                      <input
                        type="file"
                        accept=".json,.csv"
                        onChange={(e) => {
                          let file = e.target.files?.[0];
                          if (file)
                            run(async () => {
                              let raw = await file.text(),
                                list: Task[] = file.name.endsWith(".json")
                                  ? JSON.parse(raw)
                                  : Papa.parse<Task>(raw, {
                                      header: true,
                                      skipEmptyLines: true,
                                    }).data;
                              if (!Array.isArray(list) || !list.length)
                                throw Error("Нет заданий");
                              let data = list.map((t) =>
                                valid({
                                  ...t,
                                  id: uid(),
                                  answer: String(t.answer ?? ""),
                                  source: "Репетитор",
                                }),
                              );
                              for (let item of data) await put(item);
                              await refresh();
                              N("Добавлено заданий · " + data.length);
                            });
                        }}
                      />
                    </label>
                  </div>
                )}
                {!found.length && (
                  <p>
                    Заданий с такими параметрами нет. Попробуй сбросить фильтры.
                  </p>
                )}
                <div className="grid3">
                  {found.map((t) => (
                    <article className="card stack" key={t.id}>
                      <b>
                        № {t.number} · {t.topic}
                      </b>
                      <small>
                        {t.difficulty} · {t.source}
                      </small>
                      <h3>{t.title}</h3>
                      <p className="line-clamp-3 grow">{t.statement}</p>
                      <small>
                        {states[st(t)]} · Попыток {history(t).length}
                      </small>
                      <B onClick={() => open(t)}>
                        Решить <ArrowRight />
                      </B>
                      {tutor && (
                        <button
                          onClick={() => {
                            E(t);
                            go("Редактор");
                          }}
                        >
                          Изменить
                        </button>
                      )}
                    </article>
                  ))}
                </div>
              </>
            )}

            {p === "Задача" && (
              <>
                <button className="link" onClick={() => go("Задания")}>
                  ← К заданиям
                </button>
                <section className="card stack">
                  <b>
                    № {task.number} · {task.topic}
                  </b>
                  <h2>{task.title}</h2>
                  <small>
                    {task.source}{" "}

                  </small>
                  <h3>{task.statement}</h3>
                  {task.number > 12 && (
                    <p>
                      Проверяется только ответ к упражнению. Для оценки полного
                      решения отправь фото репетитору.
                    </p>
                  )}
                  <form
                    className="row"
                    onSubmit={form(async (d) => {
                      let answer = val(d, "answer");
                      if (!answer) return;
                      let ok = normalize(answer) === normalize(task.answer);
                      A(ok);
                      if (user && !tutor) {
                        await save({
                          id: uid(),
                          kind: "attempt",
                          owner: user.id,
                          task: task.id,
                          answer,
                          ok,
                          at: now(),
                        });
                        await refresh();
                      }
                    })}
                  >
                    <input
                      required
                      maxLength={150}
                      name="answer"
                      placeholder="Твой ответ"
                    />
                    <B disabled={busy}>Проверить</B>
                  </form>
                  {result !== undefined && (
                    <motion.b
                      role="status"
                      key={String(result)}
                      initial={{ x: -6 }}
                      animate={{ x: [6, -4, 0] }}
                    >
                      {result
                        ? "Верно! Отличная работа."
                        : "Попробуй ещё раз. " + task.hint}
                    </motion.b>
                  )}
                  <button className="link" onClick={() => H(!show)}>
                    {show ? "Скрыть" : "Показать"} решение
                  </button>
                  {show && (
                    <div>
                      {task.solution.split(/(?<=\.)\s+/).map((s, i) => (
                        <p key={i}>
                          {i + 1}. {s}
                        </p>
                      ))}
                      <b>Ответ · {task.answer}</b>
                    </div>
                  )}
                </section>
                {!user ? (
                  <B onClick={() => sign("Задача")}>
                    Войти и отправить решение репетитору
                  </B>
                ) : (
                  !tutor && (
                    <>
                      <form className="card" onSubmit={form(send)}>
                        <h3>Отправить своё решение репетитору</h3>
                        <p>Демо · Только в этом браузере. Используй тестовые снимки.</p>
                        <label
                          className="drop"
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => {
                            e.preventDefault();
                            add(e.dataTransfer.files);
                          }}
                        >
                          <Upload />
                          Перетащи или выбери до 6 фотографий · JPG, PNG, WEBP
                          до 10 МБ
                          <input
                            type="file"
                            multiple
                            accept="image/png,image/webp,image/jpeg"
                            onChange={(e) => {
                              add(e.target.files);
                              e.target.value = "";
                            }}
                          />
                        </label>
                        <div className="row">
                          {files.map((f, i) => (
                            <Preview
                              key={f.name + i}
                              file={f}
                              remove={() => {
                                if (confirm("Убрать фотографию?"))
                                  F(files.filter((_, k) => k !== i));
                              }}
                            />
                          ))}
                        </div>
                        <textarea
                          name="comment"
                          placeholder="Вопрос репетитору"
                          maxLength={1500}
                        />
                        <label>
                          <input
                            type="checkbox"
                            checked={agree}
                            onChange={(e) => G(e.target.checked)}
                            required
                          />{" "}
                          Я согласен на обработку загруженных изображений для
                          проверки решения
                        </label>
                        {percent > 0 && <progress value={percent} max={100} />}
                        <B disabled={!agree || !files.length || busy}>
                          Отправить решение
                        </B>
                      </form>
                      <h3>История попыток</h3>
                      {log(history(task))}
                    </>
                  )
                )}
              </>
            )}
            {user && (p === "Прогресс" || p === "Ученики") && (
              <>
                <h2>{p}</h2>
                {tutor && (
                  <>
                    {choose}
                    <div className="grid3">
                      {people.map((u) => (
                        <button
                          key={u.id}
                          onClick={() => S(u.id)}
                          className="card"
                        >
                          {u.name} · {u.email}
                        </button>
                      ))}
                    </div>
                  </>
                )}
                {(!tutor || student) && (
                  <>
                    {summary}
                    <h3>Активность за неделю</h3>
                    <div className="chart card">
                      {days.map((d) => {
                        let n = dates.filter((v) => v === day(d)).length;
                        return (
                          <div key={day(d)}>
                            {n}
                            <motion.i
                              initial={{ height: 0 }}
                              animate={{
                                height:
                                  5 +
                                  (95 * n) /
                                    Math.max(
                                      1,
                                      ...days.map(
                                        (d) =>
                                          dates.filter((v) => v === day(d))
                                            .length,
                                      ),
                                    ),
                              }}
                            />
                            {d.toLocaleDateString("ru", { weekday: "short" })}
                          </div>
                        );
                      })}
                    </div>
                    <h3>Стоит повторить</h3>
                    <div className="row">
                      {bank
                        .filter((t) => st(t) === 2)
                        .map((t) => (
                          <button
                            key={t.id}
                            className="link"
                            onClick={() => open(t)}
                          >
                            {t.topic} · {t.title}
                          </button>
                        ))}
                      {!bank.some((t) => st(t) === 2) &&
                        "Нет нерешённых заданий с ошибками"}
                    </div>
                    {!tutor && (
                      <>
                        <p>
                          Ближайшая цель · Решить{" "}
                          {Math.min(bank.length, solved + 3)} из {bank.length}{" "}
                          заданий
                        </p>
                        <B
                          onClick={() =>
                            open(
                              bank.find((t) => st(t) === 2) ||
                                bank.find(
                                  (t) =>
                                    !st(t) && user.topics?.includes(t.topic),
                                ) ||
                                bank.find((t) => !st(t)) ||
                                bank[0],
                            )
                          }
                        >
                          Продолжить подготовку <ArrowRight />
                        </B>
                      </>
                    )}
                    <h3>Последние попытки</h3>
                    {log(attempts.slice(0, 8))}
                  </>
                )}
              </>
            )}
            {user && (p === "Проверка" || p === "Мои решения") && (
              <>
                <h2>{p}</h2>
                <div className="row">
                  {tutor && choose}
                  <Select
                    label="Все статусы"
                    items={statuses}
                    value={status}
                    change={V}
                  />
                  <button
                    onClick={() =>
                      run(async () => {
                        await refresh();
                        N("Обновлено");
                      })
                    }
                  >
                    Обновить
                  </button>
                </div>
                {!subs.length && <p>Пока нет решений для показа.</p>}
                {subs.map((r) => (
                  <article key={r.id} className="card stack">
                    <h3>{bank.find((t) => t.id === r.task)?.title}</h3>
                    <small>
                      {people.find((u) => u.id === r.owner)?.email} ·{" "}
                      {date(r.at)}
                    </small>
                    <b>{r.status}</b>
                    <p>{r.comment}</p>
                    <div className="row">
                      {r.photos?.map((path) => (
                        <Photo key={path} path={path} />
                      ))}
                    </div>
                    {r.reviewed && (
                      <p className="whitespace-pre-wrap">
                        Репетитор · {date(r.reviewed)}
                        <br />
                        {r.feedback}
                      </p>
                    )}
                    {tutor && (
                      <form
                        onSubmit={form(async (d) => {
                          await save({
                            ...r,
                            status: val(d, "status"),
                            feedback: val(d, "feedback"),
                            reviewed: now(),
                          });
                          await refresh();
                          N("Проверка сохранена");
                        })}
                      >
                        <textarea
                          required
                          name="feedback"
                          placeholder="Комментарий по шагам и исправления"
                          defaultValue={r.feedback}
                        />
                        <select
                          name="status"
                          defaultValue={
                            r.status === statuses[2] ? statuses[2] : statuses[1]
                          }
                        >
                          {statuses.slice(1).map((s) => (
                            <option key={s}>{s}</option>
                          ))}
                        </select>
                        <B disabled={busy}>Отправить отзыв</B>
                      </form>
                    )}
                    <button
                      className="link"
                      onClick={() => open(bank.find((t) => t.id === r.task)!)}
                    >
                      К заданию →
                    </button>
                  </article>
                ))}
              </>
            )}
            {p === "Профиль" && user && (
              <>
                <div className="between">
                  <h2>Профиль</h2>
                  <button className="link" onClick={() => run(logout)}>
                    <LogOut /> Выйти
                  </button>
                </div>
                <p>
                  {user.email} · {tutor ? "Репетитор" : "Ученик"}
                </p>
                {!tutor && summary}
                <form
                  className="card"
                  onSubmit={form(async (d) => {
                    let u = {
                      ...user,
                      name: val(d, "name") || user.name,
                      grade: val(d, "grade"),
                      goal: val(d, "goal"),
                      date: val(d, "date"),
                      topics: d.getAll("topic").map(String),
                      notify: d.has("notify"),
                    };
                    await save({
                      id: u.id,
                      kind: "profile",
                      owner: u.id,
                      user: u,
                      at: now(),
                    });
                    U(u);
                    await refresh();
                    N("Настройки сохранены");
                  })}
                >
                  <label>
                    Имя
                    <input
                      name="name"
                      required
                      maxLength={32}
                      defaultValue={user.name}
                    />
                  </label>
                  {!tutor && (
                    <>
                      <label>
                        Класс
                        <input
                          name="grade"
                          defaultValue={user.grade}
                          type="number"
                          min="1"
                          max="11"
                        />
                      </label>
                      <label>
                        Целевой балл
                        <input
                          name="goal"
                          defaultValue={user.goal}
                          type="number"
                          min="1"
                          max="100"
                        />
                      </label>
                      <label>
                        Дата экзамена
                        <input
                          name="date"
                          defaultValue={user.date}
                          type="date"
                        />
                      </label>
                      <b>Приоритетные темы</b>
                      <div className="row">
                        {topics.map((t) => (
                          <label key={t}>
                            <input
                              name="topic"
                              type="checkbox"
                              value={t}
                              defaultChecked={user.topics?.includes(t)}
                            />
                            {t}
                          </label>
                        ))}
                      </div>

                    </>
                  )}
                  <button type="button" className="link" onClick={theme}>
                    Сменить тему
                  </button>
                  <B>Сохранить</B>
                </form>
              </>
            )}
            {tutor && p === "Редактор" && (
              <form
                className="card"
                onSubmit={form(async (d) => {
                  await put({
                    ...(Object.fromEntries(d) as unknown as Task),
                    id: edit?.id || uid(),
                    source: "Репетитор",
                  });
                  await refresh();
                  catalog();
                })}
              >
                <h2>Редактор задания</h2>
                {Object.entries({
                  number: "Номер",
                  title: "Название",
                  topic: "Тема",
                  statement: "Условие",
                  answer: "Ответ",
                  hint: "Подсказка",
                  solution: "Решение",
                }).map(([k, v]) => (
                  <label key={k}>
                    {v}
                    <textarea
                      name={k}
                      required
                      defaultValue={edit?.[k as keyof Task]}
                    />
                  </label>
                ))}
                <select name="difficulty" defaultValue={edit?.difficulty}>
                  <option>Базовый</option>
                  <option>Средний</option>
                  <option>Сложный</option>
                </select>
                <B>Сохранить</B>
              </form>
            )}
          </motion.main>
        )}
        <footer>
          Профиль+ · Демонстрация для портфолио ·{" "}
          <a href={source}>Материалы ФИПИ ↗</a>
        </footer>
      </div>
    </MotionConfig>
  );
}
function Preview({ file, remove }: { file: File; remove: () => void }) {
  let [src, S] = state("");
  useEffect(() => {
    let url = URL.createObjectURL(file);
    S(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return (
    <button type="button" onClick={remove} aria-label="Удалить фотографию">
      {src && <img className="shot" src={src} alt={file.name} />}Убрать ×
    </button>
  );
}
