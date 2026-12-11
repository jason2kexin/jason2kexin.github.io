(function () {
  const WEAPONS_DATA = window.WEAPONS_DATA;
  const TACTICS_DATA = window.TACTICS_DATA;
  const QUIZ_DATA = window.QUIZ_DATA;

  // ==========================================
  // 1. 分頁導覽切換
  // ==========================================
  const navBtns = document.querySelectorAll('.nav-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');

  navBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      navBtns.forEach((b) => b.classList.remove('active'));
      tabPanels.forEach((p) => p.classList.remove('active'));

      btn.classList.add('active');
      const targetId = `tab-${btn.dataset.tab}`;
      document.getElementById(targetId).classList.add('active');
    });
  });

  // ==========================================
  // 2. 槍械圖鑑庫 & 雙槍比較
  // ==========================================
  const weaponsGrid = document.getElementById('weapons-grid');
  const searchInput = document.getElementById('weapon-search');
  const categoryFilter = document.getElementById('category-filter');
  const compareDrawer = document.getElementById('compare-drawer');
  const compareGrid = document.getElementById('compare-grid');
  const modal = document.getElementById('weapon-modal');
  const modalBody = document.getElementById('modal-body');

  let compareList = [];

  function renderWeapons() {
    const kw = searchInput.value.trim().toLowerCase();
    const cat = categoryFilter.value;

    const filtered = WEAPONS_DATA.filter((w) => {
      const matchCat = cat === 'ALL' || w.category === cat;
      const matchKw =
        w.name.toLowerCase().includes(kw) ||
        w.caliber.toLowerCase().includes(kw) ||
        w.summary.toLowerCase().includes(kw);
      return matchCat && matchKw;
    });

    weaponsGrid.innerHTML = filtered
      .map((w) => {
        const isCompared = compareList.includes(w.id);
        return `
        <div class="weapon-card">
          <div>
            <div class="wc-top">
              <h3>${w.name}</h3>
              <span class="wc-badge">${w.category}</span>
            </div>
            <div class="wc-caliber">口徑：${w.caliber} | 射速：${w.rpm} RPM</div>
            <p class="muted" style="margin-bottom: 14px;">${w.summary}</p>

            ${renderStatBar('單發基準傷害', w.baseDamage, 120)}
            ${renderStatBar('護甲穿透率', Math.round(w.armorPen * 100), 100, '%')}
            ${renderStatBar('槍口初速', w.muzzleVelocity, 1000, ' m/s')}
            ${renderStatBar('有效射程', w.effectiveRange, 800, ' m')}
          </div>

          <div class="wc-actions">
            <button class="btn-outline" data-detail="${w.id}">構造與優缺點</button>
            <button class="${isCompared ? 'btn-primary' : 'btn-outline'}" data-compare="${w.id}">
              ${isCompared ? '已加入比較' : '+ 加入比較'}
            </button>
          </div>
        </div>`;
      })
      .join('');

    weaponsGrid.querySelectorAll('[data-detail]').forEach((btn) => {
      btn.addEventListener('click', () => openWeaponModal(btn.dataset.detail));
    });

    weaponsGrid.querySelectorAll('[data-compare]').forEach((btn) => {
      btn.addEventListener('click', () => toggleCompare(btn.dataset.compare));
    });
  }

  function renderStatBar(label, val, max, unit = '') {
    const pct = Math.min(100, Math.round((val / max) * 100));
    return `
      <div class="stat-row">
        <div class="stat-row-label">
          <span>${label}</span>
          <span>${val}${unit}</span>
        </div>
        <div class="stat-track">
          <div class="stat-fill" style="width: ${pct}%"></div>
        </div>
      </div>`;
  }

  function toggleCompare(id) {
    if (compareList.includes(id)) {
      compareList = compareList.filter((item) => item !== id);
    } else {
      if (compareList.length >= 2) compareList.shift();
      compareList.push(id);
    }
    renderWeapons();
    renderCompareDrawer();
  }

  function renderCompareDrawer() {
    if (compareList.length === 0) {
      compareDrawer.classList.add('hidden');
      return;
    }
    compareDrawer.classList.remove('hidden');
    const items = compareList.map((id) => WEAPONS_DATA.find((w) => w.id === id));

    compareGrid.innerHTML = items
      .map(
        (w) => `
      <div class="compare-item">
        <h4 style="color: var(--accent-amber); margin-bottom: 6px;">${w.name}</h4>
        <p class="muted">口徑：${w.caliber}</p>
        <p class="muted">自動原理：${w.action}</p>
        <hr style="border-color: var(--border-color); margin: 8px 0;" />
        <p>射速：<strong>${w.rpm} RPM</strong></p>
        <p>槍口初速：<strong>${w.muzzleVelocity} m/s</strong></p>
        <p>基準傷害：<strong>${w.baseDamage}</strong> / 穿甲率：<strong>${Math.round(w.armorPen * 100)}%</strong></p>
        <p>彈匣容量：<strong>${w.magCapacity} 發</strong></p>
      </div>`
      )
      .join('');
  }

  document.getElementById('clear-compare').addEventListener('click', () => {
    compareList = [];
    renderWeapons();
    renderCompareDrawer();
  });

  function openWeaponModal(id) {
    const w = WEAPONS_DATA.find((item) => item.id === id);
    if (!w) return;
    modalBody.innerHTML = `
      <span class="wc-badge">${w.category}</span>
      <h2 style="margin: 8px 0 4px;">${w.name}</h2>
      <p class="wc-caliber">口徑：${w.caliber} ｜ 自動方式：${w.action}</p>
      <p style="margin-bottom: 14px;">${w.summary}</p>
      <div class="info-callout" style="margin-bottom: 14px;">
        <strong>彈道與後座力特性：</strong>${w.recoilNote}
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
        <div>
          <h4 style="color: var(--accent-green); margin-bottom: 6px;">戰術優勢</h4>
          <ul style="padding-left: 18px; font-size: 13px;">
            ${w.pros.map((p) => `<li>${p}</li>`).join('')}
          </ul>
        </div>
        <div>
          <h4 style="color: var(--accent-red); margin-bottom: 6px;">限制與缺點</h4>
          <ul style="padding-left: 18px; font-size: 13px;">
            ${w.cons.map((c) => `<li>${c}</li>`).join('')}
          </ul>
        </div>
      </div>
    `;
    modal.classList.remove('hidden');
  }

  document.getElementById('close-modal').addEventListener('click', () => modal.classList.add('hidden'));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.add('hidden');
  });

  searchInput.addEventListener('input', renderWeapons);
  categoryFilter.addEventListener('change', renderWeapons);

  // ==========================================
  // 3. 彈道與 TTK 計算機
  // ==========================================
  const calcWeaponSel = document.getElementById('calc-weapon');
  const calcDist = document.getElementById('calc-distance');
  const distVal = document.getElementById('dist-val');
  const calcArmor = document.getElementById('calc-armor');
  const calcZone = document.getElementById('calc-zone');

  WEAPONS_DATA.forEach((w) => {
    const opt = document.createElement('option');
    opt.value = w.id;
    opt.textContent = `${w.name} (${w.caliber})`;
    calcWeaponSel.appendChild(opt);
  });

  function updateBallisticsCalc() {
    const w = WEAPONS_DATA.find((item) => item.id === calcWeaponSel.value);
    const dist = Number(calcDist.value);
    distVal.textContent = dist;

    const ratio = dist / w.effectiveRange;
    const rangeFactor = dist <= 30 ? 1.0 : Math.max(0.45, 1 - ratio * 0.35);

    const zoneMap = { chest: 1.0, head: 2.5, limb: 0.75 };
    const zoneMult = zoneMap[calcZone.value];

    const armorBaseMap = { none: 0, kevlar: 0.25, plate3: 0.45, plate4: 0.65 };
    let armorReduction = armorBaseMap[calcArmor.value];
    if (calcZone.value === 'limb') armorReduction = 0;
    else armorReduction = armorReduction * (1 - w.armorPen * 0.55);

    const finalDamage = Math.max(1, w.baseDamage * rangeFactor * zoneMult * (1 - armorReduction));
    const btk = Math.ceil(100 / finalDamage);
    const intervalMs = 60000 / w.rpm;
    const ttk = Math.round((btk - 1) * intervalMs);
    const flightTime = Math.round((dist / w.muzzleVelocity) * 1000);

    document.getElementById('res-damage').textContent = `${finalDamage.toFixed(1)} HP`;
    document.getElementById('res-btk').textContent = `${btk} 發`;
    document.getElementById('res-ttk').textContent = `${ttk} ms`;
    document.getElementById('res-flight').textContent = `${flightTime} ms`;

    document.getElementById('ballistic-note').innerHTML = `
      <strong>彈道解析：</strong>在 <strong>${dist}m</strong> 距離下，${w.name} 保留了約 <strong>${Math.round(
      rangeFactor * 100
    )}%</strong> 的動能傷害；其穿甲係數（${Math.round(
      w.armorPen * 100
    )}%）抵消了部分防彈護甲減傷。若第一發即命中，第 ${btk} 發子彈將於開火後 <strong>${ttk} ms</strong> 完成擊殺（不含子彈飛行 ${flightTime} ms）。
    `;
  }

  [calcWeaponSel, calcDist, calcArmor, calcZone].forEach((el) =>
    el.addEventListener('input', updateBallisticsCalc)
  );

  // ==========================================
  // 4. 後座力與彈道模擬器 (Canvas)
  // ==========================================
  const recoilWeaponSel = document.getElementById('recoil-weapon');
  const showCompCheckbox = document.getElementById('show-compensation');
  const recoilCanvas = document.getElementById('recoilCanvas');
  const rCtx = recoilCanvas.getContext('2d');

  WEAPONS_DATA.forEach((w) => {
    const opt = document.createElement('option');
    opt.value = w.id;
    opt.textContent = `${w.name} (${w.rpm} RPM)`;
    recoilWeaponSel.appendChild(opt);
  });

  function drawTargetGrid() {
    const w = recoilCanvas.width;
    const h = recoilCanvas.height;
    const cx = w / 2;
    const cy = h * 0.72;

    rCtx.clearRect(0, 0, w, h);
    rCtx.fillStyle = '#090c10';
    rCtx.fillRect(0, 0, w, h);

    const radii = [35, 75, 120, 170];
    radii.forEach((r, idx) => {
      rCtx.beginPath();
      rCtx.arc(cx, cy, r, 0, Math.PI * 2);
      rCtx.strokeStyle = idx === 0 ? 'rgba(245, 158, 11, 0.45)' : 'rgba(148, 163, 184, 0.18)';
      rCtx.lineWidth = 1;
      rCtx.stroke();
    });

    rCtx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    rCtx.beginPath();
    rCtx.moveTo(cx, 20);
    rCtx.lineTo(cx, h - 20);
    rCtx.moveTo(20, cy);
    rCtx.lineTo(w - 20, cy);
    rCtx.stroke();

    return { cx, cy };
  }

  let burstTimer = null;

  function simulateBurst() {
    if (burstTimer) clearInterval(burstTimer);
    const w = WEAPONS_DATA.find((item) => item.id === recoilWeaponSel.value);
    document.getElementById('recoil-analysis').innerHTML = `<strong>${w.name} 壓槍要領：</strong>${w.recoilNote}`;

    const { cx, cy } = drawTargetGrid();
    const points = w.recoilPattern.map(([dx, dy]) => ({
      x: cx + dx * 1.4 + (Math.random() - 0.5) * 4,
      y: cy + dy * 1.3 + (Math.random() - 0.5) * 4,
    }));

    let idx = 0;
    burstTimer = setInterval(() => {
      if (idx >= points.length) {
        clearInterval(burstTimer);
        return;
      }

      const pt = points[idx];

      if (idx > 0) {
        rCtx.beginPath();
        rCtx.moveTo(points[idx - 1].x, points[idx - 1].y);
        rCtx.lineTo(pt.x, pt.y);
        rCtx.strokeStyle = 'rgba(239, 68, 68, 0.5)';
        rCtx.lineWidth = 1.5;
        rCtx.stroke();
      }

      rCtx.beginPath();
      rCtx.arc(pt.x, pt.y, 5, 0, Math.PI * 2);
      rCtx.fillStyle = '#ef4444';
      rCtx.fill();

      rCtx.fillStyle = '#e2e8f0';
      rCtx.font = '10px monospace';
      rCtx.fillText(idx + 1, pt.x + 7, pt.y + 3);

      if (showCompCheckbox.checked) {
        const compX = cx - (pt.x - cx);
        const compY = cy - (pt.y - cy) * 0.55;
        rCtx.beginPath();
        rCtx.arc(compX, compY, 3, 0, Math.PI * 2);
        rCtx.fillStyle = '#22c55e';
        rCtx.fill();
      }

      idx++;
    }, Math.max(45, 60000 / w.rpm));
  }

  document.getElementById('btn-burst').addEventListener('click', simulateBurst);
  document.getElementById('btn-reset-target').addEventListener('click', () => {
    if (burstTimer) clearInterval(burstTimer);
    drawTargetGrid();
  });
  recoilWeaponSel.addEventListener('change', () => {
    const w = WEAPONS_DATA.find((item) => item.id === recoilWeaponSel.value);
    document.getElementById('recoil-analysis').innerHTML = `<strong>${w.name} 壓槍要領：</strong>${w.recoilNote}`;
    drawTargetGrid();
  });

  // ==========================================
  // 5. CQB 戰術與幾何視野演示
  // ==========================================
  const geoSlider = document.getElementById('geo-slider');
  const geoDistLabel = document.getElementById('geo-dist-label');
  const geoCanvas = document.getElementById('geometryCanvas');
  const gCtx = geoCanvas.getContext('2d');
  const geoExp = document.getElementById('geo-explanation');

  function drawGeometryDemo() {
    const distFromWall = Number(geoSlider.value);
    geoDistLabel.textContent = distFromWall;

    const w = geoCanvas.width;
    const h = geoCanvas.height;
    gCtx.clearRect(0, 0, w, h);

    const wallX = 360;
    const wallEndY = 165;
    gCtx.fillStyle = '#334155';
    gCtx.fillRect(0, wallEndY - 18, wallX, 18);
    gCtx.strokeStyle = '#64748b';
    gCtx.strokeRect(0, wallEndY - 18, wallX, 18);

    gCtx.fillStyle = '#94a3b8';
    gCtx.font = '12px sans-serif';
    gCtx.fillText('混凝土掩體牆角', 220, wallEndY - 25);

    const redX = wallX - 28;
    const redY = wallEndY - 42;

    const blueX = wallX + 75;
    const blueY = wallEndY + distFromWall * 0.45;

    const slope = (wallEndY - blueY) / (wallX - blueX);
    const rayEndX = 80;
    const rayEndY = blueY + slope * (rayEndX - blueX);

    gCtx.beginPath();
    gCtx.moveTo(blueX, blueY);
    gCtx.lineTo(rayEndX, rayEndY);
    gCtx.strokeStyle = '#38bdf8';
    gCtx.setLineDash([6, 4]);
    gCtx.lineWidth = 2;
    gCtx.stroke();
    gCtx.setLineDash([]);

    gCtx.beginPath();
    gCtx.arc(redX, redY, 18, 0, Math.PI * 2);
    gCtx.fillStyle = '#ef4444';
    gCtx.fill();
    gCtx.fillStyle = '#fff';
    gCtx.fillText('紅方 (貼牆)', redX - 30, redY - 24);

    gCtx.beginPath();
    gCtx.arc(blueX, blueY, 18, 0, Math.PI * 2);
    gCtx.fillStyle = '#0ea5e9';
    gCtx.fill();
    gCtx.fillStyle = '#fff';
    gCtx.fillText('藍方 (遠離牆角)', blueX + 24, blueY + 4);

    const lineYAtRed = blueY + slope * (redX - blueX);
    const exposed = lineYAtRed <= redY + 18;

    if (exposed) {
      geoExp.textContent = `【藍方取得視野優勢】藍方退後 ${distFromWall}cm，視線已切過牆角並提前看到紅方露出的右側肩膀，而紅方視線仍被牆壁完全遮擋！`;
      geoExp.style.color = 'var(--accent-green)';
    } else {
      geoExp.textContent = `【視野互盲】當藍方離牆僅 ${distFromWall}cm（過於貼牆）時，雙方均無法提前取得幾何視野優勢。試著將滑桿向右拉遠！`;
      geoExp.style.color = 'var(--accent-amber)';
    }
  }

  geoSlider.addEventListener('input', drawGeometryDemo);

  function renderTactics() {
    const grid = document.getElementById('tactics-grid');
    grid.innerHTML = TACTICS_DATA.map(
      (t) => `
      <div class="card">
        <span class="tactic-tag">${t.tag}</span>
        <h3>${t.title}</h3>
        <p class="muted">${t.desc}</p>
      </div>`
    ).join('');
  }

  // ==========================================
  // 6. 知識隨堂測驗
  // ==========================================
  const quizContainer = document.getElementById('quiz-container');
  let currentQ = 0;
  let quizScore = 0;

  function renderQuiz() {
    if (currentQ >= QUIZ_DATA.length) {
      quizContainer.innerHTML = `
        <div style="text-align: center; padding: 20px 0;">
          <h3>測驗完成！</h3>
          <p style="font-size: 32px; font-weight: 800; color: var(--accent-amber); margin: 12px 0;">
            ${quizScore} / ${QUIZ_DATA.length} 題答對
          </p>
          <p class="muted" style="margin-bottom: 20px;">你已掌握核心彈道物理與現代戰術射擊觀念。</p>
          <button id="retry-quiz" class="btn-primary">重新測驗</button>
        </div>
      `;
      document.getElementById('retry-quiz').addEventListener('click', () => {
        currentQ = 0;
        quizScore = 0;
        renderQuiz();
      });
      return;
    }

    const q = QUIZ_DATA[currentQ];
    quizContainer.innerHTML = `
      <div style="display: flex; justify-content: space-between; margin-bottom: 12px;">
        <span class="wc-badge">第 ${currentQ + 1} / ${QUIZ_DATA.length} 題</span>
        <span class="muted">目前得分：${quizScore}</span>
      </div>
      <h3 style="color: var(--text-primary); margin-bottom: 16px;">${q.question}</h3>
      <div id="quiz-options">
        ${q.options
          .map((opt, idx) => `<button class="quiz-option" data-idx="${idx}">${opt}</button>`)
          .join('')}
      </div>
      <div id="quiz-feedback" class="info-callout hidden" style="margin-top: 14px;"></div>
      <div style="text-align: right; margin-top: 16px;">
        <button id="next-q-btn" class="btn-primary hidden">下一題 →</button>
      </div>
    `;

    const optBtns = quizContainer.querySelectorAll('.quiz-option');
    const feedback = document.getElementById('quiz-feedback');
    const nextBtn = document.getElementById('next-q-btn');

    optBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = Number(btn.dataset.idx);
        optBtns.forEach((b) => (b.disabled = true));

        if (chosen === q.answer) {
          btn.classList.add('correct');
          quizScore++;
          feedback.innerHTML = `<strong>回答正確！</strong> ${q.explanation}`;
        } else {
          btn.classList.add('wrong');
          optBtns[q.answer].classList.add('correct');
          feedback.innerHTML = `<strong>答錯了！</strong> ${q.explanation}`;
        }

        feedback.classList.remove('hidden');
        nextBtn.classList.remove('hidden');
      });
    });

    nextBtn.addEventListener('click', () => {
      currentQ++;
      renderQuiz();
    });
  }

  // 初始化所有模組
  renderWeapons();
  updateBallisticsCalc();
  drawTargetGrid();
  drawGeometryDemo();
  renderTactics();
  renderQuiz();
  document.getElementById('recoil-analysis').innerHTML = `<strong>${WEAPONS_DATA[0].name} 壓槍要領：</strong>${WEAPONS_DATA[0].recoilNote}`;
})();
