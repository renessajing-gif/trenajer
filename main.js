const state = loadState();
const $ = (id) => document.getElementById(id);
function persist() {
  $("saved").textContent = saveState(state)
    ? "Изменения сохранены в этом браузере."
    : "Не удалось сохранить данные: хранилище браузера недоступно. Не закрывайте страницу до экспорта.";
}
function updateProgress() {
  const count = stages.filter(
    (s, i) => validate(i, state.data).length === 0,
  ).length;
  $("bar").value = count;
  $("progress").textContent =
    "Заполнено разделов: " +
    count +
    " из " +
    stages.length +
    " (" +
    Math.round((count / stages.length) * 100) +
    "%)";
}
function render() {
  const s = stages[state.step];
  $("nav").innerHTML = stages
    .map(
      (s, i) =>
        '<button data-step="' +
        i +
        '" ' +
        (i === state.step ? 'aria-current="step"' : "") +
        ">" +
        (i + 1) +
        ". " +
        s.title +
        "</button>",
    )
    .join("");
  $("stage").innerHTML =
    "<h2>" +
    (state.step + 1) +
    ". " +
    s.title +
    "</h2><p>" +
    s.theory +
    "</p><details><summary>Подсказка и примеры</summary><p>" +
    s.hint +
    "</p>" +
    s.fields
      .map(
        ([, label, example]) => "<p><b>" + label + ":</b> " + example + "</p>",
      )
      .join("") +
    "</details><p>Задание: заполните все поля раздела для выбранной дисциплины.</p>" +
    s.fields
      .map(
        ([k, label, , type]) =>
          '<label for="' +
          k +
          '">' +
          label +
          "</label>" +
          (type === "text"
            ? '<textarea id="' +
              k +
              '" data-field="' +
              k +
              '">' +
              escapeHTML(state.data[k] || "") +
              "</textarea>"
            : '<input id="' +
              k +
              '" data-field="' +
              k +
              '" type="' +
              (type === "number" ? "number" : "text") +
              '" ' +
              (type === "number" ? 'min="0" step="1"' : "") +
              ' value="' +
              escapeHTML(state.data[k] || "") +
              '">'),
      )
      .join("");
  $("feedback").textContent = "";
  $("back").disabled = state.step === 0;
  $("next").disabled = state.step === stages.length - 1;
  updateProgress();
}
function checkAll() {
  const errors = stages.flatMap((s, i) =>
    validate(i, state.data).map((e) => s.title + ": " + e),
  );
  $("feedback").textContent = errors.length
    ? errors.join("\n")
    : "Все разделы заполнены. Документ готов к экспорту.";
  return !errors.length;
}
function preview() {
  $("document").innerHTML = documentBody(state.data);
  $("document").hidden = false;
}
$("start").onclick = () => {
  $("welcome").hidden = true;
  $("workspace").hidden = false;
  render();
};
$("nav").onclick = (e) => {
  if (e.target.dataset.step !== undefined) {
    state.step = Number(e.target.dataset.step);
    persist();
    render();
  }
};
$("stage").oninput = (e) => {
  if (e.target.dataset.field) {
    state.data[e.target.dataset.field] = e.target.value;
    persist();
    updateProgress();
    $("feedback").textContent = "";
    if (!$("document").hidden) preview();
  }
};
$("check").onclick = () => {
  const errors = validate(state.step, state.data);
  $("feedback").textContent = errors.length
    ? errors.join("\n")
    : "Раздел заполнен корректно. Можно продолжать.";
  updateProgress();
};
$("back").onclick = () => {
  if (state.step > 0) {
    state.step--;
    persist();
    render();
  }
};
$("next").onclick = () => {
  const errors = validate(state.step, state.data);
  if (errors.length) {
    $("feedback").textContent = errors.join("\n");
    return;
  }
  if (state.step < stages.length - 1) {
    state.step++;
    persist();
    render();
  }
};
$("preview").onclick = () => {
  preview();
  $("document").scrollIntoView({ behavior: "smooth" });
};
$("download").onclick = () => {
  if (checkAll()) downloadDocument(state.data);
};
$("print").onclick = () => {
  if (checkAll()) {
    preview();
    window.print();
  }
};
$("reset").onclick = () => {
  if (confirm("Удалить все введённые данные и начать заново?")) {
    state.data = {};
    state.step = 0;
    persist();
    $("document").hidden = true;
    render();
  }
};
