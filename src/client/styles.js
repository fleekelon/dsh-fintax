// Scheme C (Calm Workbench) stylesheet: native DSH light/dark skins, single system font, 12/8/999 radii, container queries.

export const FTX_CSS = `
      .ftx-host-wrap, .ftx-root {
        --ftx-font: "Segoe UI", "Microsoft YaHei UI", "PingFang SC", system-ui, sans-serif;
        --ftx-bg: #F7F7F8;
        --ftx-card: #FFFFFF;
        --ftx-card-sub: #FAFAFB;
        --ftx-line: #E6E7EA;
        --ftx-line-in: #F0F1F3;
        --ftx-btn-line: #DCDDE1;
        --ftx-drop-line: #C5C8CE;
        --ftx-ink: #1F2329;
        --ftx-mut: #575D66;
        --ftx-weak: #5D636C;
        --ftx-pri-bg: #1F2329;
        --ftx-pri-fg: #FFFFFF;
        --ftx-pri-hover: #333942;
        --ftx-sec-bg: #FFFFFF;
        --ftx-sec-hover: #F4F5F7;
        --ftx-dis-bg: #E6E8EC;
        --ftx-dis-fg: #525866;
        --ftx-dis-line: #D8DCE3;
        --ftx-p0-bg: #FDECEC;
        --ftx-p0-fg: #B82329;
        --ftx-p0-line: #F5CACA;
        --ftx-p1-bg: #FFF4E0;
        --ftx-p1-fg: #8C5100;
        --ftx-p1-bar: #D98200;
        --ftx-p1-line: #F2D8A6;
        --ftx-p2-bg: #F1F2F4;
        --ftx-p2-fg: #575D66;
        --ftx-ok: #1E7241;
        --ftx-ok-bar: #2FA35B;
        --ftx-ok-bg: #EAF6EE;
        --ftx-ok-line: #BFE5CC;
        --ftx-ok-cell-bg: #1F7A45;
        --ftx-ok-cell-fg: #FFFFFF;
        --ftx-info-bg: #EEF3FD;
        --ftx-info-fg: #2650A4;
        --ftx-info-line: #CADAF8;
        --ftx-track: #EAECEF;
        --ftx-focus: #2650A4;
        --ftx-shadow-pop: 0 8px 24px rgba(17, 24, 39, 0.10);
        --ftx-r-card: 12px;
        --ftx-r-ctrl: 8px;
        --ftx-r-pill: 999px;
        font-family: var(--ftx-font);
        font-size: 14px;
        line-height: 1.6;
        background: var(--ftx-bg);
        color: var(--ftx-ink);
        -webkit-font-smoothing: antialiased;
      }
      body.dark .ftx-host-wrap, body.dark .ftx-root, .dark .ftx-host-wrap, .dark .ftx-root, [data-theme="dark"] .ftx-host-wrap, [data-theme="dark"] .ftx-root, body[data-ds-dark-theme] .ftx-host-wrap, body[data-ds-dark-theme] .ftx-root, [data-ds-dark-theme] .ftx-host-wrap, [data-ds-dark-theme] .ftx-root {
        --ftx-bg: #161718;
        --ftx-card: #1E1F21;
        --ftx-card-sub: #242629;
        --ftx-line: #2E3033;
        --ftx-line-in: #282A2D;
        --ftx-btn-line: #3C3F44;
        --ftx-drop-line: #484C52;
        --ftx-ink: #E8E9EB;
        --ftx-mut: #B2B7BF;
        --ftx-weak: #9CA2AA;
        --ftx-pri-bg: #E8E9EB;
        --ftx-pri-fg: #161718;
        --ftx-pri-hover: #FFFFFF;
        --ftx-sec-bg: #242629;
        --ftx-sec-hover: #2E3033;
        --ftx-dis-bg: #2A2D33;
        --ftx-dis-fg: #A1A7B3;
        --ftx-dis-line: #383B42;
        --ftx-p0-bg: #3A1D20;
        --ftx-p0-fg: #FF9499;
        --ftx-p0-line: #5D2E33;
        --ftx-p1-bg: #362914;
        --ftx-p1-fg: #F5BC62;
        --ftx-p1-bar: #E3961F;
        --ftx-p1-line: #57411E;
        --ftx-p2-bg: #2A2C30;
        --ftx-p2-fg: #B8BDC5;
        --ftx-ok: #5FD18C;
        --ftx-ok-bar: #3BB36B;
        --ftx-ok-bg: #193124;
        --ftx-ok-line: #28523B;
        --ftx-ok-cell-bg: #45C276;
        --ftx-ok-cell-fg: #0D1F15;
        --ftx-info-bg: #1B2842;
        --ftx-info-fg: #8BB4FF;
        --ftx-info-line: #2E4570;
        --ftx-track: #2D3035;
        --ftx-focus: #8BB4FF;
        --ftx-shadow-pop: 0 10px 28px rgba(0, 0, 0, 0.45);
      }
      .ftx-root *, .ftx-root *::before, .ftx-root *::after { box-sizing: border-box; }
      .ftx-host-wrap { width: 100%; max-width: 100%; min-width: 0; min-height: 100%; box-sizing: border-box; overflow-x: hidden; background: var(--ftx-bg); }
      .ftx-root { width: 100%; max-width: 100%; min-width: 0; box-sizing: border-box; overflow-x: hidden; container-type: inline-size; container-name: ftx; position: relative; }
      .ftx-root button, .ftx-root input, .ftx-root select { font-family: inherit; }
      .ftx-root button:focus-visible, .ftx-root input:focus-visible, .ftx-root select:focus-visible, .ftx-root summary:focus-visible { outline: 2px solid var(--ftx-focus); outline-offset: 2px; }
      .ftx-num { font-variant-numeric: tabular-nums; font-feature-settings: "tnum" 1; }
      .ftx-nowrap { white-space: nowrap; display: inline-block; }
      .ftx-top { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px 12px; min-width: 0; }
      .ftx-h1 { display: flex; align-items: baseline; flex-wrap: wrap; gap: 8px; font-size: 20px; font-weight: 700; letter-spacing: -0.015em; margin: 0; line-height: 1.35; min-width: 0; color: var(--ftx-ink); }
      .ftx-h1 span { font-size: 12px; color: var(--ftx-weak); font-weight: 500; font-variant-numeric: tabular-nums; }
      .ftx-pill { display: inline-flex; align-items: center; gap: 6px; max-width: 100%; min-width: 0; border: 1px solid var(--ftx-line); border-radius: var(--ftx-r-pill); padding: 4px 11px; font-size: 12px; font-weight: 500; color: var(--ftx-mut); background: var(--ftx-card); }
      .ftx-pill-txt { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
      .ftx-dot { width: 7px; height: 7px; border-radius: var(--ftx-r-pill); flex-shrink: 0; background: var(--ftx-ok-bar); display: inline-block; }
      .ftx-tabs { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 22px; border-bottom: 1px solid var(--ftx-line); min-width: 0; }
      .ftx-tab { position: relative; padding: 8px 0 10px; font-size: 14px; font-weight: 500; color: var(--ftx-mut); background: transparent; border: none; cursor: pointer; transition: color 0.16s ease-out; white-space: nowrap; display: inline-flex; align-items: center; gap: 6px; }
      .ftx-tab:hover { color: var(--ftx-ink); }
      .ftx-tab.is-active { color: var(--ftx-ink); font-weight: 600; }
      .ftx-tab.is-active::after { content: ""; position: absolute; left: 0; right: 0; bottom: -1px; height: 2px; background: var(--ftx-ink); }
      .ftx-tab-dot { width: 6px; height: 6px; border-radius: var(--ftx-r-pill); background: var(--ftx-info-fg); display: inline-block; }
      .ftx-scope { display: flex; align-items: flex-start; gap: 8px; flex-wrap: wrap; min-width: 0; }
      .ftx-scope-fields { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; flex: 1; min-width: 200px; }
      .ftx-chip { display: inline-flex; align-items: center; gap: 5px; height: 34px; padding: 0 10px; border-radius: var(--ftx-r-ctrl); border: 1px solid var(--ftx-line); background: var(--ftx-card); color: var(--ftx-ink); font-size: 13px; cursor: pointer; max-width: 100%; transition: border-color 0.16s ease-out, background-color 0.16s ease-out; }
      .ftx-chip:hover { border-color: var(--ftx-btn-line); background: var(--ftx-sec-hover); }
      .ftx-chip small { font-size: 12px; color: var(--ftx-weak); flex-shrink: 0; }
      .ftx-chip > span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 170px; }
      .ftx-scope-ops { display: inline-flex; align-items: center; gap: 8px; margin-left: auto; position: relative; flex-wrap: wrap; }
      .ftx-btn-pri, .ftx-btn-sec { height: 36px; padding: 0 14px; border-radius: var(--ftx-r-ctrl); font-size: 14px; display: inline-flex; align-items: center; justify-content: center; gap: 6px; cursor: pointer; white-space: nowrap; transition: background-color 0.16s ease-out, border-color 0.16s ease-out, opacity 0.16s ease-out; }
      .ftx-btn-pri { border: 1px solid var(--ftx-pri-bg); background: var(--ftx-pri-bg); color: var(--ftx-pri-fg); font-weight: 600; }
      .ftx-btn-pri:hover:not(:disabled) { background: var(--ftx-pri-hover); }
      .ftx-btn-sec { border: 1px solid var(--ftx-btn-line); background: var(--ftx-sec-bg); color: var(--ftx-ink); font-weight: 500; }
      .ftx-btn-sec:hover:not(:disabled) { background: var(--ftx-sec-hover); }
      .ftx-btn-pri:disabled, .ftx-btn-sec:disabled { background: var(--ftx-dis-bg); border-color: var(--ftx-dis-line); color: var(--ftx-dis-fg); cursor: not-allowed; }
      .ftx-btn-sm { height: 30px; padding: 0 10px; border-radius: var(--ftx-r-ctrl); border: 1px solid var(--ftx-btn-line); background: var(--ftx-sec-bg); color: var(--ftx-ink); font-size: 13px; font-weight: 500; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; transition: background-color 0.16s ease-out; }
      .ftx-btn-sm:hover:not(:disabled) { background: var(--ftx-sec-hover); }
      .ftx-btn-sm:disabled { background: var(--ftx-dis-bg); border-color: var(--ftx-dis-line); color: var(--ftx-dis-fg); cursor: not-allowed; }
      .ftx-btn-sm.on { background: var(--ftx-pri-bg); color: var(--ftx-pri-fg); border-color: var(--ftx-pri-bg); font-weight: 600; }
      .ftx-link { border: none; background: transparent; padding: 0; color: var(--ftx-ink); font-size: 13px; font-weight: 500; text-decoration: underline; text-underline-offset: 3px; text-decoration-color: var(--ftx-btn-line); cursor: pointer; display: inline-flex; align-items: center; gap: 3px; }
      .ftx-link:hover { text-decoration-color: var(--ftx-ink); }
      .ftx-card, .ftx-panel { background: var(--ftx-card); border: 1px solid var(--ftx-line); border-radius: var(--ftx-r-card); padding: 16px; display: flex; flex-direction: column; gap: 12px; min-width: 0; }
      .ftx-card-hd { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
      .ftx-card-hd h2, .ftx-card-hd h3 { margin: 0; font-size: 15px; font-weight: 600; color: var(--ftx-ink); line-height: 1.4; }
      .ftx-hero { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; flex-direction: row; }
      .ftx-hero-ico { width: 34px; height: 34px; border-radius: var(--ftx-r-pill); flex: none; display: grid; place-items: center; background: var(--ftx-p1-bg); color: var(--ftx-p1-fg); }
      .ftx-hero-ico.ok { background: var(--ftx-ok-bg); color: var(--ftx-ok); }
      .ftx-hero-ico.info { background: var(--ftx-info-bg); color: var(--ftx-info-fg); }
      .ftx-hero-copy { flex: 1; min-width: 200px; }
      .ftx-hero-title { margin: 0; font-size: 16px; font-weight: 700; line-height: 1.4; color: var(--ftx-ink); }
      .ftx-hero-sub { margin: 2px 0 0; font-size: 13px; color: var(--ftx-mut); }
      .ftx-hero-prog { width: 172px; flex: none; }
      .ftx-prog-track { height: 6px; border-radius: var(--ftx-r-pill); background: var(--ftx-track); overflow: hidden; }
      .ftx-prog-fill { height: 100%; border-radius: var(--ftx-r-pill); background: var(--ftx-ok-bar); transition: width 0.35s ease-out; }
      .ftx-notice { border: 1px solid var(--ftx-p1-line); background: var(--ftx-p1-bg); color: var(--ftx-p1-fg); border-radius: var(--ftx-r-card); padding: 12px 16px; display: flex; flex-direction: column; gap: 8px; font-size: 14px; }
      .ftx-notice-row { display: flex; align-items: flex-start; gap: 10px; flex-wrap: wrap; }
      .ftx-kpi-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
      .ftx-kpi { background: var(--ftx-card); border: 1px solid var(--ftx-line); border-radius: var(--ftx-r-card); padding: 14px 16px; display: flex; flex-direction: column; gap: 6px; min-width: 0; }
      .ftx-kpi-lbl { font-size: 13px; color: var(--ftx-mut); }
      .ftx-kpi-val { font-size: 22px; font-weight: 700; line-height: 1.25; letter-spacing: -0.015em; font-variant-numeric: tabular-nums; display: flex; align-items: baseline; gap: 6px; flex-wrap: wrap; }
      .ftx-kpi-pct { font-size: 13px; font-weight: 500; color: var(--ftx-mut); }
      .ftx-kpi-foot { margin-top: auto; padding-top: 4px; display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap; }
      .ftx-badge { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: var(--ftx-r-pill); font-size: 12px; font-weight: 600; line-height: 1.4; white-space: nowrap; }
      .ftx-badge.sure { background: var(--ftx-p2-bg); color: var(--ftx-ink); }
      .ftx-badge.est { background: var(--ftx-info-bg); color: var(--ftx-info-fg); }
      .ftx-badge.ref { background: var(--ftx-card); color: var(--ftx-mut); border: 1px solid var(--ftx-btn-line); }
      .ftx-badge.net { background: var(--ftx-info-bg); color: var(--ftx-info-fg); padding: 1px 7px; }
      .ftx-badge.ok { background: var(--ftx-ok-bg); color: var(--ftx-ok); }
      .ftx-sev { display: inline-flex; align-items: center; justify-content: center; padding: 2px 9px; border-radius: var(--ftx-r-pill); font-size: 12px; font-weight: 600; line-height: 1.45; white-space: nowrap; background: var(--ftx-p2-bg); color: var(--ftx-p2-fg); }
      .ftx-sev.p0 { background: var(--ftx-p0-bg); color: var(--ftx-p0-fg); }
      .ftx-sev.p1 { background: var(--ftx-p1-bg); color: var(--ftx-p1-fg); }
      .ftx-sev.ok { background: var(--ftx-ok-bg); color: var(--ftx-ok); }
      .ftx-two { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); gap: 12px; align-items: start; }
      .ftx-risk-list { display: flex; flex-direction: column; min-width: 0; }
      .ftx-risk-row { display: grid; grid-template-columns: 88px minmax(0, 1fr) auto; gap: 8px 12px; padding: 12px 0; border-top: 1px solid var(--ftx-line-in); align-items: start; }
      .ftx-risk-row > .ftx-sev { width: 100%; justify-content: center; }
      .ftx-risk-row > div { min-width: 0; overflow-wrap: anywhere; }
      .ftx-risk-ops { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; margin-top: 6px; }
      .ftx-risk-amt { font-size: 14px; font-weight: 600; font-variant-numeric: tabular-nums; text-align: right; white-space: nowrap; }
      .ftx-guide { grid-column: 1 / -1; margin-top: 4px; padding: 10px 12px; border-radius: var(--ftx-r-ctrl); background: var(--ftx-card-sub); border: 1px solid var(--ftx-line-in); font-size: 13px; color: var(--ftx-mut); }
      .ftx-thr-block + .ftx-thr-block { margin-top: 14px; padding-top: 14px; border-top: 1px solid var(--ftx-line-in); }
      .ftx-thr-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 13px; color: var(--ftx-mut); }
      .ftx-thr-big { font-size: 20px; font-weight: 700; margin-top: 4px; line-height: 1.3; font-variant-numeric: tabular-nums; }
      .ftx-thr-big span { font-size: 13px; font-weight: 400; color: var(--ftx-mut); }
      .ftx-thr-track { position: relative; height: 8px; border-radius: var(--ftx-r-pill); background: var(--ftx-track); margin: 8px 0 6px; }
      .ftx-thr-fill { position: absolute; left: 0; top: 0; bottom: 0; border-radius: var(--ftx-r-pill); transition: width 0.35s ease-out; }
      .ftx-thr-mark { position: absolute; top: -3px; bottom: -3px; width: 2px; background: var(--ftx-weak); }
      .ftx-m-grid { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 5px; margin-top: 8px; }
      .ftx-m-cell { text-align: center; font-size: 12px; line-height: 24px; border-radius: var(--ftx-r-ctrl); background: var(--ftx-ok-bg); color: var(--ftx-ok); font-weight: 600; font-variant-numeric: tabular-nums; }
      .ftx-m-cell.miss { background: var(--ftx-p1-bg); color: var(--ftx-p1-fg); border: 1px dashed var(--ftx-p1-line); line-height: 22px; }
      .ftx-m-cell.wait { background: var(--ftx-track); color: var(--ftx-weak); font-weight: 500; }
      .ftx-fold { background: var(--ftx-card); border: 1px solid var(--ftx-line); border-radius: var(--ftx-r-card); overflow: hidden; }
      .ftx-fold-btn { width: 100%; border: none; background: transparent; padding: 13px 16px; display: flex; align-items: center; gap: 10px; text-align: left; cursor: pointer; font-size: 15px; font-weight: 600; color: var(--ftx-ink); }
      .ftx-fold-btn:hover { background: var(--ftx-sec-hover); }
      .ftx-fold-meta { margin-left: auto; font-size: 13px; font-weight: 400; color: var(--ftx-mut); text-align: right; }
      .ftx-fold-body { padding: 12px 16px 16px; border-top: 1px solid var(--ftx-line-in); display: flex; flex-direction: column; gap: 12px; }
      .ftx-chain-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 190px), 1fr)); gap: 10px; }
      .ftx-chain-cell { padding: 12px; border-radius: var(--ftx-r-ctrl); border: 1px solid var(--ftx-line); background: var(--ftx-card-sub); display: flex; flex-direction: column; gap: 4px; min-width: 0; overflow-wrap: anywhere; }
      .ftx-chain-cell.ok { border-color: var(--ftx-ok-line); background: var(--ftx-ok-bg); }
      .ftx-chain-cell.danger { border-color: var(--ftx-p0-line); background: var(--ftx-p0-bg); }
      .ftx-chain-cell.warn { border-color: var(--ftx-p1-line); background: var(--ftx-p1-bg); }
      .ftx-stage3-panel { border: 1px solid var(--ftx-line); border-radius: var(--ftx-r-card); padding: 14px 16px; background: var(--ftx-card); display: flex; flex-direction: column; gap: 12px; }
      .ftx-stage3-cand { border: 1px solid var(--ftx-p1-line); border-radius: var(--ftx-r-ctrl); padding: 10px 12px; background: var(--ftx-p1-bg); display: flex; flex-direction: column; gap: 6px; }
      .ftx-tbl { width: 100%; border-collapse: collapse; font-size: 13px; font-variant-numeric: tabular-nums; }
      .ftx-tbl th { font-size: 12px; color: var(--ftx-mut); padding: 8px; font-weight: 600; border-bottom: 1px solid var(--ftx-line); text-align: right; white-space: nowrap; }
      .ftx-tbl th:first-child, .ftx-tbl td:first-child { text-align: left; padding-left: 0; }
      .ftx-tbl td { padding: 9px 8px; border-bottom: 1px solid var(--ftx-line-in); text-align: right; white-space: nowrap; vertical-align: middle; }
      .ftx-tbl td:last-child, .ftx-tbl th:last-child { padding-right: 0; }
      .ftx-tbl tr:last-child td { border-bottom: none; }
      .ftx-drop { margin-top: 12px; border: 1px dashed var(--ftx-drop-line); border-radius: var(--ftx-r-card); background: var(--ftx-card-sub); padding: 24px 18px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 10px; transition: border-color 0.16s ease-out, background-color 0.16s ease-out; }
      .ftx-drop.is-drag { border-color: var(--ftx-ink); background: var(--ftx-sec-hover); }
      .ftx-tip { padding: 10px 14px; border-radius: var(--ftx-r-ctrl); background: var(--ftx-card-sub); border: 1px solid var(--ftx-line-in); display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--ftx-ink); flex-wrap: wrap; }
      .ftx-chk-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px 16px; font-size: 13px; color: var(--ftx-mut); }
      .ftx-chk-list span { display: inline-flex; align-items: center; gap: 7px; }
      .ftx-chk-list i { width: 5px; height: 5px; border-radius: var(--ftx-r-pill); background: var(--ftx-weak); flex: none; display: inline-block; }
      .ftx-done { text-align: center; padding: 28px 20px; align-items: center; gap: 10px; }
      .ftx-done-circle { width: 52px; height: 52px; border-radius: var(--ftx-r-pill); background: var(--ftx-ok-bg); color: var(--ftx-ok); display: grid; place-items: center; }
      .ftx-done-circle path { stroke-dasharray: 40; stroke-dashoffset: 0; animation: ftxCheck 0.36s ease-out; }
      @keyframes ftxCheck { from { stroke-dashoffset: 40; } to { stroke-dashoffset: 0; } }
      .ftx-yr { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 5px; width: 100%; max-width: 420px; margin-top: 6px; }
      .ftx-yr-cell { font-size: 12px; line-height: 26px; border-radius: var(--ftx-r-ctrl); background: var(--ftx-ok-cell-bg); color: var(--ftx-ok-cell-fg); font-weight: 600; font-variant-numeric: tabular-nums; transition: transform 0.28s ease-out; }
      .ftx-yr-cell.wait { background: var(--ftx-track); color: var(--ftx-weak); }
      .ftx-yr-cell.lit { box-shadow: 0 0 0 2px var(--ftx-ok-line); transform: scale(1.05); }
      .ftx-input { height: 34px; padding: 0 10px; border-radius: var(--ftx-r-ctrl); border: 1px solid var(--ftx-btn-line); background: var(--ftx-card); color: var(--ftx-ink); font-size: 13px; font-variant-numeric: tabular-nums; outline: none; max-width: 100%; min-width: 0; }
      .ftx-input:focus { border-color: var(--ftx-focus); }
      .ftx-menu { position: absolute; top: calc(100% + 6px); right: 0; z-index: 40; min-width: 228px; background: var(--ftx-card); border: 1px solid var(--ftx-line); border-radius: var(--ftx-r-card); box-shadow: var(--ftx-shadow-pop); padding: 6px; display: flex; flex-direction: column; gap: 2px; }
      .ftx-menu-item { border: none; background: transparent; text-align: left; padding: 8px 10px; border-radius: var(--ftx-r-ctrl); font-size: 13px; color: var(--ftx-ink); cursor: pointer; display: flex; justify-content: space-between; align-items: center; }
      .ftx-menu-item:hover:not(:disabled) { background: var(--ftx-sec-hover); }
      .ftx-menu-item:disabled { opacity: 0.48; cursor: not-allowed; }
      .ftx-menu-chk { padding: 8px 10px; border-top: 1px solid var(--ftx-line-in); margin-top: 4px; font-size: 12px; color: var(--ftx-mut); display: flex; align-items: center; gap: 7px; cursor: pointer; }
      .ftx-nav-btn { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 6px; text-align: left; padding: 8px 10px; border: none; border-radius: var(--ftx-r-ctrl); background: transparent; color: var(--ftx-ink); font-size: 13px; font-weight: 500; cursor: pointer; transition: background-color 0.14s ease-out; }
      .ftx-nav-btn:hover { background: var(--ftx-sec-hover); }
      .ftx-nav-btn.is-active { background: var(--ftx-pri-bg); color: var(--ftx-pri-fg); font-weight: 600; }
      .ftx-calc-compare { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 185px), 1fr)); gap: 10px; }
      .ftx-juris-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr)); gap: 12px; }
      .ftx-juris-card { background: var(--ftx-card-sub); border: 1px solid var(--ftx-line); border-radius: var(--ftx-r-card); padding: 14px 16px; display: flex; flex-direction: column; gap: 8px; min-width: 0; }
      .ftx-juris-card.danger { border-color: var(--ftx-p0-line); background: var(--ftx-p0-bg); }
      .ftx-juris-card.ok { border-color: var(--ftx-ok-line); }
      .ftx-lower { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 12px; width: 100%; }
      .ftx-hist-text { min-width: 0; overflow-wrap: anywhere; }
      .ftx-drawer-backdrop { position: fixed; inset: 0; background: rgba(17, 24, 39, 0.30); z-index: 9998; display: flex; justify-content: flex-end; }
      .ftx-drawer { width: min(100%, 420px); height: 100%; background: var(--ftx-card); color: var(--ftx-ink); border-left: 1px solid var(--ftx-line); box-shadow: var(--ftx-shadow-pop); padding: 20px; display: flex; flex-direction: column; gap: 12px; overflow-y: auto; z-index: 9999; }
      .ftx-drawer-hit { background: var(--ftx-card-sub); border: 1px solid var(--ftx-line); border-radius: var(--ftx-r-card); padding: 12px 14px; display: flex; flex-direction: column; gap: 6px; }
      .ftx-kv { display: flex; justify-content: space-between; gap: 12px; padding: 8px 0; border-bottom: 1px solid var(--ftx-line-in); font-size: 13px; }
      .ftx-kv > span:first-child { color: var(--ftx-mut); flex-shrink: 0; }
      .ftx-foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; font-size: 12px; color: var(--ftx-mut); padding-top: 2px; }
      @container ftx (max-width: 920px) { .ftx-reimport-btn { display: none; } .ftx-chip { padding: 0 8px; } .ftx-chip > span { max-width: 128px; } }
      @container ftx (max-width: 760px) { .ftx-kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
      @container ftx (max-width: 560px) { .ftx-two { grid-template-columns: 1fr; } .ftx-chk-list { grid-template-columns: 1fr; } .ftx-risk-row { grid-template-columns: 80px minmax(0, 1fr) auto; } }
      @media (prefers-reduced-motion: reduce) { .ftx-root *, .ftx-root *::before, .ftx-root *::after { animation: none !important; transition: none !important; } }
    `

export function retainStyles() {
  if (typeof document === 'undefined') return
  const id = 'dsh-fintax-styles'
  let el = document.getElementById(id)
  if (!el) {
    el = document.createElement('style')
    el.id = id
    el.textContent = FTX_CSS
    document.head.appendChild(el)
  }
  el.dataset.ftxUsers = String(Number(el.dataset.ftxUsers || 0) + 1)
  return () => {
    const remaining = Number(el.dataset.ftxUsers) - 1
    if (remaining <= 0) el.remove()
    else el.dataset.ftxUsers = String(remaining)
  }
}

