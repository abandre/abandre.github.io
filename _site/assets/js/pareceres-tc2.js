(() => {
  "use strict";

  const form = document.getElementById("consulta-parecer");
  const input = document.getElementById("ra");
  const status = document.getElementById("consulta-status");
  const result = document.getElementById("parecer");
  const button = form.querySelector("button");

  function normalizeRA(value) {
    return String(value ?? "").trim().replace(/[\s.-]/g, "").toUpperCase();
  }

  function appendText(parent, tag, value) {
    const element = document.createElement(tag);
    element.textContent = value;
    parent.appendChild(element);
    return element;
  }

  function renderReview(review) {
    appendText(result, "h2", review.titulo);
    appendText(result, "p", review.aluno);

    for (const [field, title] of [["meritos", "Méritos"], ["avaliacao", "Avaliação"]]) {
      if (review[field]) {
        appendText(result, "h3", title);
        appendText(result, "p", review[field]);
      }
    }

    if (review.apontamentos?.length) {
      appendText(result, "h3", "Apontamentos");
      const list = document.createElement("ol");
      for (const [priority, reference, observation, recommendation] of review.apontamentos) {
        const item = document.createElement("li");
        appendText(item, "h4", `Prioridade ${priority.toLowerCase()}`);
        appendText(item, "p", `Referência: ${reference}`);
        appendText(item, "p", observation);
        appendText(item, "p", `Recomendação: ${recommendation}`);
        list.appendChild(item);
      }
      result.appendChild(list);
    }

    if (review.perguntas?.length) {
      appendText(result, "h3", "Perguntas");
      const list = document.createElement("ul");
      for (const question of review.perguntas) {
        appendText(list, "li", question);
      }
      result.appendChild(list);
    }
    result.hidden = false;
  }

  input.addEventListener("input", () => {
    result.replaceChildren();
    result.hidden = true;
    status.textContent = "";
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const ra = normalizeRA(input.value);
    result.replaceChildren();
    result.hidden = true;

    if (!ra) {
      status.textContent = "Informe seu RA para consultar o parecer.";
      input.focus();
      return;
    }

    status.textContent = "Consultando parecer…";
    button.disabled = true;
    input.disabled = true;
    try {
      const response = await fetch(form.dataset.url);
      if (!response.ok) throw new Error("Falha ao carregar pareceres");
      const reviews = await response.json();
      if (!Array.isArray(reviews)) throw new Error("Formato de pareceres inválido");
      const review = reviews.find((item) => normalizeRA(item.ra) === ra);

      if (review) {
        renderReview(review);
        status.textContent = "Parecer encontrado.";
      } else {
        status.textContent = "Nenhum parecer encontrado para o RA informado. Confira o RA e tente novamente.";
      }
    } catch (error) {
      result.replaceChildren();
      result.hidden = true;
      status.textContent = "Não foi possível carregar o parecer. Tente novamente em instantes.";
    } finally {
      button.disabled = false;
      input.disabled = false;
    }
  });
})();
