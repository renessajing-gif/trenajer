const storageKey = "work-program-trainer-v1";
function loadState() {
  try {
    const raw = JSON.parse(localStorage.getItem(storageKey));
    if (!raw || typeof raw.data !== "object" || !raw.data)
      return { data: {}, step: 0 };
    const data = {};
    for (const s of stages)
      for (const [k] of s.fields)
        if (typeof raw.data[k] === "string") data[k] = raw.data[k];
    return {
      data,
      step:
        Number.isInteger(raw.step) && raw.step >= 0 && raw.step < stages.length
          ? raw.step
          : 0,
    };
  } catch {
    return { data: {}, step: 0 };
  }
}
function saveState(state) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
