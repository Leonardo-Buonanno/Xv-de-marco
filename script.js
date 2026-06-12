const header = document.querySelector("[data-header]");
const menu = document.querySelector("[data-menu]");
const menuButton = document.querySelector("[data-menu-button]");
const navLinks = [...document.querySelectorAll(".menu a[href^='#']")];
const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const progressBar = document.createElement("div");

progressBar.className = "scroll-progress";
document.body.prepend(progressBar);

const shakeElement = (element) => {
  if (!element || prefersReducedMotion.matches) {
    return;
  }

  element.classList.remove("is-shaking");
  void element.offsetWidth;
  element.classList.add("is-shaking");
  setTimeout(() => element.classList.remove("is-shaking"), 380);
};

const syncHeader = () => {
  header.classList.toggle("is-scrolled", window.scrollY > 12);
};

const closeMenu = () => {
  menu.classList.remove("is-open");
  header.classList.remove("is-open");
  menuButton.setAttribute("aria-expanded", "false");
};

syncHeader();
window.addEventListener("scroll", syncHeader, { passive: true });

const syncScrollEffects = () => {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
  progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;

  if (prefersReducedMotion.matches) {
    return;
  }

  document.querySelectorAll(".hero, .page-hero").forEach((target) => {
    const rect = target.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) {
      return;
    }

    const offset = Math.max(-34, Math.min(34, rect.top * -0.06));
    target.style.setProperty("--hero-y", `${offset}px`);
  });
};

let scrollEffectQueued = false;
const queueScrollEffects = () => {
  if (scrollEffectQueued) {
    return;
  }

  scrollEffectQueued = true;
  requestAnimationFrame(() => {
    syncScrollEffects();
    scrollEffectQueued = false;
  });
};

syncScrollEffects();
window.addEventListener("scroll", queueScrollEffects, { passive: true });
window.addEventListener("resize", queueScrollEffects);

menuButton.addEventListener("click", () => {
  const isOpen = menu.classList.toggle("is-open");
  header.classList.toggle("is-open", isOpen);
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

navLinks.forEach((link) => {
  link.addEventListener("click", closeMenu);
});

document.addEventListener("click", (event) => {
  const target = event.target.closest(".button, .menu > a, .kiosk-button, .guest-check");

  if (!target || target.disabled || prefersReducedMotion.matches) {
    return;
  }

  const rect = target.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  const ripple = document.createElement("span");
  ripple.className = "click-ripple";
  ripple.style.setProperty("--ripple-size", `${size}px`);
  ripple.style.setProperty("--ripple-x", `${event.clientX - rect.left}px`);
  ripple.style.setProperty("--ripple-y", `${event.clientY - rect.top}px`);
  target.appendChild(ripple);
  setTimeout(() => ripple.remove(), 560);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeMenu();
  }
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.getAttribute("href") === `#${entry.target.id}`);
      });
    });
  },
  {
    rootMargin: "-35% 0px -55% 0px",
    threshold: 0,
  }
);

sections.forEach((section) => observer.observe(section));

if (!prefersReducedMotion.matches) {
  document.documentElement.classList.add("motion-ready");

  const revealTargets = [
    ...document.querySelectorAll(
      [
        ".quick-info article",
        ".section-heading",
        ".section-copy",
        ".feature-panel",
        ".service-card",
        ".gallery-card",
        ".sports-copy",
        ".sports-image",
        ".notice-panel",
        ".event-panel",
        ".video-card",
        ".rule-list article",
        ".contact-card",
        ".map-panel",
        ".page-hero > *",
        ".page-sidebar",
        ".detail-section",
        ".detail-card",
        ".media-panel",
        ".reservation-panel",
        ".gate-panel",
        ".news-admin",
        ".news-item",
        ".local-form",
      ].join(", ")
    ),
  ];

  revealTargets.forEach((target, index) => {
    target.classList.add("reveal");

    if (
      target.matches(
        ".service-card, .gallery-card, .video-card, .detail-card, .media-panel, .news-item, .rule-list article, .quick-info article"
      )
    ) {
      target.classList.add("reveal-scale");
    }

    target.style.setProperty("--reveal-delay", `${Math.min(index % 8, 7) * 55}ms`);

    const rect = target.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
      target.classList.add("is-visible");
    }
  });

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    },
    {
      rootMargin: "0px 0px -8% 0px",
      threshold: 0.12,
    }
  );

  revealTargets
    .filter((target) => !target.classList.contains("is-visible"))
    .forEach((target) => revealObserver.observe(target));

  const metricObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting || entry.target.dataset.animated === "true") {
          return;
        }

        const target = entry.target;
        const value = Number.parseInt(target.textContent, 10);
        if (!Number.isFinite(value)) {
          return;
        }

        target.dataset.animated = "true";
        const duration = 900;
        const start = performance.now();

        const step = (now) => {
          const progress = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          target.textContent = Math.round(value * eased);

          if (progress < 1) {
            requestAnimationFrame(step);
          } else {
            target.textContent = value;
          }
        };

        requestAnimationFrame(step);
        metricObserver.unobserve(target);
      });
    },
    { threshold: 0.4 }
  );

  document.querySelectorAll(".metric").forEach((metric) => metricObserver.observe(metric));
}

document.querySelectorAll("[data-local-action]").forEach((button) => {
  button.addEventListener("click", () => {
    shakeElement(button.closest("form"));
    alert("Consulta indisponível no momento. Fale com a secretaria para receber atendimento.");
  });
});

const newsPostsStorageKey = "xv-marco-news-posts";
const newsAdminAccessStorageKey = "xv-marco-news-access";
const newsAdminPasswordHash = "b467c38d128fe6f32acc891bd8d90b5698a27b23968b16c95f4338812a3c5e1b";

const escapeMarkup = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const readNewsPosts = () => {
  try {
    const posts = JSON.parse(localStorage.getItem(newsPostsStorageKey)) || [];
    return Array.isArray(posts) ? posts : [];
  } catch {
    return [];
  }
};

const saveNewsPosts = (posts) => {
  localStorage.setItem(newsPostsStorageKey, JSON.stringify(posts));
};

const formatNewsDate = (value) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Data não informada";
  }

  return date.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const renderNewsPosts = (target, options = {}) => {
  if (!target) {
    return;
  }

  const isAdmin = options.admin === true;
  const posts = readNewsPosts()
    .filter((post) => post && post.title && post.body)
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  if (!posts.length) {
    target.innerHTML = `
      <article class="news-item">
        <p class="news-empty">Nenhum comunicado publicado no momento.</p>
      </article>
    `;
    return;
  }

  target.innerHTML = posts
    .map((post) => {
      const paragraphs = String(post.body)
        .split(/\n+/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean)
        .map((paragraph) => `<p>${escapeMarkup(paragraph)}</p>`)
        .join("");

      return `
        <article class="news-item">
          <div class="news-item-header">
            <p class="eyebrow">Comunicado</p>
            <time datetime="${escapeMarkup(post.publishedAt)}">${escapeMarkup(formatNewsDate(post.publishedAt))}</time>
          </div>
          <h3>${escapeMarkup(post.title)}</h3>
          <div class="news-body">${paragraphs}</div>
          ${
            isAdmin
              ? `<div class="news-actions news-item-actions">
                  <button class="button button-secondary button-small" type="button" data-news-edit data-id="${escapeMarkup(
                    post.id
                  )}">Editar</button>
                  <button class="button button-danger button-small" type="button" data-news-delete data-id="${escapeMarkup(
                    post.id
                  )}">Excluir</button>
                </div>`
              : ""
          }
        </article>
      `;
    })
    .join("");
};

const publicNewsList = document.querySelector("[data-news-list]");
renderNewsPosts(publicNewsList);

const newsAdminApp = document.querySelector("[data-news-admin-app]");

if (newsAdminApp) {
  const lockedPanel = document.querySelector("[data-news-admin-locked]");
  const newsForm = newsAdminApp.querySelector("[data-news-form]");
  const titleInput = newsForm.querySelector("input[name='newsTitle']");
  const bodyInput = newsForm.querySelector("textarea[name='newsBody']");
  const submitButton = newsForm.querySelector("[data-news-submit]");
  const cancelEditButton = newsForm.querySelector("[data-news-cancel-edit]");
  const feedback = newsAdminApp.querySelector("[data-news-feedback]");
  const adminNewsList = newsAdminApp.querySelector("[data-news-admin-list]");
  const logoutButton = newsAdminApp.querySelector("[data-news-admin-logout]");
  let editingNewsId = "";

  const showNewsFeedback = (message) => {
    if (!feedback) {
      return;
    }

    feedback.textContent = message;
    feedback.hidden = false;
    setTimeout(() => {
      feedback.hidden = true;
    }, 2600);
  };

  const resetNewsFormState = () => {
    editingNewsId = "";
    newsForm.reset();

    if (submitButton) {
      submitButton.textContent = "Publicar notícia";
    }

    if (cancelEditButton) {
      cancelEditButton.hidden = true;
    }
  };

  const showNewsAdmin = () => {
    if (lockedPanel) {
      lockedPanel.hidden = true;
    }

    newsAdminApp.hidden = false;
    newsAdminApp.classList.add("is-visible");
    renderNewsPosts(adminNewsList, { admin: true });
  };

  const showNewsLocked = () => {
    newsAdminApp.hidden = true;

    if (lockedPanel) {
      lockedPanel.hidden = false;
    }
  };

  if (sessionStorage.getItem(newsAdminAccessStorageKey) === "granted") {
    showNewsAdmin();
  } else {
    showNewsLocked();
  }

  newsForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(newsForm);
    const title = String(formData.get("newsTitle") || "").trim().replace(/\s+/g, " ");
    const body = String(formData.get("newsBody") || "").trim();

    if (!title || !body) {
      shakeElement(newsForm);
      return;
    }

    const posts = readNewsPosts();

    if (editingNewsId) {
      const postIndex = posts.findIndex((post) => post.id === editingNewsId);

      if (postIndex === -1) {
        resetNewsFormState();
        renderNewsPosts(adminNewsList, { admin: true });
        showNewsFeedback("Notícia não encontrada.");
        return;
      }

      posts[postIndex] = {
        ...posts[postIndex],
        title,
        body,
        updatedAt: new Date().toISOString(),
      };

      saveNewsPosts(posts);
      resetNewsFormState();
      renderNewsPosts(adminNewsList, { admin: true });
      showNewsFeedback("Notícia atualizada.");
      return;
    }

    posts.unshift({
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      title,
      body,
      publishedAt: new Date().toISOString(),
    });

    saveNewsPosts(posts.slice(0, 30));
    resetNewsFormState();
    renderNewsPosts(adminNewsList, { admin: true });
    showNewsFeedback("Notícia publicada.");
  });

  adminNewsList.addEventListener("click", (event) => {
    const editButton = event.target.closest("[data-news-edit]");
    const deleteButton = event.target.closest("[data-news-delete]");

    if (editButton) {
      const post = readNewsPosts().find((currentPost) => currentPost.id === editButton.dataset.id);

      if (!post) {
        showNewsFeedback("Notícia não encontrada.");
        renderNewsPosts(adminNewsList, { admin: true });
        return;
      }

      editingNewsId = post.id;
      titleInput.value = post.title;
      bodyInput.value = post.body;

      if (submitButton) {
        submitButton.textContent = "Salvar alterações";
      }

      if (cancelEditButton) {
        cancelEditButton.hidden = false;
      }

      newsForm.scrollIntoView({
        behavior: prefersReducedMotion.matches ? "auto" : "smooth",
        block: "start",
      });
      titleInput.focus();
      return;
    }

    if (deleteButton && confirm("Excluir esta notícia publicada?")) {
      const nextPosts = readNewsPosts().filter((post) => post.id !== deleteButton.dataset.id);
      saveNewsPosts(nextPosts);

      if (editingNewsId === deleteButton.dataset.id) {
        resetNewsFormState();
      }

      renderNewsPosts(adminNewsList, { admin: true });
      showNewsFeedback("Notícia excluída.");
    }
  });

  if (cancelEditButton) {
    cancelEditButton.addEventListener("click", resetNewsFormState);
  }

  if (logoutButton) {
    logoutButton.addEventListener("click", () => {
      sessionStorage.removeItem(newsAdminAccessStorageKey);
      showNewsLocked();
    });
  }
}

const reservationApp = document.querySelector("[data-reservation-app]");

if (reservationApp) {
  const storageKey = "xv-marco-kiosk-reservations";
  const maxGuestsPerReservation = 5;
  const statusBox = reservationApp.querySelector("[data-reservation-status]");
  const form = reservationApp.querySelector("[data-reservation-form]");
  const dayInput = reservationApp.querySelector("[data-reservation-day]");
  const kioskGrid = reservationApp.querySelector("[data-kiosk-grid]");
  const guestsInput = reservationApp.querySelector("[data-guests-input]");
  const summary = reservationApp.querySelector("[data-reservation-summary]");
  const reservationList = reservationApp.querySelector("[data-reservation-list]");
  let selectedKiosks = [];

  const startOfDay = (date) => {
    const nextDate = new Date(date);
    nextDate.setHours(0, 0, 0, 0);
    return nextDate;
  };

  const addDays = (date, days) => {
    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + days);
    return nextDate;
  };

  const formatDateKey = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const formatDateLabel = (date) =>
    date.toLocaleDateString("pt-BR", {
      weekday: "long",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });

  const getNextFridayOpen = (now) => {
    const nextOpen = new Date(now);
    nextOpen.setHours(17, 0, 0, 0);
    let diff = (5 - now.getDay() + 7) % 7;

    if (diff === 0 && now >= nextOpen) {
      diff = 7;
    }

    nextOpen.setDate(nextOpen.getDate() + diff);
    return nextOpen;
  };

  const getReservationWindow = (now = new Date()) => {
    const day = now.getDay();
    const minutes = now.getHours() * 60 + now.getMinutes();
    const fridayOpen = 17 * 60;
    const dayChange = 18 * 60;
    let targetDate = null;

    if (day === 5 && minutes >= fridayOpen) {
      targetDate = addDays(startOfDay(now), 1);
    } else if (day === 6 && minutes < dayChange) {
      targetDate = startOfDay(now);
    } else if (day === 6 && minutes >= dayChange) {
      targetDate = addDays(startOfDay(now), 1);
    } else if (day === 0 && minutes < dayChange) {
      targetDate = startOfDay(now);
    }

    if (!targetDate) {
      const nextOpen = getNextFridayOpen(now);
      return {
        open: false,
        key: "closed",
        nextOpen,
        label: `Fechado. Próxima abertura: ${formatDateLabel(nextOpen)} às 17h.`,
      };
    }

    const targetDateKey = formatDateKey(targetDate);
    return {
      open: true,
      key: targetDateKey,
      targetDate,
      targetDateKey,
      label: `Aberto para ${formatDateLabel(targetDate)}.`,
    };
  };

  const safeParseState = () => {
    try {
      return JSON.parse(localStorage.getItem(storageKey)) || { key: "", reservations: [] };
    } catch {
      return { key: "", reservations: [] };
    }
  };

  const saveState = (state) => {
    localStorage.setItem(storageKey, JSON.stringify(state));
  };

  const failReservation = (message, element = form) => {
    shakeElement(element);
    alert(message);
  };

  const loadStateForWindow = (reservationWindow) => {
    const state = safeParseState();

    if (!reservationWindow.open) {
      if (state.reservations.length) {
        saveState({ key: "closed", reservations: [] });
      }
      return { key: "closed", reservations: [] };
    }

    if (state.key !== reservationWindow.key) {
      const nextState = { key: reservationWindow.key, reservations: [] };
      saveState(nextState);
      return nextState;
    }

    const reservations = state.reservations.filter(
      (reservation) => reservation.targetDate === reservationWindow.targetDateKey
    );
    const nextState = { key: reservationWindow.key, reservations };
    saveState(nextState);
    return nextState;
  };

  const normalize = (value) => value.trim().replace(/\s+/g, " ").toLowerCase();
  const isFullName = (value) => value.trim().split(/\s+/).filter(Boolean).length >= 2;
  const escapeHtml = (value) =>
    String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");

  const getGuestNames = () =>
    guestsInput.value
      .split("\n")
      .map((name) => name.trim().replace(/\s+/g, " "))
      .filter(Boolean);

  const addThirtyMinutes = (time) => {
    const [hours, minutes] = time.split(":").map(Number);
    const date = new Date();
    date.setHours(hours, minutes + 30, 0, 0);
    return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
  };

  const getReservedKiosks = (reservations) =>
    new Set(reservations.flatMap((reservation) => reservation.kiosks));

  const setFormAvailability = (isOpen) => {
    form.setAttribute("aria-disabled", String(!isOpen));
    form.querySelectorAll("input, textarea, button[type='submit']").forEach((field) => {
      field.disabled = !isOpen;
    });
  };

  const renderKiosks = (reservationWindow, reservations) => {
    const reservedKiosks = getReservedKiosks(reservations);
    kioskGrid.innerHTML = "";

    for (let kiosk = 1; kiosk <= 70; kiosk += 1) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "kiosk-button";
      button.textContent = kiosk;
      button.setAttribute("aria-pressed", String(selectedKiosks.includes(kiosk)));

      if (selectedKiosks.includes(kiosk)) {
        button.classList.add("is-selected");
      }

      if (reservedKiosks.has(kiosk)) {
        button.disabled = true;
        button.classList.add("is-reserved");
        button.title = "Quiosque reservado";
      } else if (!reservationWindow.open) {
        button.disabled = true;
        button.classList.add("is-closed");
        button.title = "Reservas fechadas";
      }

      button.addEventListener("click", () => {
        if (selectedKiosks.includes(kiosk)) {
          selectedKiosks = selectedKiosks.filter((selected) => selected !== kiosk);
        } else if (selectedKiosks.length >= 2) {
          failReservation("Cada sócio pode reservar no máximo 2 quiosques.", kioskGrid);
        } else {
          selectedKiosks = [...selectedKiosks, kiosk].sort((a, b) => a - b);
        }

        render();
      });

      kioskGrid.appendChild(button);
    }
  };

  const renderList = (reservationWindow, reservations) => {
    if (!reservationWindow.open) {
      reservationList.innerHTML = "";
      return;
    }

    if (!reservations.length) {
      reservationList.innerHTML = `<div class="reservation-item"><strong>Nenhuma reserva confirmada para ${formatDateLabel(
        reservationWindow.targetDate
      )}.</strong><p>Os quiosques disponíveis aparecem habilitados no formulário.</p></div>`;
      return;
    }

    reservationList.innerHTML = `<h3>Reservas confirmadas para ${formatDateLabel(reservationWindow.targetDate)}</h3>`;

    reservations.forEach((reservation) => {
      const item = document.createElement("article");
      item.className = "reservation-item";
      item.innerHTML = `
        <strong>Quiosque${reservation.kiosks.length > 1 ? "s" : ""} ${reservation.kiosks.join(", ")}</strong>
        <p>Sócio: ${escapeHtml(reservation.memberName)} | Título: ${escapeHtml(reservation.memberTitle)}</p>
        <p>Chegada: ${escapeHtml(reservation.arrivalTime)} | Tolerância até ${escapeHtml(reservation.toleranceUntil)}</p>
        <p>Convidados: ${
          reservation.guests.length ? reservation.guests.map(escapeHtml).join(", ") : "sem convidados informados"
        }</p>
      `;
      reservationList.appendChild(item);
    });
  };

  const renderSummary = (reservationWindow) => {
    if (!reservationWindow.open) {
      summary.textContent = "Reservas fechadas. Aguarde a próxima janela de abertura.";
      return;
    }

    const guests = getGuestNames();
    const kioskText = selectedKiosks.length
      ? `Quiosque${selectedKiosks.length > 1 ? "s" : ""}: ${selectedKiosks.join(", ")}.`
      : "Nenhum quiosque selecionado.";
    summary.textContent = `${kioskText} Convidados informados: ${guests.length}/${maxGuestsPerReservation}. A tolerância de chegada é de 30 minutos.`;
  };

  const render = () => {
    const reservationWindow = getReservationWindow();
    const state = loadStateForWindow(reservationWindow);

    statusBox.classList.toggle("is-closed", !reservationWindow.open);
    statusBox.querySelector("span").textContent = reservationWindow.label;
    dayInput.value = reservationWindow.open ? formatDateLabel(reservationWindow.targetDate) : "Reservas fechadas";
    setFormAvailability(reservationWindow.open);
    selectedKiosks = selectedKiosks.filter((kiosk) => !getReservedKiosks(state.reservations).has(kiosk));
    renderKiosks(reservationWindow, state.reservations);
    renderSummary(reservationWindow);
    renderList(reservationWindow, state.reservations);
  };

  guestsInput.addEventListener("input", () => renderSummary(getReservationWindow()));

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const reservationWindow = getReservationWindow();
    const state = loadStateForWindow(reservationWindow);

    if (!reservationWindow.open) {
      failReservation("As reservas estão fechadas no momento.");
      render();
      return;
    }

    const formData = new FormData(form);
    const memberName = String(formData.get("memberName") || "").trim().replace(/\s+/g, " ");
    const memberTitle = String(formData.get("memberTitle") || "").trim();
    const arrivalTime = String(formData.get("arrivalTime") || "").trim();
    const guests = getGuestNames();

    if (!isFullName(memberName)) {
      failReservation("Informe o nome completo do sócio.");
      return;
    }

    if (!memberTitle) {
      failReservation("Informe o número do título.");
      return;
    }

    if (!arrivalTime) {
      failReservation("Informe o horário de chegada.");
      return;
    }

    if (!selectedKiosks.length) {
      failReservation("Selecione pelo menos 1 quiosque.", kioskGrid);
      return;
    }

    if (guests.length > maxGuestsPerReservation) {
      failReservation(`O limite máximo é de ${maxGuestsPerReservation} convidados.`);
      return;
    }

    if (guests.some((guest) => !isFullName(guest))) {
      failReservation("Informe o nome completo de todos os convidados, um por linha.");
      return;
    }

    const reservedKiosks = getReservedKiosks(state.reservations);
    if (selectedKiosks.some((kiosk) => reservedKiosks.has(kiosk))) {
      failReservation("Um dos quiosques selecionados já foi reservado. Escolha outro quiosque.", kioskGrid);
      render();
      return;
    }

    const normalizedTitle = normalize(memberTitle);
    const alreadyReservedByTitle = state.reservations
      .filter((reservation) => normalize(reservation.memberTitle) === normalizedTitle)
      .reduce((total, reservation) => total + reservation.kiosks.length, 0);

    if (alreadyReservedByTitle + selectedKiosks.length > 2) {
      failReservation("Este título já atingiu o limite de 2 quiosques para esta janela de reserva.");
      return;
    }

    state.reservations.push({
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      targetDate: reservationWindow.targetDateKey,
      memberName,
      memberTitle,
      kiosks: selectedKiosks,
      arrivalTime,
      toleranceUntil: addThirtyMinutes(arrivalTime),
      guests,
      memberConfirmed: false,
      memberConfirmedAt: "",
      confirmedGuests: [],
      createdAt: new Date().toISOString(),
    });

    saveState(state);
    selectedKiosks = [];
    form.reset();
    summary.classList.add("is-shaking");
    setTimeout(() => summary.classList.remove("is-shaking"), 380);
    alert("Reserva confirmada.");
    render();
  });

  render();
  setInterval(render, 60000);
}

const gateApp = document.querySelector("[data-gate-app]");

if (gateApp) {
  const storageKey = "xv-marco-kiosk-reservations";
  const gateAccessPasswordHash = "38cb000015dd9004cb63726854e37022671d5230aae95d31b2ff432e24bfc39a";
  const gateAccessStorageKey = "xv-marco-gate-access";
  const gateLogin = document.querySelector("[data-gate-login]");
  const gateLoginForm = document.querySelector("[data-gate-login-form]");
  const gatePasswordInput = gateLoginForm?.querySelector("input[name='gatePassword']");
  const gateLoginError = document.querySelector("[data-gate-login-error]");
  const statusBox = gateApp.querySelector("[data-gate-status]");
  const refreshButton = gateApp.querySelector("[data-gate-refresh]");
  const logoutButton = gateApp.querySelector("[data-gate-logout]");
  const totalOutput = gateApp.querySelector("[data-gate-total]");
  const membersOutput = gateApp.querySelector("[data-gate-members]");
  const guestsOutput = gateApp.querySelector("[data-gate-guests]");
  const kiosksOutput = gateApp.querySelector("[data-gate-kiosks]");
  const gateList = gateApp.querySelector("[data-gate-list]");

  const startOfDay = (date) => {
    const nextDate = new Date(date);
    nextDate.setHours(0, 0, 0, 0);
    return nextDate;
  };

  const addDays = (date, days) => {
    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + days);
    return nextDate;
  };

  const formatDateKey = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const formatDateLabel = (date) =>
    date.toLocaleDateString("pt-BR", {
      weekday: "long",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });

  const formatDateTime = (value) => {
    if (!value) {
      return "Ainda não confirmado";
    }

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return "Ainda não confirmado";
    }

    return date.toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getNextFridayOpen = (now) => {
    const nextOpen = new Date(now);
    nextOpen.setHours(17, 0, 0, 0);
    let diff = (5 - now.getDay() + 7) % 7;

    if (diff === 0 && now >= nextOpen) {
      diff = 7;
    }

    nextOpen.setDate(nextOpen.getDate() + diff);
    return nextOpen;
  };

  const getReservationWindow = (now = new Date()) => {
    const day = now.getDay();
    const minutes = now.getHours() * 60 + now.getMinutes();
    const fridayOpen = 17 * 60;
    const dayChange = 18 * 60;
    let targetDate = null;

    if (day === 5 && minutes >= fridayOpen) {
      targetDate = addDays(startOfDay(now), 1);
    } else if (day === 6 && minutes < dayChange) {
      targetDate = startOfDay(now);
    } else if (day === 6 && minutes >= dayChange) {
      targetDate = addDays(startOfDay(now), 1);
    } else if (day === 0 && minutes < dayChange) {
      targetDate = startOfDay(now);
    }

    if (!targetDate) {
      const nextOpen = getNextFridayOpen(now);
      return {
        open: false,
        key: "closed",
        nextOpen,
        label: `Fechado. Próxima abertura: ${formatDateLabel(nextOpen)} às 17h.`,
      };
    }

    const targetDateKey = formatDateKey(targetDate);
    return {
      open: true,
      key: targetDateKey,
      targetDate,
      targetDateKey,
      label: `Aberto para ${formatDateLabel(targetDate)}.`,
    };
  };

  const safeParseState = () => {
    try {
      return JSON.parse(localStorage.getItem(storageKey)) || { key: "", reservations: [] };
    } catch {
      return { key: "", reservations: [] };
    }
  };

  const saveState = (state) => {
    localStorage.setItem(storageKey, JSON.stringify(state));
  };

  const escapeHtml = (value) =>
    String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");

  const hashGatePassword = async (password) => {
    const buffer = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(password));
    return [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  };

  const ensureReservation = (reservation) => {
    const guests = Array.isArray(reservation.guests) ? reservation.guests : [];
    const confirmedGuests = Array.isArray(reservation.confirmedGuests)
      ? reservation.confirmedGuests
          .map((guestIndex) => Number.parseInt(guestIndex, 10))
          .filter((guestIndex) => Number.isInteger(guestIndex) && guestIndex >= 0 && guestIndex < guests.length)
      : [];

    return {
      id: reservation.id || `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      targetDate: reservation.targetDate || "",
      memberName: reservation.memberName || "",
      memberTitle: reservation.memberTitle || "",
      kiosks: Array.isArray(reservation.kiosks)
        ? reservation.kiosks.map(Number).filter(Number.isFinite).sort((a, b) => a - b)
        : [],
      arrivalTime: reservation.arrivalTime || "",
      toleranceUntil: reservation.toleranceUntil || "",
      guests,
      memberConfirmed: Boolean(reservation.memberConfirmed),
      memberConfirmedAt: reservation.memberConfirmedAt || "",
      confirmedGuests: [...new Set(confirmedGuests)],
      createdAt: reservation.createdAt || "",
    };
  };

  const loadStateForWindow = (reservationWindow) => {
    const state = safeParseState();

    if (!reservationWindow.open) {
      if (state.reservations.length) {
        saveState({ key: "closed", reservations: [] });
      }
      return { key: "closed", reservations: [] };
    }

    if (state.key !== reservationWindow.key) {
      const nextState = { key: reservationWindow.key, reservations: [] };
      saveState(nextState);
      return nextState;
    }

    const reservations = state.reservations
      .map(ensureReservation)
      .filter((reservation) => reservation.targetDate === reservationWindow.targetDateKey);
    const nextState = { key: reservationWindow.key, reservations };
    saveState(nextState);
    return nextState;
  };

  const getConfirmedGuestIndexes = (reservation) =>
    new Set(
      (Array.isArray(reservation.confirmedGuests) ? reservation.confirmedGuests : [])
        .map((guestIndex) => Number.parseInt(guestIndex, 10))
        .filter(
          (guestIndex) =>
            Number.isInteger(guestIndex) &&
            guestIndex >= 0 &&
            guestIndex < (Array.isArray(reservation.guests) ? reservation.guests.length : 0)
        )
    );

  const renderStats = (reservations) => {
    const confirmedMembers = reservations.filter((reservation) => reservation.memberConfirmed).length;
    const confirmedGuests = reservations.reduce(
      (total, reservation) => total + getConfirmedGuestIndexes(reservation).size,
      0
    );
    const occupiedKiosks = reservations.reduce((total, reservation) => total + reservation.kiosks.length, 0);

    totalOutput.textContent = reservations.length;
    membersOutput.textContent = confirmedMembers;
    guestsOutput.textContent = confirmedGuests;
    kiosksOutput.textContent = occupiedKiosks;
  };

  const renderGateList = (reservationWindow, reservations) => {
    if (!reservationWindow.open) {
      gateList.innerHTML = `
        <div class="gate-empty">
          <strong>Reservas fechadas</strong>
          <p>A janela atual foi encerrada e as reservas já foram limpas automaticamente.</p>
        </div>
      `;
      return;
    }

    if (!reservations.length) {
      gateList.innerHTML = `
        <div class="gate-empty">
          <strong>Nenhuma reserva ativa</strong>
          <p>Quando um sócio reservar um quiosque, a ficha aparecerá aqui para conferência da portaria.</p>
        </div>
      `;
      return;
    }

    gateList.innerHTML = reservations
      .map((reservation) => {
        const confirmedGuestIndexes = getConfirmedGuestIndexes(reservation);
        const guests = Array.isArray(reservation.guests) ? reservation.guests : [];
        const allGuestsConfirmed = guests.length > 0 && confirmedGuestIndexes.size === guests.length;
        const guestRows = guests.length
          ? guests
              .map((guest, guestIndex) => {
                const isPresent = confirmedGuestIndexes.has(guestIndex);
                return `
                  <label class="guest-check${isPresent ? " is-present" : ""}">
                    <input
                      type="checkbox"
                      data-gate-guest
                      data-id="${escapeHtml(reservation.id)}"
                      data-guest-index="${guestIndex}"
                      ${isPresent ? "checked" : ""}
                    >
                    <span>${escapeHtml(guest)}</span>
                  </label>
                `;
              })
              .join("")
          : `<p class="gate-note">Sem convidados informados nesta reserva.</p>`;

        return `
          <article class="gate-card${reservation.memberConfirmed ? " is-confirmed" : ""}">
            <div class="gate-card-header">
              <div>
                <p class="eyebrow">Reserva ${escapeHtml(reservation.id)}</p>
                <h2>Quiosque${reservation.kiosks.length > 1 ? "s" : ""} ${reservation.kiosks.join(", ")}</h2>
              </div>
              <span class="gate-badge${reservation.memberConfirmed ? " is-confirmed" : ""}">
                ${reservation.memberConfirmed ? "Reserva confirmada" : "Aguardando chegada"}
              </span>
            </div>

            <div class="gate-meta">
              <div>
                <span>Sócio</span>
                <strong>${escapeHtml(reservation.memberName)}</strong>
              </div>
              <div>
                <span>Título</span>
                <strong>${escapeHtml(reservation.memberTitle)}</strong>
              </div>
              <div>
                <span>Chegada</span>
                <strong>${escapeHtml(reservation.arrivalTime)} | tolerância até ${escapeHtml(
                  reservation.toleranceUntil
                )}</strong>
              </div>
              <div>
                <span>Convidados</span>
                <strong>${confirmedGuestIndexes.size}/${guests.length} presentes</strong>
              </div>
              <div>
                <span>Confirmação da reserva</span>
                <strong>${escapeHtml(formatDateTime(reservation.memberConfirmedAt))}</strong>
              </div>
              <div>
                <span>Reserva criada</span>
                <strong>${escapeHtml(formatDateTime(reservation.createdAt))}</strong>
              </div>
            </div>

            <div class="gate-guest-list">
              <h3>Convidados</h3>
              ${guestRows}
            </div>

            <div class="gate-card-actions">
              <button
                class="button ${reservation.memberConfirmed ? "button-secondary" : "button-primary"} button-small"
                type="button"
                data-gate-confirm-member
                data-id="${escapeHtml(reservation.id)}"
              >
                ${reservation.memberConfirmed ? "Desfazer confirmação" : "Confirmar reserva"}
              </button>
              ${
                guests.length
                  ? `<button class="button button-secondary button-small" type="button" data-gate-confirm-guests data-id="${escapeHtml(
                      reservation.id
                    )}">${allGuestsConfirmed ? "Limpar convidados" : "Confirmar convidados"}</button>`
                  : ""
              }
              <button class="button button-danger button-small" type="button" data-gate-remove data-id="${escapeHtml(
                reservation.id
              )}">Excluir por ausência</button>
            </div>
          </article>
        `;
      })
      .join("");
  };

  const renderGatePanel = () => {
    const reservationWindow = getReservationWindow();
    const state = loadStateForWindow(reservationWindow);

    statusBox.classList.toggle("is-closed", !reservationWindow.open);
    statusBox.querySelector("span").textContent = reservationWindow.open
      ? `${reservationWindow.label} ${state.reservations.length} reserva(s) ativa(s) para conferência.`
      : reservationWindow.label;

    renderStats(state.reservations);
    renderGateList(reservationWindow, state.reservations);
  };

  let gateRenderInterval = null;

  const showGateLogin = () => {
    gateApp.hidden = true;

    if (gateLogin) {
      gateLogin.hidden = false;
    }

    if (gatePasswordInput) {
      gatePasswordInput.value = "";
      gatePasswordInput.focus();
    }

    if (gateRenderInterval) {
      clearInterval(gateRenderInterval);
      gateRenderInterval = null;
    }
  };

  const unlockGatePanel = () => {
    if (gateLogin) {
      gateLogin.hidden = true;
    }

    if (gateLoginError) {
      gateLoginError.hidden = true;
    }

    gateApp.hidden = false;
    renderGatePanel();

    if (!gateRenderInterval) {
      gateRenderInterval = setInterval(renderGatePanel, 60000);
    }
  };

  const updateReservation = (reservationId, updater) => {
    const reservationWindow = getReservationWindow();
    const state = loadStateForWindow(reservationWindow);
    const reservationIndex = state.reservations.findIndex((reservation) => reservation.id === reservationId);

    if (reservationIndex === -1) {
      renderGatePanel();
      return;
    }

    const nextReservation = updater({ ...state.reservations[reservationIndex] });
    if (!nextReservation) {
      return;
    }

    state.reservations[reservationIndex] = ensureReservation(nextReservation);
    saveState(state);
    renderGatePanel();
  };

  const removeReservation = (reservationId) => {
    const reservationWindow = getReservationWindow();
    const state = loadStateForWindow(reservationWindow);
    const nextReservations = state.reservations.filter((reservation) => reservation.id !== reservationId);

    saveState({ key: state.key, reservations: nextReservations });
    renderGatePanel();
  };

  refreshButton.addEventListener("click", renderGatePanel);

  if (gateLoginForm) {
    gateLoginForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      const password = String(new FormData(gateLoginForm).get("gatePassword") || "");
      const passwordHash = await hashGatePassword(password);

      if (passwordHash === gateAccessPasswordHash) {
        sessionStorage.setItem(gateAccessStorageKey, "granted");
        unlockGatePanel();
        return;
      }

      if (passwordHash === newsAdminPasswordHash) {
        sessionStorage.setItem(newsAdminAccessStorageKey, "granted");
        window.location.href = "postar-noticia.html";
        return;
      }

      if (gateLoginError) {
        gateLoginError.hidden = false;
      }

      shakeElement(gateLoginForm);
    });
  }

  if (logoutButton) {
    logoutButton.addEventListener("click", () => {
      sessionStorage.removeItem(gateAccessStorageKey);
      showGateLogin();
    });
  }

  gateList.addEventListener("click", (event) => {
    const memberButton = event.target.closest("[data-gate-confirm-member]");
    if (memberButton) {
      updateReservation(memberButton.dataset.id, (reservation) => {
        const nextStatus = !reservation.memberConfirmed;
        return {
          ...reservation,
          memberConfirmed: nextStatus,
          memberConfirmedAt: nextStatus ? new Date().toISOString() : "",
        };
      });
      return;
    }

    const guestsButton = event.target.closest("[data-gate-confirm-guests]");
    if (guestsButton) {
      updateReservation(guestsButton.dataset.id, (reservation) => {
        const guests = Array.isArray(reservation.guests) ? reservation.guests : [];
        const confirmedGuestIndexes = getConfirmedGuestIndexes(reservation);
        const allGuestsConfirmed = guests.length > 0 && confirmedGuestIndexes.size === guests.length;

        return {
          ...reservation,
          confirmedGuests: allGuestsConfirmed ? [] : guests.map((_, guestIndex) => guestIndex),
        };
      });
      return;
    }

    const removeButton = event.target.closest("[data-gate-remove]");
    if (removeButton && confirm("Excluir esta reserva por não comparecimento do sócio?")) {
      removeReservation(removeButton.dataset.id);
    }
  });

  gateList.addEventListener("change", (event) => {
    const guestInput = event.target.closest("[data-gate-guest]");
    if (!guestInput) {
      return;
    }

    const guestIndex = Number.parseInt(guestInput.dataset.guestIndex, 10);
    updateReservation(guestInput.dataset.id, (reservation) => {
      const confirmedGuestIndexes = getConfirmedGuestIndexes(reservation);

      if (guestInput.checked) {
        confirmedGuestIndexes.add(guestIndex);
      } else {
        confirmedGuestIndexes.delete(guestIndex);
      }

      return {
        ...reservation,
        confirmedGuests: [...confirmedGuestIndexes].sort((a, b) => a - b),
      };
    });
  });

  if (sessionStorage.getItem(gateAccessStorageKey) === "granted") {
    unlockGatePanel();
  } else {
    showGateLogin();
  }
}
