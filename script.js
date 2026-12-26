const themeToggle = document.querySelector("#themeToggle");

function applySavedTheme() {
  const savedTheme = localStorage.getItem("theme");

  if (savedTheme === "dark") {
    document.body.classList.add("dark-theme");
  } else {
    document.body.classList.remove("dark-theme");
  }

  updateThemeButton();
}

function updateThemeButton() {
  const isDarkTheme = document.body.classList.contains("dark-theme");

  if (themeToggle) {
    themeToggle.setAttribute(
      "data-tooltip",
      isDarkTheme ? "Включить светлую тему" : "Включить тёмную тему",
    );
    themeToggle.setAttribute(
      "aria-label",
      isDarkTheme ? "Включить светлую тему" : "Включить темную тему",
    );
  }
}

function toggleTheme() {
  document.body.classList.toggle("dark-theme");

  const isDarkTheme = document.body.classList.contains("dark-theme");

  localStorage.setItem("theme", isDarkTheme ? "dark" : "light");

  updateThemeButton();
}

if (themeToggle) {
  applySavedTheme();
  themeToggle.addEventListener("click", toggleTheme);
}

const burgerButton = document.querySelector("#burgerButton");
const mainNav = document.querySelector("#mainNav");

function toggleMenu() {
  const isOpen = mainNav.classList.toggle("is-open");

  burgerButton.classList.toggle("is-open", isOpen);
  burgerButton.setAttribute("aria-expanded", String(isOpen));

  if (burgerButton) {
    burgerButton.setAttribute(
      "data-tooltip",
      isOpen ? "Закрыть меню" : "Открыть меню",
    );
    burgerButton.setAttribute(
      "aria-label",
      isOpen ? "Закрыть меню" : "Открыть меню",
    );
  }
}

function closeMenu() {
  mainNav.classList.remove("is-open");
  burgerButton.classList.remove("is-open");
  burgerButton.setAttribute("aria-expanded", "false");
  burgerButton.setAttribute("aria-label", "Открыть меню");
  burgerButton.setAttribute("data-tooltip", "Открыть меню");
}

if (burgerButton && mainNav) {
  burgerButton.addEventListener("click", toggleMenu);
}

const navLinks = mainNav ? mainNav.querySelectorAll("a") : [];

navLinks.forEach(function (link) {
  link.addEventListener("click", closeMenu);
});

const modal = document.querySelector("#contactModal");
const modalCloseButton = document.querySelector("#modalCloseButton");
let lastFocusedElement;

function openModal(trigger) {
  lastFocusedElement = trigger;
  modal.classList.add("is-open");
  modal.querySelector(".modal__window").scrollTop = 0;
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");

  modalCloseButton.focus();
}

function closeModal() {
  if (lastFocusedElement) lastFocusedElement.focus();
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("no-scroll");
}

if (modal && modalCloseButton) {
  // Карточка сорта создаётся позже, поэтому слушаем клики на документе.
  document.addEventListener("click", (event) => {
    const trigger = event.target.closest(".openContacts");
    if (!trigger) return;
    event.preventDefault();
    openModal(trigger);
  });

  modalCloseButton.addEventListener("click", closeModal);

  const closeElements = modal.querySelectorAll("[data-modal-close]");
  closeElements.forEach(function (element) {
    element.addEventListener("click", closeModal);
  });

  document.addEventListener("keydown", function (event) {
    if (!modal.classList.contains("is-open")) return;
    if (event.key === "Escape") closeModal();
    if (event.key !== "Tab") return;

    const controls = modal.querySelectorAll("button:not(:disabled), a[href]");
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
}

// ИЗБРАННОЕ, КОРЗИНА И КАТАЛОГ
// Данные о сортах хранятся в data.js
// Читаем список ID из localStorage, удаляем повторы и устаревшие товары
function getSavedProducts(key) {
  let saved = [];
  try {
    saved = JSON.parse(localStorage.getItem(key)) || [];
  } catch (error) {
    saved = [];
  }
  if (!Array.isArray(saved)) saved = [];

  const result = [];
  saved.forEach(function (id) {
    const numberId = Number(id);
    const exists = products.some(function (product) {
      return product.id === numberId;
    });
    if (exists && !result.includes(numberId)) result.push(numberId);
  });

  if (JSON.stringify(saved) !== JSON.stringify(result)) {
    localStorage.setItem(key, JSON.stringify(result));
  }
  return result;
}

function getFavorites() {
  return getSavedProducts("favorites");
}

function getOrders() {
  return getSavedProducts("orders");
}

function updateFavoritesCounter() {
  const counter = document.querySelector("#favoritesCount");
  if (counter) counter.textContent = getFavorites().length;
}

function updateOrdersCounter() {
  const counter = document.querySelector("#ordersCount");
  if (counter) counter.textContent = getOrders().length;
}

function toggleFavorite(productId) {
  const favorites = getFavorites();
  const index = favorites.indexOf(productId);
  if (index === -1) favorites.push(productId);
  else favorites.splice(index, 1);
  localStorage.setItem("favorites", JSON.stringify(favorites));
  updateFavoritesCounter();
}

function toggleOrder(productId) {
  const orders = getOrders();
  const index = orders.indexOf(productId);
  if (index === -1) orders.push(productId);
  else orders.splice(index, 1);
  localStorage.setItem("orders", JSON.stringify(orders));
  updateOrdersCounter();
}

// Один шаблон карточки на всех трёх страницах с товарами
function createProductCard(product, heading = "h2") {
  const isFavorite = getFavorites().includes(product.id);
  const isInCart = getOrders().includes(product.id);
  const icon = isFavorite ? "images/Heart-filled.svg" : "images/Heart.svg";
  const orderText = isInCart ? "Убрать из корзины" : "В корзину";
  const orderClass = isInCart ? "button button--secondary" : "button";

  return `
    <article class="card" data-product-id="${product.id}">
      <div class="card__image-wrap">
        <img loading="lazy" decoding="async" width="540" height="670" src="images/preview/${product.id}.webp" alt="Сирень сорта ${product.name}" class="card__img">
        <button type="button" class="favorite-button ${isFavorite ? "is-favorite" : ""}"
          data-favorite-id="${product.id}" aria-pressed="${isFavorite}"
          aria-label="${isFavorite ? "Удалить из избранного" : "Добавить в избранное"}"
          data-tooltip="${isFavorite ? "Удалить из избранного" : "Добавить в избранное"}">
          <img src="${icon}" alt="">
        </button>
      </div>
      <div class="card__content">
        <${heading} class="card__title"><a class="card__detail-link" href="card.html?id=${product.id}">${product.name}</a></${heading}>
        <p class="card__description">Цвет: ${product.color}</p>
        <p class="card__description">Аромат: ${product.aroma}</p>
        <p class="card__description">Высота: ${product.height} см.</p>
        <p class="card__description">Ширина: ${product.width} см.</p>
        <p class="card__price">${product.price} ₽</p>
        <button class="${orderClass}" type="button" data-order-id="${product.id}"
          aria-pressed="${isInCart}" ${!product.isAvailable && !isInCart ? "disabled" : ""}>
          ${!product.isAvailable && !isInCart ? "Нет в наличии" : orderText}
        </button>
      </div>
    </article>`;
}

// Внутри одной группы подходит любое выбранное значение.
// Разные группы фильтров и поисковый запрос применяются одновременно.
const filters = document.getElementById("catalogFilters");
const searchInput = document.getElementById("searchInput");
const allColors = document.getElementById("allColors");
const resetFilters = document.getElementById("resetFilters");
const resultStatus = document.getElementById("resultStatus");

// Собираем значения отмеченных галочек одной группы.
function getSelected(name) {
  const values = [];
  for (const input of filters.querySelectorAll("input:checked")) {
    if (input.name === name) values.push(input.value);
  }
  return values;
}

function getHeightGroup(height) {
  if (height <= 200) return "Short";
  if (height <= 300) return "Medium";
  return "Tall";
}

function filterCatalog(items) {
  const query = searchInput.value.trim().toLowerCase();
  const colors = getSelected("color");
  const heights = getSelected("height");
  const aromas = getSelected("aroma");
  const result = [];

  for (const product of items) {
    const name = product.name.toLowerCase();
    const colorName = product.color.toLowerCase();
    const searchOK = name.includes(query) || colorName.includes(query);

    // Если группа пустая, она не ограничивает выбор.
    const height = getHeightGroup(Number(product.height));
    const heightOK = heights.length === 0 || heights.includes(height);
    const aromaOK = aromas.length === 0 || aromas.includes(product.aroma);

    // У сорта бывает несколько оттенков. Достаточно одного совпадения.
    let colorOK = colors.length === 0;
    for (const color of product.colorGroups) {
      if (colors.includes(color)) colorOK = true;
    }

    if (searchOK && colorOK && heightOK && aromaOK) result.push(product);
  }
  return result;
}

function clearChecks(selector) {
  for (const input of filters.querySelectorAll(selector)) {
    input.checked = false;
  }
}

if (filters) {
  searchInput.addEventListener("input", renderProducts);
  filters.addEventListener("change", renderProducts);
  resetFilters.addEventListener("click", function () {
    clearChecks("input");
    renderProducts();
    filters.querySelector("input").focus({ preventScroll: true });
  });
  allColors.onclick = function () {
    clearChecks('input[name="color"]');
    renderProducts();
  };
}

function renderProducts() {
  const grid = document.querySelector("#productsGrid");
  if (!grid) return; // На главной странице каталога нет

  const isFavoritesPage = document.querySelector("#favorites") !== null;
  const isOrdersPage = document.querySelector("#orders") !== null;
  let visibleProducts = products;

  if (isFavoritesPage) {
    const favorites = getFavorites();
    visibleProducts = products.filter(function (product) {
      return favorites.includes(product.id);
    });
  } else if (isOrdersPage) {
    const orders = getOrders();
    visibleProducts = products.filter(function (product) {
      return orders.includes(product.id);
    });
  } else if (filters) {
    visibleProducts = filterCatalog(products);
    resultStatus.innerHTML =
      "Найдено сортов <strong>" + visibleProducts.length + "</strong>";
    // «Все цвета» снимает только ограничение по оттенку.
    allColors.setAttribute(
      "aria-pressed",
      String(getSelected("color").length === 0),
    );
    resetFilters.disabled = !filters.querySelector("input:checked");
  }

  if (isOrdersPage) {
    document.getElementById("beginRequest").hidden = !visibleProducts.length;
  }
  if (visibleProducts.length === 0) {
    if (isFavoritesPage) {
      grid.innerHTML =
        '<p class="no-results">Пока ничего нет в избранном. <a href="catalog.html">Перейдите в каталог</a></p>';
    } else if (isOrdersPage) {
      grid.innerHTML =
        '<p class="no-results">В корзине пока ничего нет. <a href="catalog.html">Перейдите в каталог</a></p>';
    } else {
      grid.innerHTML = `
        <div class="no-results">
          <p>Таких сортов нет. Измените запрос или снимите часть фильтров.</p>
          <button type="button" class="button" id="clearCatalog">Сбросить поиск и фильтры</button>
        </div>`;
      document
        .getElementById("clearCatalog")
        .addEventListener("click", function () {
          clearChecks("input");
          searchInput.value = "";
          renderProducts();
          searchInput.focus();
        });
    }
    return;
  }

  grid.innerHTML = visibleProducts
    .map((product) => createProductCard(product))
    .join("");

  bindCards(grid, isFavoritesPage, isOrdersPage);
}

function bindCards(grid, isFavoritesPage = false, isOrdersPage = false) {
  // Сердечки
  grid.querySelectorAll("[data-favorite-id]").forEach(function (button) {
    button.addEventListener("click", function () {
      const id = Number(button.dataset.favoriteId);
      toggleFavorite(id);
      if (isFavoritesPage) {
        renderProducts(); // Удалённая карточка пропадает со страницы избранного
      } else {
        const selected = getFavorites().includes(id);
        button.classList.toggle("is-favorite", selected);
        button.setAttribute("aria-pressed", String(selected));
        button.setAttribute(
          "aria-label",
          selected ? "Удалить из избранного" : "Добавить в избранное",
        );
        button.setAttribute(
          "data-tooltip",
          selected ? "Удалить из избранного" : "Добавить в избранное",
        );
        button.querySelector("img").src = selected
          ? "images/Heart-filled.svg"
          : "images/Heart.svg";
      }
    });
  });

  // Кнопки корзины
  grid.querySelectorAll("[data-order-id]").forEach(function (button) {
    button.addEventListener("click", function () {
      const id = Number(button.dataset.orderId);
      toggleOrder(id);
      if (isOrdersPage) {
        renderProducts(); // Удалённый товар пропадает из корзины
      } else {
        const selected = getOrders().includes(id);
        button.textContent = selected ? "Убрать из корзины" : "В корзину";
        button.classList.toggle("button--secondary", selected);
        button.setAttribute("aria-pressed", String(selected));
      }
    });
  });
}

renderProducts();
updateFavoritesCounter();
updateOrdersCounter();

// Страница одного сорта: номер берём из адреса, данные — из data.js
function renderProductDetail() {
  const detail = document.querySelector("#productDetailsContent");
  if (!detail) return; // На остальных страницах такого блока нет

  const title = document.querySelector("#productTitle");
  const id = Number(new URLSearchParams(window.location.search).get("id"));
  const product = products.find(function (item) {
    return item.id === id;
  });

  if (!product) {
    title.textContent = "Сорт не найден";
    document.title = "Сорт не найден — Сирень";
    detail.innerHTML =
      '<p>Возможно, ссылка устарела. <a href="catalog.html">Вернуться в каталог</a></p>';
    document.querySelector(".tabs-section").hidden = true;
    return;
  }

  // Загружаем главное фото, пока собирается галерея.
  const preload = document.createElement("link");
  preload.rel = "preload";
  preload.as = "image";
  preload.href = "images/preview/" + product.id + ".webp";
  preload.fetchPriority = "high";
  document.head.append(preload);

  document.querySelector("#description p").textContent =
    `Сирень «${product.name}». Цвет — ${product.color}, аромат — ${product.aroma}.`;
  document.querySelector("#spec ul").innerHTML = `
    <li>Высота: ${product.height} см</li>
    <li>Ширина: ${product.width} см</li>
    <li>Аромат: ${product.aroma}</li>`;

  document.title = product.name + " — Сирень";
  title.textContent = product.name;
  const isFavorite = getFavorites().includes(product.id);
  const isInCart = getOrders().includes(product.id);

  detail.innerHTML = `
    <div class="product-detail">
      <div class="pic-gallery"></div>
      <div class="product-detail__info">
        <p>Цвет: ${product.color}</p>
        <p>Аромат: ${product.aroma}</p>
        <p>Высота: ${product.height} см.</p>
        <p>Ширина: ${product.width} см.</p>
        <p class="product-detail__price">${product.price} ₽</p>
        <p>${product.isAvailable ? "В наличии" : "Нет в наличии"}</p>
        <div class="product-detail__actions">
          <button type="button" class="button ${isInCart ? "button--secondary" : ""}" id="detailOrder"
            aria-pressed="${isInCart}" ${!product.isAvailable && !isInCart ? "disabled" : ""}>
            ${!product.isAvailable && !isInCart ? "Нет в наличии" : isInCart ? "Убрать из корзины" : "В корзину"}
          </button>
          <button type="button" class="button button--secondary" id="beginRequest" data-sort="${product.id}" aria-haspopup="dialog" aria-controls="request">Связаться с питомником</button>
        </div>
      </div>
    </div>`;

  const similar = document.querySelector("#similar");
  const row = similar.querySelector(".similar-row");
  // Берём первые два других сорта с общим оттенком.
  const matches = [];
  for (const item of products) {
    if (item.id === product.id) continue;
    for (const color of item.colorGroups) {
      if (product.colorGroups.includes(color)) {
        matches.push(item);
        break;
      }
    }
    if (matches.length === 2) break;
  }
  let cards = "";
  for (const match of matches) {
    cards += createProductCard(match, "h3");
  }
  row.innerHTML =
    cards +
    `<a href="catalog.html" class="view-all">
        <span class="view-all__arrow" aria-hidden="true">
          <img src="images/catalog-arrow.svg" width="40" height="40" alt="" />
        </span>
        Посмотреть все
        <span class="view-all__hint">Перейти в каталог</span>
      </a>`;
  bindCards(row);
  similar.hidden = matches.length === 0;
  mountGallery(detail.querySelector(".pic-gallery"), product);
  const favoriteButton = document.createElement("button");
  favoriteButton.type = "button";
  favoriteButton.id = "detailFavorite";
  favoriteButton.className = "favorite-button";
  favoriteButton.innerHTML = '<img alt="">';
  detail.querySelector(".pic-gallery").append(favoriteButton);
  function paintFavorite(selected) {
    const label = selected ? "Удалить из избранного" : "Добавить в избранное";
    favoriteButton.setAttribute("aria-label", label);
    favoriteButton.dataset.tooltip = label;
    favoriteButton.setAttribute("aria-pressed", String(selected));
    favoriteButton.classList.toggle("is-favorite", selected);
    favoriteButton.querySelector("img").src = selected
      ? "images/Heart-filled.svg"
      : "images/Heart.svg";
  }
  paintFavorite(isFavorite);
  favoriteButton.addEventListener("click", function () {
    toggleFavorite(product.id);
    paintFavorite(getFavorites().includes(product.id));
  });

  const orderButton = document.querySelector("#detailOrder");
  orderButton.addEventListener("click", function () {
    toggleOrder(product.id);
    const selected = getOrders().includes(product.id);
    orderButton.textContent = selected ? "Убрать из корзины" : "В корзину";
    orderButton.classList.toggle("button--secondary", selected);
    orderButton.setAttribute("aria-pressed", String(selected));
  });
}

renderProductDetail();

function smoothScroll() {
  const anchorLinks = document.querySelectorAll('a[href^="#"]');

  anchorLinks.forEach(function (link) {
    link.addEventListener("click", function (event) {
      const href = link.getAttribute("href");

      if (href === "#") {
        return;
      }

      const targetSection = document.querySelector(href);

      if (targetSection) {
        event.preventDefault();

        targetSection.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    });
  });
}

smoothScroll();

function initAccordion() {
  const accordionHeaders = document.querySelectorAll(".accordion-header");

  accordionHeaders.forEach(function (header) {
    header.addEventListener("click", function () {
      const item = header.parentElement;
      const isOpen = item.classList.contains("is-open");

      document
        .querySelectorAll(".accordion-item")
        .forEach(function (otherItem) {
          otherItem.classList.remove("is-open");
          otherItem
            .querySelector(".accordion-header")
            .setAttribute("aria-expanded", "false");
        });

      if (!isOpen) {
        item.classList.add("is-open");
        header.setAttribute("aria-expanded", "true");
      }
    });
  });
}

initAccordion();

function initScrollToTop() {
  const scrollToTopButton = document.querySelector("#scrollToTop");

  if (!scrollToTopButton) {
    return;
  }

  window.addEventListener("scroll", function () {
    if (window.scrollY > 300) {
      scrollToTopButton.classList.add("is-visible");
    } else {
      scrollToTopButton.classList.remove("is-visible");
    }
  });

  scrollToTopButton.addEventListener("click", function () {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  });
}

initScrollToTop();

function initScrollProgress() {
  const progressBar = document.querySelector("#scrollProgress");

  if (!progressBar) {
    return;
  }

  window.addEventListener("scroll", function () {
    const scrolled = window.scrollY;

    const totalHeight =
      document.documentElement.scrollHeight - window.innerHeight;

    const progress = (scrolled / totalHeight) * 100;

    progressBar.style.width = progress + "%";
  });
}

initScrollProgress();

function initTabs() {
  const tabs = Array.from(document.querySelectorAll(".tab-button"));

  function selectTab(selected) {
    tabs.forEach((tab) => {
      const active = tab === selected;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      const panel = document.getElementById(tab.dataset.tab);
      panel.hidden = !active;
      panel.classList.toggle("is-active", active);
    });
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectTab(tab));
    tab.addEventListener("keydown", (event) => {
      const positions = {
        ArrowRight: (index + 1) % tabs.length,
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      };
      const next = tabs[positions[event.key]];
      if (!next) return;
      event.preventDefault();
      selectTab(next);
      next.focus();
    });
  });
}

initTabs();

const reviewsList = document.getElementById("reviews-list");

const reviewTemplate = document
  .querySelector("#review")
  ?.content.querySelector(".review");

// Функция отрисовки отзывов
function renderReviews(reviews) {
  if (!reviewsList) return;

  const reviewFragment = document.createDocumentFragment();

  reviews.forEach((item) => {
    const review = reviewTemplate.cloneNode(true);

    const img = review.querySelector(".review-img");
    const author = review.querySelector(".review-author");
    const text = review.querySelector(".review-text");
    const date = review.querySelector(".review-date");

    // Устанавливаем картинку-заглушку
    img.src = "images/cat-placeholder.svg";
    img.alt = item.author;

    // Заполняем отзыв
    author.textContent = item.author;
    text.textContent = item.text;
    date.textContent = item.date;

    reviewFragment.appendChild(review);
  });

  reviewsList.appendChild(reviewFragment);
}

// Функция загрузки фотографий
async function fetchCats() {
  try {
    const response = await fetch(
      `https://api.thecatapi.com/v1/images/search?limit=${reviews.length}`,
    );

    if (!response.ok) {
      throw new Error("Ошибка загрузки фотографий");
    }

    const cats = await response.json();

    const images = reviewsList.querySelectorAll(".review-img");

    cats.forEach((cat, index) => {
      const img = images[index];
      if (!img || !cat.url) return;

      // Если фотография не загрузилась, возвращаем заглушку
      img.onerror = () => {
        img.onerror = null;
        img.src = "images/cat-placeholder.svg";
      };

      img.src = cat.url;
    });
  } catch (error) {
    console.warn("Для отзывов используются картинки-заглушки.", error);
  }
}

// На других страницах нет списка отзывов и не нужны запросы к API.
if (reviewsList && reviewTemplate) {
  renderReviews(reviews);
  fetchCats();
}

// Подсказка связана с полем через data-error-for и aria-describedby.
function showFieldError(input, message) {
  input.classList.add("input-error");
  input.setAttribute("aria-invalid", "true");
  document.querySelector('[data-error-for="' + input.id + '"]').textContent =
    message;
}

function clearFieldError(input) {
  input.classList.remove("input-error");
  input.removeAttribute("aria-invalid");
  document.querySelector('[data-error-for="' + input.id + '"]').textContent =
    "";
}

// В карточке показываем один сорт, в корзине — все выбранные сорта и сумму.
function showRequestItems(ids) {
  const list = document.querySelector("#requestItems");
  const total = document.querySelector("#requestTotal");
  list.replaceChildren();
  let sum = 0;
  for (const product of products) {
    if (!ids.includes(product.id)) continue;
    const item = document.createElement("li");
    item.textContent = product.name;
    if (total) {
      item.textContent += " · " + product.price + " ₽";
      sum += Number(product.price);
    }
    list.appendChild(item);
  }
  if (total) total.textContent = "Итого: " + sum + " ₽";
}

function initContactForm() {
  const form = document.querySelector("#requestForm");
  const openButton = document.querySelector("#beginRequest");
  if (!form || !openButton) return;

  const dialog = document.querySelector("#request");
  const title = document.querySelector("#requestTitle");
  const initialTitle = title.textContent;
  const success = document.querySelector("#requestSuccess");
  const saveError = document.querySelector("#saveError");
  const nameInput = form.querySelector("#requestName");
  const emailInput = form.querySelector("#requestEmail");
  const phoneInput = form.querySelector("#requestPhone");
  const messageInput = form.querySelector("#message");
  let ids = [];

  function changeMethod() {
    const byPhone = form.querySelector('[value="phone"]').checked;
    document.querySelector("#byPhone").hidden = !byPhone;
    document.querySelector("#byEmail").hidden = byPhone;
    phoneInput.disabled = !byPhone;
    phoneInput.required = byPhone;
    emailInput.disabled = byPhone;
    clearFieldError(emailInput);
    clearFieldError(phoneInput);
  }

  form.querySelectorAll('[name="method"]').forEach(function (radio) {
    radio.addEventListener("change", changeMethod);
  });

  form.addEventListener("input", function (event) {
    if (event.target.type !== "radio") clearFieldError(event.target);
  });

  openButton.addEventListener("click", function () {
    if (messageInput) {
      ids = [Number(openButton.dataset.sort)];
      const sort = document.querySelector("#productTitle").textContent;
      messageInput.value =
        "Здравствуйте! Меня интересует сирень «" + sort + "». ";
      clearFieldError(messageInput);
    } else {
      ids = getOrders();
    }
    if (!ids.length) return;
    showRequestItems(ids);
    clearFieldError(nameInput);
    changeMethod();
    saveError.textContent = "";
    title.textContent = initialTitle;
    dialog.classList.remove("complete");
    success.hidden = true;
    form.hidden = false;
    dialog.showModal();
    document.body.classList.add("no-scroll");
    title.focus();
    dialog.scrollTop = 0;
  });

  dialog.querySelector(".request-close").addEventListener("click", function () {
    dialog.close();
  });
  dialog.addEventListener("close", function () {
    document.body.classList.remove("no-scroll");
    document.querySelector("#requestDetails").textContent = "";
    if (openButton.hidden) document.querySelector(".no-results a").focus();
    else openButton.focus();
  });

  // Проверяем только активные поля и показываем ошибки под ними.
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    let isValid = true;
    clearFieldError(nameInput);
    clearFieldError(phoneInput);
    clearFieldError(emailInput);
    if (messageInput) clearFieldError(messageInput);

    if (nameInput.value.trim().length < 2) {
      showFieldError(nameInput, "Введите имя из двух или более символов.");
      isValid = false;
    }
    if (!emailInput.disabled && !emailInput.validity.valid) {
      showFieldError(emailInput, "Введите почту в формате anna@example.com.");
      isValid = false;
    }
    const digits = phoneInput.value.replace(/\D/g, "");
    if (
      !phoneInput.disabled &&
      (!phoneInput.validity.valid || digits.length < 10 || digits.length > 15)
    ) {
      showFieldError(phoneInput, "Введите от 10 до 15 цифр номера телефона.");
      isValid = false;
    }
    if (messageInput && messageInput.value.trim().length < 10) {
      showFieldError(messageInput, "Введите вопрос длиной от 10 символов.");
      isValid = false;
    }
    if (!isValid) {
      form.querySelector(".input-error").focus();
      return;
    }

    const formData = {
      name: nameInput.value.trim(),
      method: form.elements.method.value,
      contact: phoneInput.disabled
        ? emailInput.value.trim()
        : phoneInput.value.trim(),
      message: messageInput ? messageInput.value.trim() : "",
      items: ids,
      timestamp: new Date().toISOString(),
    };

    // Пока сохраняем данные только в браузере.
    try {
      const savedMessages = JSON.parse(
        localStorage.getItem("contactMessages") || "[]",
      );
      savedMessages.push(formData);
      localStorage.setItem("contactMessages", JSON.stringify(savedMessages));
    } catch (error) {
      saveError.textContent =
        "Не удалось сохранить данные. Проверьте настройки браузера.";
      return;
    }

    if (messageInput) {
      title.textContent =
        "Обращение отправлено. Свяжемся с Вами в ближайшее время.";
    } else {
      title.textContent = "Заявка отправлена. Свяжемся с Вами в ближайшее время.";
      const remaining = getOrders().filter(function (id) {
        return !ids.includes(id);
      });
      localStorage.setItem("orders", JSON.stringify(remaining));
      updateOrdersCounter();
      renderProducts();
    }
    document.querySelector("#requestDetails").textContent =
      formData.name + " · " + formData.contact;
    form.reset();
    form.hidden = true;
    success.hidden = false;
    dialog.classList.add("complete");
    title.focus();
    dialog.scrollTop = 0;
  });
}

initContactForm();

// Миниатюры переключают кадр. Главное фото открывает тот же кадр в диалоге.
function mountGallery(root, product) {
  const key = product.image.split("/").pop().split(".")[0];
  const photos = [
    product.image,
    ...["bush", "macro", "pot"].map(
      (view) => "images/gallery/" + key + "-" + view + ".webp",
    ),
  ];
  const labels = ["Основное", "Куст", "Соцветие", "Саженец"];
  // У миниатюры, фотографии на странице и оригинала одно имя файла.
  const files = photos.map((src) => src.split("/").pop());
  const thumbs = files
    .map(
      (file, i) => `
    <button type="button" class="pic-choice" aria-label="Показать фото. ${labels[i]}" data-index="${i}" aria-haspopup="dialog">
      <img width="104" height="104" alt="" src="images/thumbs/${file}" fetchpriority="low">
    </button>`,
    )
    .join("");

  root.innerHTML = `
    <div class="pic-row" role="group" aria-label="Фотографии сорта">${thumbs}</div>
    <button type="button" class="pic-open" aria-haspopup="dialog">
      <img class="product-detail__image" fetchpriority="high" alt=""><span>Увеличить</span>
    </button>
    <dialog class="pic-dialog" aria-labelledby="pic-title" aria-describedby="pic-caption">
      <div class="pic-top">
        <strong id="pic-title"></strong>
        <button type="button" aria-label="Закрыть" autofocus><img class="ui-icon" src="images/close.svg" width="24" height="24" alt="" /></button>
      </div>
      <img class="pic-large" alt="">
      <div class="pic-nav">
        <button type="button" aria-label="Предыдущее фото"><img class="ui-icon" src="images/chevron-left.svg" width="24" height="24" alt="" /></button>
        <strong id="pic-caption" aria-live="polite" aria-atomic="true"></strong>
        <button type="button" aria-label="Следующее фото"><img class="ui-icon" src="images/chevron-right.svg" width="24" height="24" alt="" /></button>
      </div>
    </dialog>`;

  const modal = root.querySelector(".pic-dialog");
  const opener = root.querySelector(".pic-open");
  const buttons = root.querySelectorAll(".pic-choice");
  const caption = root.querySelector("#pic-caption");
  modal.querySelector("#pic-title").textContent = product.name;
  let current = 0;
  let trigger = opener;
  const preview = opener.querySelector("img");
  const enlarged = modal.querySelector(".pic-large");

  // Полный размер нужен только в открытой галерее.
  function loadOriginal() {
    enlarged.src = photos[current];
    enlarged.alt = preview.alt;
  }

  function show(index) {
    current = (index + photos.length) % photos.length;
    const label = product.name + " · " + labels[current];
    const file = current === 0 ? product.id + ".webp" : files[current];
    preview.src = "images/preview/" + file;
    preview.alt = label;
    if (modal.open) loadOriginal();
    opener.classList.toggle("is-portrait", current !== 0);
    opener.setAttribute("aria-label", "Увеличить фото. " + label);
    caption.textContent =
      current + 1 + " / " + photos.length + "  ·  " + labels[current];
    buttons.forEach((button, i) => {
      button.setAttribute("aria-pressed", String(i === current));
      button.setAttribute(
        "aria-label",
        (i === current ? "Увеличить" : "Показать") + " фото. " + labels[i],
      );
      if (i === current) button.setAttribute("aria-haspopup", "dialog");
      else button.removeAttribute("aria-haspopup");
    });
  }

  function openPhoto(button) {
    trigger = button;
    loadOriginal();
    modal.showModal();
  }
  buttons.forEach((button, i) => {
    button.onclick = () => (i === current ? openPhoto(button) : show(i));
  });
  opener.onclick = () => openPhoto(opener);
  modal.querySelector(".pic-top button").onclick = () => modal.close();
  modal.querySelector(".pic-nav button:first-child").onclick = () =>
    show(current - 1);
  modal.querySelector(".pic-nav button:last-child").onclick = () =>
    show(current + 1);
  modal.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      show(current + (event.key === "ArrowLeft" ? -1 : 1));
    }
  });
  modal.addEventListener("click", (event) => {
    const rect = modal.getBoundingClientRect();
    if (
      event.target === modal &&
      (event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom)
    )
      modal.close();
  });
  modal.addEventListener("close", () => trigger.focus({ preventScroll: true }));
  show(0);
}

// Слайдер на главной. Адрес фото и название указаны у каждой точки в HTML.
const slider = document.querySelector("#slider");
if (slider) {
  const photo = slider.querySelector(".hero-photo");
  const firstPhotoSet = photo.srcset;
  const dots = slider.querySelectorAll(".slider-btn");
  const title = slider.querySelector("h1");
  const subtitle = slider.querySelector(".slider-subtitle");
  const status = slider.querySelector(".slide-state");
  const firstTitle = title.innerHTML;
  const firstSubtitle = subtitle.textContent;
  let current = 0;

  function showSlide(index) {
    // С последнего слайда переходим на первый и наоборот.
    if (index >= dots.length) index = 0;
    if (index < 0) index = dots.length - 1;

    dots[current].setAttribute("aria-pressed", "false");
    current = index;
    const dot = dots[current];
    dot.setAttribute("aria-pressed", "true");
    photo.srcset = current === 0 ? firstPhotoSet : "";
    photo.src = dot.dataset.photo;
    photo.alt = dot.dataset.alt;
    photo.classList.toggle("seedling", dot.hasAttribute("data-seedling"));
    status.textContent = current + 1 + " из " + dots.length + ". " + photo.alt;

    if (current === 0) {
      title.innerHTML = firstTitle;
      subtitle.textContent = firstSubtitle;
    } else {
      title.innerHTML = "Заголовок<br>слайда";
      subtitle.textContent = "Краткое описание";
    }
  }

  slider.querySelector(".prev").onclick = function () {
    showSlide(current - 1);
  };
  slider.querySelector(".next").onclick = function () {
    showSlide(current + 1);
  };

  for (let i = 0; i < dots.length; i++) {
    dots[i].onclick = function () {
      showSlide(i);
    };
  }

  slider.onkeydown = function (event) {
    if (event.key === "ArrowLeft") showSlide(current - 1);
    else if (event.key === "ArrowRight") showSlide(current + 1);
    else return;

    event.preventDefault();
    dots[current].focus();
  };
}

// Загружаем карту и фон за 300 пикселей до появления блока на экране.
const mapFrame = document.querySelector(".map__container iframe");
if (mapFrame) {
  function loadMap() {
    mapFrame.parentElement.classList.add("is-near");
    mapFrame.src = mapFrame.dataset.src;
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      function (entries) {
        if (entries[0].isIntersecting) {
          loadMap();
          observer.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    observer.observe(mapFrame);
  } else {
    loadMap();
  }
}
