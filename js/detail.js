"use strict";

// 글레이즈 틴트 색상 선택과 주문
// 색상별 수량과 합계를 관리하고 공통 장바구니 및 구매 이벤트에 전달합니다.
function initGlazeTintDetail() {
  const form = document.querySelector(".detail-order");
  if (!form) return;
  const select = form.querySelector("select");
  const list = form.querySelector(".detail-selected");
  const status = form.querySelector(".detail-order-status");
  const total = form.querySelector("output");
  const count = form.querySelector(".detail-total-count");
  const swatches = [...form.querySelectorAll("[data-shade]")];
  const selections = new Map();
  const price = 10900;
  const colors = {
    plu: { label: "01 PLU 플루", image: "main_image/02_1.PLU.jpg" },
    mouvy: { label: "02 MOUVY 모비", image: "main_image/02_2.MOV.jpg" },
    berrit: { label: "03 BERRIT 베릿", image: "main_image/02_3.BERRY.jpg" },
    rozy: { label: "04 ROZY 로지", image: "main_image/02_4.ROSY.jpg" },
    peony: { label: "05 PEONY 피오니", image: "main_image/02_5.PIONY.jpg" }
  };

  // 원 단위 금액을 표시합니다.
  function formatPrice(amount) {
    return `${amount.toLocaleString("ko-KR")}원`;
  }

  // 선택한 수량을 1개부터 99개 사이의 정수로 제한합니다.
  function clampQuantity(value) {
    return Math.max(1, Math.min(99, Math.trunc(Number(value)) || 1));
  }

  // 수량과 합계를 갱신하며 변경 내용만 상태 영역으로 안내합니다.
  function updateTotals(message = "") {
    const quantity = [...selections.values()].reduce((sum, value) => sum + value, 0);
    total.textContent = formatPrice(price * quantity);
    count.textContent = `(${quantity}개)`;
    status.textContent = message;
  }

  // 선택한 색상의 수량 조절 행을 만듭니다.
  function createRow(key) {
    const color = colors[key];
    const row = document.createElement("li");
    row.dataset.selectedShade = key;
    row.innerHTML = `<p class="detail-selected-name">${color.label}</p>
      <button class="detail-remove" type="button" data-remove aria-label="${color.label} 삭제">×</button>
      <div class="detail-quantity">
        <button type="button" data-quantity="-1" aria-label="${color.label} 수량 줄이기">−</button>
        <input type="number" value="1" min="1" max="99" step="1" inputmode="numeric" aria-label="${color.label} 수량">
        <button type="button" data-quantity="1" aria-label="${color.label} 수량 늘리기">+</button>
      </div><strong class="detail-line-total">${formatPrice(price)}</strong>`;
    list.append(row);
  }

  // 새 색상을 선택하면 한 번만 추가하고 선택한 스와치를 표시합니다.
  function selectShade(key, announce = true) {
    if (!Object.hasOwn(colors, key)) return;
    select.value = key;
    if (!selections.has(key)) {
      selections.set(key, 1);
      createRow(key);
    }
    swatches.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.shade === key)));
    select.removeAttribute("aria-invalid");
    updateTotals(announce ? `${colors[key].label} 선택` : "");
  }

  // 색상 버튼 또는 선택 상자에서 고른 컬러를 반영합니다.
  function handleColorChange(event) {
    selectShade(event.currentTarget.value);
  }

  // 스와치의 색상을 선택합니다.
  function handleSwatchClick(event) {
    selectShade(event.currentTarget.dataset.shade);
  }

  // 선택 상품의 수량과 행별 금액을 함께 갱신합니다.
  function updateQuantity(row, value) {
    const key = row.dataset.selectedShade;
    const quantity = clampQuantity(value);
    selections.set(key, quantity);
    row.querySelector("input").value = quantity;
    row.querySelector(".detail-line-total").textContent = formatPrice(price * quantity);
    updateTotals(`${colors[key].label} ${quantity}개, 총 ${total.textContent}`);
  }

  // 수량 버튼과 삭제 버튼을 처리하고 삭제 뒤 초점을 복원합니다.
  function handleSelectionClick(event) {
    const button = event.target.closest("button");
    const row = button?.closest("[data-selected-shade]");
    if (!row) return;
    const key = row.dataset.selectedShade;
    if (button.hasAttribute("data-remove")) {
      selections.delete(key);
      row.remove();
      if (select.value === key) {
        select.value = "";
        swatches.forEach((swatch) => swatch.setAttribute("aria-pressed", "false"));
      }
      updateTotals(`${colors[key].label} 삭제`);
      select.focus({ preventScroll: true });
    } else {
      updateQuantity(row, selections.get(key) + Number(button.dataset.quantity));
    }
  }

  // 직접 입력한 수량도 같은 범위와 금액 계산을 적용합니다.
  function handleQuantityChange(event) {
    const input = event.target.closest("input");
    if (input) updateQuantity(input.closest("[data-selected-shade]"), input.value);
  }

  // 주문 전 필수 색상 선택을 확인하고 미선택 시 선택 상자에 초점을 줍니다.
  function validateSelection() {
    if (selections.size) return true;
    status.textContent = "색상을 선택해 주세요.";
    select.setAttribute("aria-invalid", "true");
    select.focus();
    return false;
  }

  // 선택한 상품과 수량을 공통 장바구니에 전달합니다.
  function addToCart() {
    if (!validateSelection()) return false;
    selections.forEach((quantity, key) => {
      const color = colors[key];
      document.dispatchEvent(new CustomEvent("plumky:add-product-to-cart", {
        detail: { product: { name: `플러미 글레이즈 틴트 ${color.label}`, image: color.image, price }, quantity }
      }));
    });
    return true;
  }

  // 기존 헤더 버튼으로 공통 장바구니를 엽니다.
  function openCart() {
    document.querySelector('.common-header-tools [data-common-header-dialog="common-header-cart"]').click();
  }

  // 장바구니에 담고 공통 구매 화면을 표시합니다.
  function handleCartClick() {
    if (addToCart()) openCart();
  }

  // 구매하기를 누르면 선택 상품을 담아 기존 결제 이벤트를 실행합니다.
  function handleBuy(event) {
    event.preventDefault();
    if (!addToCart()) return;
    openCart();
    document.querySelector(".shopping-bag-buy")?.click();
  }

  // 관심상품을 저장하고 버튼의 선택 상태를 표시합니다.
  function handleWish() {
    const selected = wish.getAttribute("aria-pressed") !== "true";
    wish.setAttribute("aria-pressed", String(selected));
    wish.querySelector("span").textContent = selected ? "♥" : "♡";
    try { localStorage.setItem("plumky-glaze-wish", String(selected)); } catch { /* 현재 화면의 상태를 유지합니다. */ }
    status.textContent = selected ? "관심상품에 추가했습니다." : "관심상품에서 삭제했습니다.";
  }

  const wish = form.querySelector(".detail-wish");
  try {
    const saved = localStorage.getItem("plumky-glaze-wish") === "true";
    wish.setAttribute("aria-pressed", String(saved));
    wish.querySelector("span").textContent = saved ? "♥" : "♡";
  } catch { /* 저장소를 사용할 수 없어도 색상 선택을 계속합니다. */ }
  swatches.forEach((button) => button.addEventListener("click", handleSwatchClick));
  select.addEventListener("change", handleColorChange);
  list.addEventListener("click", handleSelectionClick);
  list.addEventListener("change", handleQuantityChange);
  form.querySelector("[data-detail-cart]").addEventListener("click", handleCartClick);
  form.addEventListener("submit", handleBuy);
  wish.addEventListener("click", handleWish);
  const initialShade = new URLSearchParams(window.location.search).get("shade");
  if (Object.hasOwn(colors, initialShade)) selectShade(initialShade, false);
}

initGlazeTintDetail();

// 글레이즈 텍스처 영상
// 화면에 들어온 영상만 불러오고 모션 줄이기 설정 및 사용자의 재생 선택을 존중합니다.
function initDetailTextureVideo() {
  const video = document.querySelector("[data-detail-video]");
  const toggle = document.querySelector("[data-video-toggle]");
  if (!video || !toggle) return;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let inView = false;
  let userPaused = false;
  let userStarted = false;

  // 재생 여부에 맞춰 영상 버튼과 접근성 상태를 갱신합니다.
  function updateToggle() {
    const playing = !video.paused;
    toggle.textContent = playing ? "일시정지" : "재생";
    toggle.setAttribute("aria-pressed", String(playing));
    toggle.setAttribute("aria-label", `립 발색 영상 ${playing ? "일시정지" : "재생"}`);
  }

  // 화면 밖이거나 정지 상태이면 멈추고 허용된 경우 음소거 재생합니다.
  function updatePlayback() {
    if (!inView || document.hidden || userPaused || (reducedMotion.matches && !userStarted)) {
      video.pause();
    } else {
      video.muted = true;
      video.play().catch(updateToggle);
    }
  }

  // 영상의 화면 진입과 이탈을 반영합니다.
  function handleVisibility(entries) {
    inView = entries[0].isIntersecting;
    updatePlayback();
  }

  // 사용자가 직접 영상을 재생하거나 일시정지합니다.
  function handleToggle() {
    userPaused = !video.paused;
    userStarted = !userPaused;
    updatePlayback();
  }

  // 재생 가능한 첫 프레임이 준비되면 시안의 정지 이미지를 영상으로 전환합니다.
  function showVideo() {
    video.classList.add("is-ready");
  }

  if ("IntersectionObserver" in window) new IntersectionObserver(handleVisibility, { threshold: 0.1 }).observe(video);
  else inView = true;
  toggle.addEventListener("click", handleToggle);
  video.addEventListener("loadeddata", showVideo);
  video.addEventListener("play", updateToggle);
  video.addEventListener("pause", updateToggle);
  reducedMotion.addEventListener("change", updatePlayback);
  document.addEventListener("visibilitychange", updatePlayback);
  updatePlayback();
}

initDetailTextureVideo();
