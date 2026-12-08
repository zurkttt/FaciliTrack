(() => {
  const panel = document.querySelector("[data-reservation-windows-url]");
  const form = panel.closest("form");
  const facility = form.elements.facility;
  const date = form.elements.date;
  const status = panel.querySelector("[data-window-status]");
  const options = panel.querySelector("[data-window-options]");
  let request;

  async function updateWindows() {
    request?.abort();
    options.replaceChildren();
    if (!facility.value || !date.value) {
      status.textContent = "Select a facility and date to see available times.";
      return;
    }

    const current = new AbortController();
    request = current;
    const url = new URL(panel.dataset.reservationWindowsUrl, window.location.href);
    url.searchParams.set("facility", facility.value);
    url.searchParams.set("date", date.value);
    status.textContent = "Checking available times…";

    try {
      const response = await fetch(url, {signal: current.signal, cache: "no-store"});
      if (!response.ok) throw new Error("Availability request failed");
      const {windows} = await response.json();
      if (current.signal.aborted) return;
      status.textContent = windows.length
        ? "Choose a window to fill in the times. You can shorten it as needed. Pending requests are left out of the available times."
        : "No available times for this facility on this date. Try another date or facility.";
      for (const [start, end] of windows) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "btn btn-sm btn-outline-primary mt-2";
        button.textContent = `${start}–${end}`;
        button.addEventListener("click", () => {
          form.elements.start_time.value = start;
          form.elements.end_time.value = end;
          status.textContent = `Selected ${start}–${end}. You can shorten this time in the fields below.`;
        });
        options.append(button);
      }
    } catch (error) {
      if (!current.signal.aborted) {
        status.textContent = "Available times could not be loaded. You can still enter times manually.";
      }
    }
  }

  facility.addEventListener("change", updateWindows);
  date.addEventListener("change", updateWindows);
  updateWindows();
})();
