(() => {
  const figure = document.getElementById("deployment");
  if (!figure) return;

  const slider = figure.querySelector("#dep-delay");
  const delay = figure.querySelector("output");
  const caption = figure.querySelector("figcaption");
  const robot = figure.querySelector(".dep-robot-art b");
  const links = figure.querySelector(".dep-links");
  const linkName = figure.querySelector(".dep-link-name");
  const comparison = figure.querySelector(".dep-comparison");
  const lagValue = comparison.querySelector(".dep-lag-value");
  const leadValue = comparison.querySelector(".dep-lead-value");
  const framesPerSecond = 30;
  const horizon = Number(slider.max);

  function updateExecution() {
    const frame = Number(slider.value);
    const milliseconds = Math.round(frame * 1000 / framesPerSecond);
    figure.style.setProperty("--dep-elapsed", (frame / horizon * 100) + "%");
    delay.value = milliseconds + " ms";
    slider.setAttribute("aria-valuetext", milliseconds + " milliseconds");

    // The packet covers [0, 2 s). At the endpoint a newer packet is needed.
    const covered = frame < horizon;
    comparison.dataset.exhausted = String(!covered);
    comparison.style.setProperty("--dep-offset", (frame / horizon * 76) + "%");
    comparison.style.setProperty("--dep-late-pulse", (512 + milliseconds) + "ms");
    lagValue.textContent = frame ? milliseconds + " ms late" : "On time";
    leadValue.textContent = covered ? frame + "-frame lead" : "Queue empty";
    robot.style.visibility = covered ? "visible" : "hidden";
    if (!covered) {
      caption.textContent = "The current pose reaches G1 two seconds late. This plan has reached its end, so G1 needs the next queue.";
      return;
    }
    if (frame) {
      const target = document.createElement("strong");
      target.textContent = frame + (frame === 1 ? " frame ahead" : " frames ahead");
      caption.replaceChildren("Inference, transport and tracking put the current pose behind the beat. SWING predicts ", target, " so G1 can execute the pose due when the beat arrives.");
    } else {
      caption.textContent = "At zero delay the current pose is already due on the beat. G1 needs no prediction lead.";
    }
    // Display the corresponding sample from the 12.5 Hz G1 pose atlas.
    const sample = 4 + Math.round(frame / framesPerSecond * 12.5);
    robot.style.backgroundPosition = ((sample % 8) * 100 / 7) + "% " + (Math.floor(sample / 8) * 25) + "%";
  }

  links.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    figure.dataset.link = button.dataset.link;
    linkName.textContent = button.textContent;
    for (const option of links.querySelectorAll("button")) {
      option.setAttribute("aria-pressed", String(option === button));
    }
  });
  links.hidden = false;
  slider.disabled = false;
  slider.addEventListener("input", updateExecution);
  updateExecution();
  new IntersectionObserver(([entry]) => {
    figure.dataset.active = String(entry.isIntersecting);
  }).observe(figure);
})();
