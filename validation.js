function validate(index, data) {
  const errors = [];
  for (const [key, label, , type] of stages[index].fields) {
    const v = String(data[key] ?? "").trim();
    if (!v) errors.push(label + ": заполните поле.");
    else if (
      type === "number" &&
      (!Number.isInteger(Number(v)) || Number(v) < 0)
    )
      errors.push(label + ": введите целое неотрицательное число.");
  }
  if (
    index === 0 &&
    data.year &&
    (Number(data.year) < 1900 || Number(data.year) > 2100)
  )
    errors.push("Год должен быть от 1900 до 2100.");
  if (index === 2) {
    if (Number(data.total) <= 0)
      errors.push("Общий объём должен быть больше нуля.");
    if (
      ["total", "lectures", "practice", "self"].every((k) =>
        String(data[k] ?? "").trim(),
      ) &&
      Number(data.total) !==
        Number(data.lectures) + Number(data.practice) + Number(data.self)
    )
      errors.push(
        "Сумма теоретических, практических и самостоятельных часов должна равняться общему объёму.",
      );
  }
  return errors;
}
