function escapeHTML(s) {
  return String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}
function documentBody(data) {
  return (
    "<h1>Рабочая программа учебной дисциплины</h1>" +
    stages
      .map(
        (s) =>
          "<h2>" +
          s.title +
          "</h2>" +
          s.fields
            .map(
              ([k, label]) =>
                "<h3>" +
                label +
                "</h3><p>" +
                escapeHTML(data[k] || "—") +
                "</p>",
            )
            .join(""),
      )
      .join("")
  );
}
function documentHTML(data) {
  return (
    '<!doctype html><html lang="ru"><meta charset="utf-8"><title>Рабочая программа</title><style>body{max-width:850px;margin:40px auto;font:16px/1.5 serif;padding:20px}p{white-space:pre-wrap}h2{border-bottom:1px solid #aaa}h3{font-size:17px}</style>' +
    documentBody(data) +
    "</html>"
  );
}
function downloadDocument(data) {
  const url = URL.createObjectURL(
    new Blob([documentHTML(data)], { type: "text/html;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "Рабочая программа.html";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
