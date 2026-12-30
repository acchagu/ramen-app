const TYPES = ["醤油","味噌","塩","とんこつ","辛味噌","つけ麺","家系","その他"];
let selectedType = "";
let selectedStars = 0;
let selectedRice = "なし";
let selectedRiceCoupon = "なし";
let editingRecordId = null;

function setTodayAsDefault() {
  const input = document.getElementById("eatenDate");
  if (!input.value) {
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    input.value = local.toISOString().slice(0, 10);
  }
}

const typeButtons = document.getElementById("typeButtons");
const otherType = document.getElementById("otherType");
const starPicker = document.getElementById("starPicker");
const riceButtons = document.getElementById("riceButtons");
const riceCouponButtons = document.getElementById("riceCouponButtons");
const form = document.getElementById("ramenForm");

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function buildChoiceButtons(container, choices, currentValue, onSelect) {
  container.innerHTML = "";
  choices.forEach(choice => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "choice-btn" + (choice === currentValue ? " selected" : "");
    btn.textContent = choice;
    btn.onclick = () => {
      [...container.children].forEach(b => b.classList.remove("selected"));
      btn.classList.add("selected");
      onSelect(choice);
    };
    container.appendChild(btn);
  });
}

function buildRiceButtons() {
  buildChoiceButtons(riceButtons, ["大","中","小","なし"], selectedRice, value => {
    selectedRice = value;
    if (value === "なし") {
      document.getElementById("ricePrice").value = 0;
      selectedRiceCoupon = "なし";
      buildRiceCouponButtons();
    }
    calculateTotal();
  });
}

function buildRiceCouponButtons() {
  buildChoiceButtons(riceCouponButtons, ["あり","なし"], selectedRiceCoupon, value => {
    selectedRiceCoupon = value;
  });
}



let sideMenuCounter = 0;

function createSideMenuItem(data = {}) {
  sideMenuCounter++;
  const item = document.createElement("div");
  item.className = "side-menu-item";
  item.dataset.id = sideMenuCounter;

  const couponValue = data.coupon || "なし";

  item.innerHTML = `
    <div class="topping-item-header">
      <span class="side-menu-number">サイドメニュー ${document.querySelectorAll(".side-menu-item").length + 1}</span>
      <button type="button" class="remove-topping-btn">削除</button>
    </div>

    <label>メニュー名
      <input class="side-menu-name" type="text" placeholder="例：餃子、唐揚げ、チャーシュー丼" value="${escapeHtml(data.name || "")}" />
    </label>

    <label>値段
      <div class="price-wrap">
        <input class="side-menu-price" type="number" min="0" step="1" value="${Number(data.price || 0)}" placeholder="0" />
        <span>円</span>
      </div>
    </label>

    <div class="field">
      <span class="field-title">クーポン</span>
      <div class="choice-grid two side-menu-coupon-buttons">
        <button type="button" class="choice-btn ${couponValue === "あり" ? "selected" : ""}" data-value="あり">あり</button>
        <button type="button" class="choice-btn ${couponValue === "なし" ? "selected" : ""}" data-value="なし">なし</button>
      </div>
    </div>
  `;

  item.dataset.coupon = couponValue;

  const couponButtons = item.querySelectorAll(".side-menu-coupon-buttons .choice-btn");
  couponButtons.forEach(btn => {
    btn.onclick = () => {
      couponButtons.forEach(b => b.classList.remove("selected"));
      btn.classList.add("selected");
      item.dataset.coupon = btn.dataset.value;
    };
  });

  item.querySelector(".side-menu-name").addEventListener("input", calculateTotal);
  item.querySelector(".side-menu-price").addEventListener("input", calculateTotal);

  item.querySelector(".remove-topping-btn").onclick = () => {
    item.remove();
    renumberSideMenus();
    calculateTotal();
  };

  document.getElementById("sideMenuList").appendChild(item);
  renumberSideMenus();
  calculateTotal();
}

function renumberSideMenus() {
  document.querySelectorAll(".side-menu-item").forEach((item, index) => {
    item.querySelector(".side-menu-number").textContent = `サイドメニュー ${index + 1}`;
  });
}

function getSideMenusFromForm() {
  return [...document.querySelectorAll(".side-menu-item")]
    .map(item => ({
      name: item.querySelector(".side-menu-name").value.trim(),
      price: Number(item.querySelector(".side-menu-price").value || 0),
      coupon: item.dataset.coupon || "なし"
    }))
    .filter(s => s.name);
}

function resetSideMenus() {
  document.getElementById("sideMenuList").innerHTML = "";
  sideMenuCounter = 0;
  createSideMenuItem();
}

let toppingCounter = 0;

function createToppingItem(data = {}) {
  toppingCounter++;
  const item = document.createElement("div");
  item.className = "topping-item";
  item.dataset.id = toppingCounter;

  const couponValue = data.coupon || "なし";

  item.innerHTML = `
    <div class="topping-item-header">
      <span class="topping-number">トッピング ${document.querySelectorAll(".topping-item").length + 1}</span>
      <button type="button" class="remove-topping-btn">削除</button>
    </div>

    <label>内容
      <input class="topping-name" type="text" placeholder="例：味玉、チャーシュー、海苔" value="${escapeHtml(data.name || "")}" />
    </label>

    <label>値段
      <div class="price-wrap">
        <input class="topping-price" type="number" min="0" step="1" value="${Number(data.price || 0)}" placeholder="0" />
        <span>円</span>
      </div>
    </label>

    <div class="field">
      <span class="field-title">クーポン</span>
      <div class="choice-grid two topping-coupon-buttons">
        <button type="button" class="choice-btn ${couponValue === "あり" ? "selected" : ""}" data-value="あり">あり</button>
        <button type="button" class="choice-btn ${couponValue === "なし" ? "selected" : ""}" data-value="なし">なし</button>
      </div>
    </div>
  `;

  item.dataset.coupon = couponValue;

  const couponButtons = item.querySelectorAll(".topping-coupon-buttons .choice-btn");
  couponButtons.forEach(btn => {
    btn.onclick = () => {
      couponButtons.forEach(b => b.classList.remove("selected"));
      btn.classList.add("selected");
      item.dataset.coupon = btn.dataset.value;
    };
  });

  item.querySelector(".remove-topping-btn").onclick = () => {
    item.remove();
    renumberToppings();
    calculateTotal();
  };

  document.getElementById("toppingList").appendChild(item);

  item.querySelector(".topping-name").addEventListener("input", calculateTotal);
  item.querySelector(".topping-price").addEventListener("input", calculateTotal);

  renumberToppings();
  calculateTotal();
}

function renumberToppings() {
  document.querySelectorAll(".topping-item").forEach((item, index) => {
    item.querySelector(".topping-number").textContent = `トッピング ${index + 1}`;
  });
}

function getToppingsFromForm() {
  return [...document.querySelectorAll(".topping-item")]
    .map(item => ({
      name: item.querySelector(".topping-name").value.trim(),
      price: Number(item.querySelector(".topping-price").value || 0),
      coupon: item.dataset.coupon || "なし"
    }))
    .filter(t => t.name);
}

function resetToppings() {
  document.getElementById("toppingList").innerHTML = "";
  toppingCounter = 0;
  createToppingItem();
}

function buildTypeButtons() {
  typeButtons.innerHTML = "";
  TYPES.forEach(type => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "type-btn";
    btn.textContent = type;
    btn.onclick = () => {
      selectedType = type;
      document.querySelectorAll(".type-btn").forEach(b => b.classList.remove("selected"));
      btn.classList.add("selected");
      if (type === "その他") {
        otherType.classList.remove("hidden");
        otherType.focus();
      } else {
        otherType.classList.add("hidden");
        otherType.value = "";
      }
    };
    typeButtons.appendChild(btn);
  });
}

function buildStars() {
  starPicker.innerHTML = "";
  for (let i = 1; i <= 5; i++) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "star";
    btn.textContent = "★";
    btn.setAttribute("aria-label", `${i}つ星`);
    btn.onclick = () => {
      selectedStars = i;
      updateStars();
    };
    starPicker.appendChild(btn);
  }
}

function updateStars() {
  [...starPicker.children].forEach((star, index) => {
    star.classList.toggle("on", index < selectedStars);
  });
}

function getRecords() {
  return JSON.parse(localStorage.getItem("ramenRecords") || "[]");
}

function saveRecords(records) {
  localStorage.setItem("ramenRecords", JSON.stringify(records));
}


function calculateTotal() {
  const ramenPrice = Number(document.getElementById("ramenPrice").value || 0);
  const ricePrice = selectedRice === "なし"
    ? 0
    : Number(document.getElementById("ricePrice").value || 0);

  const sideMenuTotal = [...document.querySelectorAll(".side-menu-item")]
    .reduce((sum, item) => {
      const name = item.querySelector(".side-menu-name").value.trim();
      const price = Number(item.querySelector(".side-menu-price").value || 0);
      return sum + (name ? price : 0);
    }, 0);

  const toppingTotal = [...document.querySelectorAll(".topping-item")]
    .reduce((sum, item) => {
      const name = item.querySelector(".topping-name").value.trim();
      const price = Number(item.querySelector(".topping-price").value || 0);
      return sum + (name ? price : 0);
    }, 0);

  const total = ramenPrice + ricePrice + sideMenuTotal + toppingTotal;
  document.getElementById("totalPrice").value = total;
  return total;
}

function attachPriceListeners() {
  const ramenPrice = document.getElementById("ramenPrice");
  const ricePrice = document.getElementById("ricePrice");

  ramenPrice.oninput = calculateTotal;
  ricePrice.oninput = calculateTotal;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();

  if (!selectedType) {
    alert("ラーメンの種類を選んでください");
    return;
  }
  if (selectedStars === 0) {
    alert("星を1〜5で選んでください");
    return;
  }

  let finalType = selectedType;
  if (selectedType === "その他") {
    const custom = otherType.value.trim();
    finalType = custom ? `その他：${custom}` : "その他";
  }

  const existingRecord = editingRecordId !== null
    ? getRecords().find(r => r.id === editingRecordId)
    : null;

  const record = {
    id: editingRecordId !== null ? editingRecordId : Date.now(),
    shopName: document.getElementById("shopName").value.trim(),
    ramenName: document.getElementById("ramenName").value.trim(),
    rice: selectedRice,
    ricePrice: Number(document.getElementById("ricePrice").value || 0),
    riceCoupon: selectedRiceCoupon,
    sideMenus: getSideMenusFromForm(),
    toppings: getToppingsFromForm(),
    type: finalType,
    ramenPrice: Number(document.getElementById("ramenPrice").value || 0),
    totalPrice: calculateTotal(),
    stars: selectedStars,
    eatenDate: document.getElementById("eatenDate").value,
    comment: document.getElementById("comment").value.trim(),
    createdAt: existingRecord?.createdAt || new Date().toISOString()
  };

  const records = getRecords();
  if (editingRecordId !== null) {
    const index = records.findIndex(r => r.id === editingRecordId);
    if (index !== -1) records[index] = record;
  } else {
    records.unshift(record);
  }
  saveRecords(records);
  const wasEditing = editingRecordId !== null;
  editingRecordId = null;

  form.reset();
  document.getElementById("ramenPrice").value = 0;
  document.getElementById("ricePrice").value = 0;
  document.getElementById("totalPrice").value = 0;
  setTodayAsDefault();
  selectedType = "";
  selectedStars = 0;
  selectedRice = "なし";
  selectedRiceCoupon = "なし";
  otherType.classList.add("hidden");
  buildTypeButtons();
  buildRiceButtons();
  buildRiceCouponButtons();
  resetSideMenus();
  resetToppings();
  updateStars();

  updateFormMode();
  alert(wasEditing ? "更新しました" : "保存しました");
  showScreen("listScreen");
  renderList();
});

function starsText(n) {
  return "★".repeat(n) + "☆".repeat(5 - n);
}

function formatPrice(n) {
  return Number(n).toLocaleString("ja-JP") + "円";
}

function escapeHtml(text = "") {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-");
  return `${y}/${Number(m)}/${Number(d)}`;
}

function cardHtml(r, showRank = false, rank = 0) {
  return `
    <article class="card">
      <div class="card-top">
        ${showRank ? `<div class="rank-number">${rank}位</div>` : ""}
        <div style="flex:1">
          <div class="shop">${escapeHtml(r.shopName)}</div>
          <div class="ramen">${escapeHtml(r.ramenName)}</div>
        </div>
        <div class="rating">${starsText(r.stars)}</div>
      </div>
      <div class="meta">
        <span class="badge">${escapeHtml(r.type)}</span>
        <span class="badge">ラーメン：${formatPrice(r.ramenPrice ?? r.price ?? 0)}</span>
        <span class="badge">総額：${formatPrice(r.totalPrice ?? r.price ?? 0)}</span>
        ${r.eatenDate ? `<span class="badge">食べた日：${formatDate(r.eatenDate)}</span>` : ""}
      </div>
      <div class="extras">
        ${(r.rice && r.rice !== "なし")
          ? `<div class="extra-line">🍚 ライス：${escapeHtml(r.rice)}　${formatPrice(r.ricePrice || 0)}${r.riceCoupon === "あり" ? "　クーポンあり" : ""}</div>`
          : `<div class="extra-line">🍚 ライス：なし</div>`}
        ${Array.isArray(r.sideMenus)
          ? r.sideMenus.map(s => `<div class="extra-line">＋ サイド：${escapeHtml(s.name)}　${formatPrice(s.price || 0)}${s.coupon === "あり" ? "　クーポンあり" : ""}</div>`).join("")
          : ""}
        ${Array.isArray(r.toppings)
          ? r.toppings.map(t => `<div class="extra-line">＋ トッピング：${escapeHtml(t.name)}　${formatPrice(t.price || 0)}${t.coupon === "あり" ? "　クーポンあり" : ""}</div>`).join("")
          : (r.toppingName
              ? `<div class="extra-line">＋ トッピング：${escapeHtml(r.toppingName)}　${formatPrice(r.toppingPrice || 0)}${r.toppingCoupon === "あり" ? "　クーポンあり" : ""}</div>`
              : "")}
      </div>
      ${r.comment ? `<p class="comment">${escapeHtml(r.comment)}</p>` : ""}
      ${!showRank ? `<div class="card-actions"><button class="edit" onclick="editRecord(${r.id})">編集</button><button class="delete" onclick="deleteRecord(${r.id})">削除</button></div>` : ""}
    </article>
  `;
}

function renderList() {
  const records = getRecords();
  document.getElementById("recordCount").textContent = `${records.length}杯 記録中`;
  document.getElementById("records").innerHTML = records.length
    ? records.map(r => cardHtml(r)).join("")
    : `<div class="empty">まだ記録がありません。<br>最初の一杯を登録してください。</div>`;
}

function renderRanking() {
  const records = [...getRecords()].sort((a, b) => {
    if (b.stars !== a.stars) return b.stars - a.stars;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });
  document.getElementById("ranking").innerHTML = records.length
    ? records.map((r, i) => cardHtml(r, true, i + 1)).join("")
    : `<div class="empty">ランキングに表示する記録がありません。</div>`;
}

function updateFormMode() {
  const title = document.querySelector("#formScreen .screen-header h2");
  const saveButton = document.querySelector("#ramenForm .save");
  if (editingRecordId !== null) {
    title.textContent = "記録を編集";
    saveButton.textContent = "更新する";
  } else {
    title.textContent = "ラーメンを記録";
    saveButton.textContent = "保存する";
  }
}

function editRecord(id) {
  const record = getRecords().find(r => r.id === id);
  if (!record) {
    alert("記録が見つかりません");
    return;
  }

  editingRecordId = id;
  document.getElementById("shopName").value = record.shopName || "";
  document.getElementById("ramenName").value = record.ramenName || "";
  document.getElementById("ramenPrice").value = Number(record.ramenPrice ?? record.price ?? 0);
  document.getElementById("ricePrice").value = Number(record.ricePrice || 0);
  document.getElementById("eatenDate").value = record.eatenDate || "";
  document.getElementById("comment").value = record.comment || "";

  selectedRice = record.rice || "なし";
  selectedRiceCoupon = record.riceCoupon || "なし";
  buildRiceButtons();
  buildRiceCouponButtons();

  document.getElementById("sideMenuList").innerHTML = "";
  sideMenuCounter = 0;
  const sideMenus = Array.isArray(record.sideMenus) ? record.sideMenus : [];
  if (sideMenus.length) sideMenus.forEach(s => createSideMenuItem(s));
  else createSideMenuItem();

  document.getElementById("toppingList").innerHTML = "";
  toppingCounter = 0;
  let toppings = Array.isArray(record.toppings) ? record.toppings : [];
  if (!toppings.length && record.toppingName) {
    toppings = [{ name: record.toppingName, price: record.toppingPrice || 0, coupon: record.toppingCoupon || "なし" }];
  }
  if (toppings.length) toppings.forEach(t => createToppingItem(t));
  else createToppingItem();

  const savedType = record.type || "";
  const standardType = TYPES.find(t => t !== "その他" && t === savedType);
  selectedType = standardType || "その他";
  buildTypeButtons();
  document.querySelectorAll(".type-btn").forEach(btn => {
    btn.classList.toggle("selected", btn.textContent === selectedType);
  });
  if (selectedType === "その他") {
    otherType.classList.remove("hidden");
    otherType.value = savedType.startsWith("その他：") ? savedType.slice(4) : (savedType === "その他" ? "" : savedType);
  } else {
    otherType.classList.add("hidden");
    otherType.value = "";
  }

  selectedStars = Number(record.stars || 0);
  updateStars();
  calculateTotal();
  updateFormMode();
  showScreen("formScreen");
}

function deleteRecord(id) {
  if (!confirm("この記録を削除しますか？")) return;
  const records = getRecords().filter(r => r.id !== id);
  saveRecords(records);
  renderList();
}

buildTypeButtons();
buildStars();
buildRiceButtons();
buildRiceCouponButtons();
resetSideMenus();
resetToppings();
document.getElementById("addSideMenuBtn").onclick = () => createSideMenuItem();
document.getElementById("addToppingBtn").onclick = () => createToppingItem();
attachPriceListeners();
setTodayAsDefault();
calculateTotal();

// バックアップと復元（ramenRecords をそのまま保存）
(function installRamenBackup() {
  const home = document.getElementById("homeScreen");
  if (!home || document.getElementById("ramenBackupArea")) return;

  const area = document.createElement("div");
  area.id = "ramenBackupArea";
  area.className = "home-buttons";
  area.style.marginTop = "20px";

  const exportBtn = document.createElement("button");
  exportBtn.type = "button";
  exportBtn.className = "secondary big";
  exportBtn.textContent = "データをバックアップ";

  const importBtn = document.createElement("button");
  importBtn.type = "button";
  importBtn.className = "secondary big";
  importBtn.textContent = "データを復元";

  const fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = ".json,application/json";
  fileInput.style.display = "none";

  function checkDate(value) {
    return value == null || value === "" ||
      (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value));
  }

  function checkExtras(value) {
    return value == null || (Array.isArray(value) && value.every(
      x => x && typeof x === "object" && typeof x.name === "string"
    ));
  }

  function validRecords(records) {
    return Array.isArray(records) && records.every(r =>
      r && typeof r === "object" &&
      Number.isSafeInteger(r.id) &&
      typeof r.shopName === "string" &&
      typeof r.ramenName === "string" &&
      (r.type == null || typeof r.type === "string") &&
      Number.isInteger(Number(r.stars)) && Number(r.stars) >= 0 && Number(r.stars) <= 5 &&
      checkDate(r.eatenDate) && checkExtras(r.sideMenus) && checkExtras(r.toppings)
    ) && new Set(records.map(r => r.id)).size === records.length;
  }

  exportBtn.addEventListener("click", () => {
    try {
      const records = getRecords();
      if (!Array.isArray(records)) throw new Error("Invalid records");
      if (!records.length && !confirm("記録が0杯です。空のバックアップを保存しますか？")) return;
      const data = { format: "ramen-app-backup", version: 1, records };
      const blob = new Blob([JSON.stringify(data, null, 2)], {type: "application/json"});
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "ramen-backup.json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (error) {
      alert("バックアップに失敗しました。記録は変更していません。");
    }
  });

  importBtn.addEventListener("click", () => fileInput.click());

  fileInput.addEventListener("change", async () => {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!data || data.format !== "ramen-app-backup" ||
          data.version !== 1 || !validRecords(data.records)) {
        alert("ラーメン帳のバックアップファイルではありません。現在の記録は変更していません。");
        return;
      }
      const before = getRecords().length;
      if (!confirm("ラーメンの記録 " + data.records.length + "杯を復元しますか？\n現在の " + before + "杯は上書きされます。")) return;
      saveRecords(data.records);
      alert("復元が完了しました（" + data.records.length + "杯）");
    } catch (error) {
      alert("復元に失敗しました。バックアップファイルを確認してください。");
    } finally {
      fileInput.value = "";
    }
  });

  area.append(exportBtn, importBtn, fileInput);
  home.appendChild(area);
})();
