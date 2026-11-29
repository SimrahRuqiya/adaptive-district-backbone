:root {
  font:
    100%/1.45 Inter,
    "Segoe UI",
    Arial,
    sans-serif;
  color: #20332a;
  background: #f4f6f1;
  --ink: #20332a;
  --pine: #193e30;
  --accent: #336f4c;
  --line: #d6dfd3;
  --muted: #57695d;
  --mono: "IBM Plex Mono", Consolas, monospace;
}
* {
  box-sizing: border-box;
}
body,
h1,
h2,
h3,
h4,
p,
dl,
dd {
  margin: 0;
}
button,
select,
input {
  font: inherit;
}
button,
select {
  cursor: pointer;
}
button {
  border: 0;
  background: none;
  color: inherit;
}
button:disabled {
  opacity: 0.45;
  cursor: default;
}
button:focus-visible,
select:focus-visible,
svg:focus-visible,
[tabindex]:focus-visible,
a:focus-visible {
  outline: 3px solid #5f9d73;
  outline-offset: 3px;
}
button:hover:not(:disabled) {
  filter: brightness(0.95);
}
[hidden] {
  display: none !important;
}
i[data-icon] {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}
i[data-icon] svg {
  width: 18px;
  height: 18px;
}
.skip:not(:focus) {
  position: absolute;
  clip-path: inset(50%);
  width: 1px;
  height: 1px;
  overflow: hidden;
}
.skip:focus {
  position: fixed;
  background: white;
  z-index: 10;
  padding: 12px;
}
.mast {
  background: #173c30;
  color: white;
}
.mast-inner,
main {
  max-width: 1450px;
  width: calc(100% - 72px);
  margin: auto;
}
.mast-inner {
  display: flex;
  align-items: center;
  height: 65px;
  gap: 50px;
}
.brand {
  display: flex;
  align-items: center;
  gap: 9px;
  font-size: 1.38rem;
  letter-spacing: -0.055em;
  font-weight: 640;
  white-space: nowrap;
}
.mast nav {
  display: flex;
  height: 100%;
  gap: 24px;
}
.mast nav button {
  font-size: 0.94rem;
  color: #cddbd1;
  padding: 2px 0 0;
  border-bottom: 3px solid transparent;
}
.mast nav button[aria-current] {
  color: white;
  border-color: #cbeaa4;
}
.header-actions {
  margin-left: auto;
  display: flex;
  gap: 8px;
}
.import,
.latest-btn,
.outline-btn,
.control {
  display: inline-flex;
  gap: 7px;
  align-items: center;
  justify-content: center;
  font-size: 0.86rem;
  font-weight: 570;
  padding: 8px 12px;
  border: 1px solid var(--line);
  border-radius: 7px;
  background: white;
}
.import {
  color: white;
  background: transparent;
  border-color: #779284;
}
.import svg {
  width: 16px !important;
}
.page-heading {
  padding: 26px 0 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.kicker {
  font: 650 0.73rem/1.3 var(--mono);
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #5b705e;
}
h1 {
  font-size: clamp(2.1rem, 3vw, 3rem);
  line-height: 1.14;
  letter-spacing: -0.062em;
  font-weight: 610;
  margin-top: 4px;
}
h3 {
  font-size: 1.06rem;
  letter-spacing: -0.025em;
  font-weight: 620;
}
h4 {
  font-size: 1.1rem;
}
.source {
  font-size: 0.88rem;
  font-weight: 550;
  display: flex;
  gap: 8px;
  align-items: center;
  color: var(--muted);
}
.source small,
.tag,
.count {
  font: 550 0.74rem/1.4 var(--mono);
  border-radius: 5px;
  padding: 3px 7px;
  background: #eef3e9;
  color: #406044;
  white-space: nowrap;
}
.source-mark {
  width: 10px;
  height: 10px;
  border: 2px solid #6f856d;
  border-radius: 2px;
}
.hierarchy {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: #fff;
  margin: 0 0 10px;
}
.location {
  position: relative;
  border-right: 1px solid var(--line);
  padding: 7px 15px;
}
.location:last-child {
  border: none;
}
.location label {
  display: flex;
  flex-direction: column;
}
.location label > span {
  color: var(--muted);
  font-size: 0.74rem;
}
.location select {
  font-size: 0.92rem;
  font-weight: 600;
  color: var(--ink);
  appearance: none;
  background: transparent;
  border: 0;
  width: 100%;
  padding: 3px 22px 2px 0;
  text-overflow: ellipsis;
}
.location > i {
  position: absolute;
  right: 13px;
  top: 49%;
  pointer-events: none;
}
.location svg {
  width: 13px !important;
}
.time-dock {
  position: sticky;
  top: 0;
  z-index: 7;
  display: flex;
  gap: 14px;
  align-items: center;
  min-height: 51px;
  padding: 7px 12px;
  background: #fbfdf9;
  border: 1px solid #cbd6c9;
  border-radius: 9px;
  box-shadow: 0 2px 7px #1f43220d;
}
.mode {
  display: flex;
  align-items: center;
  gap: 6px;
  font: 700 0.72rem var(--mono);
  letter-spacing: 0.055em;
  padding: 6px 8px;
  border-radius: 4px;
}
.mode i,
.hvac-state i,
.flag-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
  display: inline-block;
}
.historical {
  background: #f9e9e5;
  color: #9b3f36;
}
.live {
  background: #dbf1df;
  color: #217543;
}
.stale {
  background: #f7ecce;
  color: #7b5818;
}
.dock-date,
.dock-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.dock-date {
  font: 500 0.84rem var(--mono);
}
.dock-date small {
  color: var(--muted);
  font-size: 0.75rem;
}
.dock-actions {
  margin-left: auto;
  gap: 5px;
}
.icon-btn {
  padding: 5px;
  display: grid;
  place-items: center;
  border-radius: 4px;
}
.latest-btn {
  padding: 5px 9px;
  font-size: 0.8rem;
}
.dashboard-section {
  margin: 23px 0 0;
  scroll-margin-top: 73px;
}
.section-title button {
  display: flex;
  align-items: center;
  width: 100%;
  padding: 0 1px 10px;
  text-align: left;
  gap: 10px;
  font-weight: 625;
  font-size: 1.33rem;
  letter-spacing: -0.04em;
}
.section-meta {
  margin-left: auto;
  font-size: 0.8rem;
  color: var(--muted);
  font-weight: 480;
  letter-spacing: 0;
}
.fold {
  display: grid;
  place-items: center;
  color: #55725d;
}
.fold.open {
  transform: rotate(180deg);
}
.fold svg {
  width: 15px !important;
}
.headline-grid,
.sensor-grid,
.detail-grid,
.explorer-grid {
  display: grid;
  gap: 13px;
}
.headline-grid {
  grid-template-columns: 1fr 1.04fr 1.14fr;
}
.sensor-grid {
  margin-top: 12px;
  grid-template-columns: repeat(4, minmax(0, 1fr));
}
.headline-card,
.metric-card,
.panel,
.log {
  border: 1px solid var(--line);
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px #29402705;
}
.headline-card {
  padding: 15px 18px 10px;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.occupied-card {
  background: #214736;
  color: white;
  border-color: #214736;
}
.forecast-card {
  background: #edf3df;
}
.headline-card header,
.metric-card header {
  display: flex;
  align-items: center;
  gap: 8px;
}
.headline-card header h3,
.metric-card h3 {
  font-size: 0.92rem;
}
.headline-card header .tag,
.headline-card header .hint,
.metric-card .hint {
  margin-left: auto;
}
.forecast-card .tag {
  background: #dae7c9;
}
.large-number,
.metric-number {
  font-weight: 570;
  letter-spacing: -0.06em;
  line-height: 1.12;
  font-variant-numeric: tabular-nums;
}
.large-number {
  font-size: clamp(2.3rem, 3.4vw, 3.25rem);
  margin: 10px 0 8px;
}
.large-number small,
.metric-number small {
  font:
    500 0.88rem "Segoe UI",
    sans-serif;
  letter-spacing: 0;
  color: #556a58;
}
.occupied-card .large-number small {
  font-size: 1.4rem;
  color: #c6d9c7;
}
.occ-meter {
  height: 8px;
  border-radius: 4px;
  background: #4b6958;
  overflow: hidden;
}
.occ-meter i {
  display: block;
  height: 100%;
  background: #c3e69b;
  border-radius: inherit;
}
.card-caption {
  font-size: 0.77rem;
  color: var(--muted);
  margin: 5px 0;
}
.occupied-card .card-caption {
  color: #d5e2d1;
}
.flow-line {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.83rem;
}
.flow-line strong {
  font-weight: 620;
}
.hvac-state {
  display: flex;
  align-items: center;
  gap: 9px;
  font-weight: 600;
  font-size: 1.85rem;
  letter-spacing: -0.04em;
  line-height: 1.15;
  margin: 12px 0 6px;
}
.hvac-state i {
  width: 9px;
  height: 9px;
  color: #8a978d;
}
.hvac-state .fan-on {
  color: #5e8d55;
}
.action {
  font-size: 0.91rem;
}
.decision-reason {
  font-size: 0.85rem;
  margin: 4px 0;
  color: var(--muted);
}
.metric-card {
  padding: 13px 15px 9px;
  min-width: 0;
}
.metric-card header > i {
  color: #4d7157;
}
.metric-number {
  font-size: clamp(1.65rem, 2.34vw, 2.3rem);
  margin-top: 9px;
}
.metric-number small {
  font-size: 0.82rem;
}
.micro {
  position: relative;
  color: #4b805d;
  height: 27px;
  margin-top: auto;
}
.micro svg {
  width: 100%;
  height: 100%;
}
.occupied-card .micro {
  color: #c3e69b;
}
.micro-tip,
.hover-tip,
.hint-text {
  background: #203e2e;
  color: #fff;
  border-radius: 5px;
  padding: 6px 8px;
  font-size: 0.75rem;
  pointer-events: none;
  z-index: 4;
  font-weight: 450;
  letter-spacing: 0;
}
.micro-tip {
  position: absolute;
  bottom: 95%;
  left: 0;
  white-space: nowrap;
}
.spark-empty {
  color: var(--muted);
  font-size: 0.76rem;
}
.hint {
  position: relative;
  display: inline-flex;
}
.hint button {
  border: 1px solid currentColor;
  border-radius: 50%;
  font: bold 0.7rem/1 sans-serif;
  width: 16px;
  height: 16px;
  padding: 0;
  opacity: 0.75;
}
.hint-text {
  display: none;
  position: absolute;
  right: 0;
  bottom: 120%;
  width: min(210px, 55vw);
  box-shadow: 0 2px 10px #203e2e35;
}
.hint:hover .hint-text,
.hint:focus-within .hint-text,
.hint-text.shown {
  display: block;
}
.panel,
.log {
  padding: 18px 20px;
  min-width: 0;
}
.panel-heading,
.chart-head,
.log-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.panel-heading p,
.subtext,
.annotation {
  font-size: 0.84rem;
  color: var(--muted);
  margin-top: 3px;
}
.segmented {
  display: flex;
  align-items: center;
  gap: 2px;
  background: #f0f3ec;
  border: 1px solid var(--line);
  border-radius: 7px;
  padding: 3px;
}
.segmented button {
  padding: 4px 10px;
  white-space: nowrap;
  font-size: 0.8rem;
  border-radius: 4px;
}
.segmented button[aria-pressed="true"] {
  background: var(--pine);
  color: white;
}
.plot-legend {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
  font-size: 0.77rem;
  color: var(--muted);
  margin: 14px 0 2px;
}
.plot-legend span {
  display: flex;
  gap: 6px;
  align-items: center;
}
.plot-legend small {
  margin-left: auto;
  font-size: 0.75rem;
}
.solid,
.dotted,
.band {
  width: 18px;
  display: inline-block;
  border-top: 3px solid #286447;
}
.dotted {
  border-top: 3px dotted #486b33;
}
.band {
  border: 0;
  height: 9px;
  border-radius: 2px;
  background: #c8ddbc;
}
.flag-dot {
  color: #ae6324;
}
.plot {
  position: relative;
  min-width: 0;
}
.plot svg {
  display: block;
  cursor: crosshair;
  touch-action: pan-y;
}
.plot text {
  fill: #607063;
  font: 11px var(--mono);
}
.plot .now-label {
  fill: white;
  font-weight: 700;
  font-size: 10px;
}
.hover-tip {
  position: absolute;
  top: 23px;
  white-space: nowrap;
}
.window-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  border-top: 1px solid #e4e9df;
  padding-top: 9px;
  font-size: 0.79rem;
}
.window-nav button,
.map-links button,
.text-btn {
  font-size: 0.82rem;
  color: #345f42;
  font-weight: 570;
  padding: 4px;
}
.window-nav span {
  color: var(--muted);
  font-family: var(--mono);
}
.annotation {
  font-size: 0.76rem;
  margin-top: 9px;
}
.detail-grid {
  grid-template-columns: 1.6fr 1fr;
}
.alerts ul {
  padding: 0;
  list-style: none;
}
.alerts li {
  border-left: 3px solid #bbc9b3;
  padding: 5px 10px;
  margin: 7px 0;
  font-size: 0.88rem;
}
.alerts li.warning {
  border-color: #bc7152;
}
.alerts li strong,
.warn-text {
  color: #943f2d;
}
.alerts li p {
  margin: 3px 0;
}
.quiet-state {
  min-height: 106px;
  display: flex;
  gap: 10px;
  align-items: center;
  color: #486451;
  font-size: 0.93rem;
}
.quiet-state span {
  font-size: 1.25rem;
}
.explorer-grid {
  grid-template-columns: 1.9fr 1fr;
  margin-top: 15px;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid var(--line);
  gap: 0;
}
.map-stage {
  position: relative;
  min-height: 240px;
  background-color: #edf2e9;
  background-image: radial-gradient(#8ca38b66 0.8px, transparent 0.9px);
  background-size: 12px 12px;
}
.map-stage > canvas,
.map-stage > svg {
  position: absolute;
  width: 100%;
  height: 100%;
  inset: 0;
}
.model-object {
  cursor: pointer;
  stroke: #7b9181;
  stroke-linejoin: round;
  stroke-width: 1;
}
.model-object .face-left {
  fill: #b1c1b3;
}
.model-object .face-right {
  fill: #92a998;
}
.model-object .roof {
  fill: #e0e8d8;
}
.model-object.selected .roof,
.model-object:hover .roof {
  fill: #bcd69f;
}
.model-object.selected .face-right {
  fill: #61856b;
}
.model-object text {
  fill: #284a32;
  font: bold 12px var(--mono);
  stroke: none;
}
.map-inspector {
  padding: 16px;
  background: #fbfcf9;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  justify-content: center;
  gap: 7px;
}
.map-inspector p {
  font-size: 0.84rem;
  color: var(--muted);
}
.object-list {
  display: grid;
  gap: 5px;
}
.object-list button {
  display: flex;
  align-items: center;
  gap: 8px;
  text-align: left;
  padding: 6px;
  border-radius: 5px;
}
.object-list button:hover {
  background: #e8eee3;
}
.object-list b {
  font: 0.7rem var(--mono);
  padding: 4px;
  border-radius: 4px;
  background: #e1eadb;
}
.object-list span {
  margin-left: auto;
}
.map-links {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
.map-links button {
  text-decoration: underline;
  text-underline-offset: 3px;
  text-align: left;
}
.provenance {
  display: grid;
  grid-template-columns: 125px 1fr;
  gap: 10px 14px;
  font-size: 0.88rem;
}
.provenance dt {
  font-weight: 620;
}
.provenance dd {
  color: var(--muted);
}
footer {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  color: var(--muted);
  font-size: 0.78rem;
  padding: 19px 0 24px;
  margin-top: 16px;
  border-top: 1px solid var(--line);
}
.notice {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px;
  margin-top: 12px;
  background: #e4efe1;
  border-radius: 7px;
}
.notice.error {
  background: #faeae4;
  color: #883c2f;
}
.log {
  margin-top: 16px;
}
.log h2 {
  font-size: 1.2rem;
}
.file-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.8rem;
  color: var(--muted);
}
.table-scroll {
  overflow: auto;
  margin-top: 16px;
}
table {
  border-collapse: collapse;
  width: 100%;
  font-size: 0.85rem;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
td,
th {
  padding: 10px;
  text-align: right;
  border-bottom: 1px solid var(--line);
}
th {
  background: #eff3ec;
}
td:first-child,
th:first-child {
  text-align: left;
}
td button {
  text-decoration: underline;
  color: #326443;
}
.log-footer {
  font-size: 0.85rem;
  margin-top: 12px;
}
.log-footer > div {
  display: flex;
  gap: 7px;
}
@media (max-width: 990px) {
  .mast-inner,
  main {
    width: calc(100% - 36px);
  }
  .headline-grid {
    gap: 9px;
  }
  .headline-card {
    padding: 12px;
  }
  .headline-card header {
    flex-wrap: wrap;
  }
  .large-number small {
    display: inline-block;
  }
  .detail-grid {
    grid-template-columns: 1.45fr 1fr;
  }
  .panel {
    padding: 15px;
  }
  .mast-inner {
    gap: 24px;
  }
}
@media (max-width: 740px) {
  .mast-inner,
  main {
    width: calc(100% - 24px);
  }
  .mast-inner {
    height: 55px;
    gap: 16px;
  }
  .brand {
    font-size: 1.05rem;
    gap: 5px;
  }
  .brand svg {
    width: 26px;
  }
  .mast nav {
    gap: 12px;
  }
  .mast nav button {
    font-size: 0.82rem;
  }
  .import span {
    display: none;
  }
  .import {
    padding: 7px;
  }
  .headline-grid {
    grid-template-columns: 1fr 1fr;
  }
  .hvac-card {
    grid-column: 1/-1;
    display: grid;
    grid-template-columns: 95px 1fr;
    gap: 2px 12px;
  }
  .hvac-card header {
    grid-column: 1/-1;
  }
  .hvac-state {
    grid-row: 2/4;
    margin: 4px 0;
  }
  .hvac-card .decision-reason,
  .hvac-card .action {
    grid-column: 2;
  }
  .sensor-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 9px;
  }
  .detail-grid {
    grid-template-columns: 1fr;
  }
  .location {
    padding: 7px 9px;
  }
  .location select {
    font-size: 0.82rem;
  }
  .location > i {
    right: 5px;
  }
  .time-dock {
    gap: 8px;
    flex-wrap: wrap;
  }
  .dock-date {
    font-size: 0.78rem;
  }
  .dock-date small {
    display: none;
  }
  .panel-heading {
    flex-wrap: wrap;
  }
  .source {
    font-size: 0.76rem;
    flex-direction: column;
    gap: 3px;
    align-items: flex-end;
  }
  .source-mark {
    display: none;
  }
  .page-heading {
    padding: 20px 0 15px;
  }
  .explorer-grid {
    grid-template-columns: 1.4fr 1fr;
  }
  .window-nav span {
    font-size: 0.72rem;
  }
  .section-meta {
    font-size: 0.76rem;
  }
  .dashboard-section {
    scroll-margin-top: 95px;
  }
  .hint-text {
    width: 160px;
  }
}
@media (max-width: 510px) {
  .mast-inner {
    gap: 9px;
  }
  .mast nav {
    gap: 9px;
  }
  .header-actions {
    gap: 4px;
  }
  .hierarchy {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .location:nth-child(-n + 2) {
    border-bottom: 1px solid var(--line);
  }
  .location:nth-child(2) {
    border-right: none;
  }
  .time-dock {
    row-gap: 4px;
  }
  .dock-actions {
    flex-basis: 100%;
    justify-content: flex-end;
  }
  .headline-grid {
    grid-template-columns: 1fr;
  }
  .hvac-card {
    grid-template-columns: 75px 1fr;
  }
  .headline-card header {
    flex-wrap: nowrap;
  }
  .large-number {
    font-size: 2.25rem;
  }
  .headline-card .micro {
    height: 23px;
  }
  .section-title button {
    font-size: 1.15rem;
  }
  .metric-card {
    padding: 10px;
  }
  .metric-card h3 {
    font-size: 0.82rem;
  }
  .panel {
    padding: 12px;
  }
  .explorer-grid {
    grid-template-columns: 1fr;
  }
  .map-stage {
    min-height: 205px;
  }
  .map-inspector {
    padding: 12px;
  }
  .provenance {
    grid-template-columns: 1fr;
    gap: 4px;
  }
  .provenance dd {
    margin-bottom: 6px;
  }
  .segmented button {
    padding: 4px 8px;
  }
  .window-nav span {
    display: none;
  }
  .panel-heading .segmented {
    max-width: 100%;
    overflow: auto;
  }
  .notice {
    flex-wrap: wrap;
  }
  .log .chart-head {
    flex-wrap: wrap;
  }
}
@media (prefers-reduced-motion: reduce) {
  * {
    scroll-behavior: auto !important;
  }
}
