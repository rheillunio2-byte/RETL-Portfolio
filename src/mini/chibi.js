/* =====================================================================
   Chibi RETL · the 2D character (original SVG, no image assets)
   Black hoodie + pants, messy dark hair, round glasses.
   Variants: "full" (welcome scene), "bust" (launcher), "head" (chat header).
   Expressions are driven by [data-mood] on any ancestor:
   idle · happy · thinking · surprised · wink · sleepy   (+ .is-talking)
   ===================================================================== */
import "./chibi.css";

const VIEW = { full: "0 0 120 170", bust: "10 6 100 106", head: "24 10 72 80" };

const DEFS = `<svg class="cb-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>
  <linearGradient id="cb-g-hoodie" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#241b3a"/><stop offset="1" stop-color="#0c0912"/></linearGradient>
  <linearGradient id="cb-g-skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ecb88c"/><stop offset="1" stop-color="#d69b6c"/></linearGradient>
  <radialGradient id="cb-g-eye" cx=".42" cy=".38" r=".75"><stop offset="0" stop-color="#34456f"/><stop offset=".6" stop-color="#171126"/><stop offset="1" stop-color="#0b0814"/></radialGradient>
  <linearGradient id="cb-g-rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c5a2ff"/><stop offset=".55" stop-color="#7541c7"/><stop offset="1" stop-color="#4da3ff"/></linearGradient>
</defs></svg>`;

export function ensureChibiDefs() {
  if (document.getElementById("cb-defs-host")) return;
  const host = document.createElement("div");
  host.id = "cb-defs-host"; host.setAttribute("aria-hidden", "true");
  host.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
  host.innerHTML = DEFS;
  document.body.appendChild(host);
}

export function chibiSVG(variant = "bust") {
  const full = variant === "full";
  return `<svg class="cb cb-${variant}" viewBox="${VIEW[variant] || VIEW.bust}" aria-hidden="true" focusable="false">
  ${full ? '<ellipse class="cb-shadow" cx="60" cy="164" rx="27" ry="4.2"/>' : ""}
  <g class="cb-bob">
    ${full ? `
    <g class="cb-legs">
      <rect x="45" y="114" width="12" height="38" rx="5.5" fill="#0d0a14" stroke="#241a38"/>
      <rect x="63" y="114" width="12" height="38" rx="5.5" fill="#0d0a14" stroke="#241a38"/>
      <path d="M40 152 h16 q4 0 4 4 v3 h-20 z" fill="#0a0810" stroke="#2c2244"/><rect x="40" y="159" width="20" height="3.2" rx="1.6" fill="#7541c7"/>
      <path d="M80 152 h-16 q-4 0 -4 4 v3 h20 z" fill="#0a0810" stroke="#2c2244"/><rect x="60" y="159" width="20" height="3.2" rx="1.6" fill="#4da3ff"/>
    </g>` : ""}
    <path class="cb-arm-l" d="M39 97 Q30 109 33 122" fill="none" stroke="#2c2244" stroke-width="10.6" stroke-linecap="round"/>
    <path class="cb-arm-l" d="M39 97 Q30 109 33 122" fill="none" stroke="#17122a" stroke-width="8.6" stroke-linecap="round"/>
    <circle class="cb-hand" cx="33" cy="123" r="4.4" fill="#dca077"/>
    <path class="cb-torso" d="M38 102 Q38 89 51 88 H69 Q82 89 82 102 V122 Q82 130 74 130 H46 Q38 130 38 122 Z" fill="url(#cb-g-hoodie)" stroke="#2c2244"/>
    <path d="M45 89 Q60 105 75 89 Q72 84 60 84 Q48 84 45 89Z" fill="#0b0810" stroke="#2c2244"/>
    <path d="M56 97 v10 M64 97 v10" stroke="#9a8fc0" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M47 118 Q60 124 73 118" stroke="#2c2244" fill="none"/>
    <text x="49" y="112" font-size="6.5" font-weight="800" fill="#a875ff" font-family="Manrope,sans-serif">R.</text>
    <g class="cb-arm-r">
      <path d="M81 97 Q90 109 88 122" fill="none" stroke="#2c2244" stroke-width="10.6" stroke-linecap="round"/>
      <path d="M81 97 Q90 109 88 122" fill="none" stroke="#17122a" stroke-width="8.6" stroke-linecap="round"/>
      <circle class="cb-hand" cx="88" cy="123" r="4.4" fill="#dca077"/>
    </g>
    <rect x="54" y="80" width="12" height="11" rx="4" fill="#cf9566"/>
    <g class="cb-head">
      <ellipse cx="30" cy="58" rx="4.2" ry="5.6" fill="#dca077"/><ellipse cx="90" cy="58" rx="4.2" ry="5.6" fill="#dca077"/>
      <ellipse cx="60" cy="56" rx="31" ry="29" fill="url(#cb-g-skin)"/>
      <path d="M27 58 C22 28 40 14 60 14 C82 14 98 28 93 58 C92 50 90 44 86 40 L82 47 L77 38 L70 48 L63 37 L56 48 L49 38 L42 47 L36 39 C31 44 28 50 27 58 Z" fill="#0b0810" stroke="#241a38" stroke-linejoin="round"/>
      <path d="M52 15 Q49 5 58 9 Q61 12 57 15Z" fill="#0b0810"/>
      <path d="M43 22 Q58 15 74 22" stroke="#5a49a0" stroke-width="1.7" fill="none" stroke-linecap="round" opacity=".85"/>
      <g class="cb-eyes">
        <g class="cb-eye"><ellipse class="cb-ball" cx="46" cy="60" rx="4.4" ry="5.8"/><circle class="cb-spark" cx="47.8" cy="57.4" r="1.7"/><circle class="cb-spark" cx="44.2" cy="63" r=".9"/></g>
        <g class="cb-eye cb-eye-r"><ellipse class="cb-ball" cx="74" cy="60" rx="4.4" ry="5.8"/><circle class="cb-spark" cx="75.8" cy="57.4" r="1.7"/><circle class="cb-spark" cx="72.2" cy="63" r=".9"/></g>
        <path class="cb-arc cb-arc-l" d="M41 62 Q46 54 51 62"/><path class="cb-arc cb-arc-r" d="M69 62 Q74 54 79 62"/>
      </g>
      <g class="cb-glasses"><circle cx="46" cy="59" r="10.4"/><circle cx="74" cy="59" r="10.4"/><path d="M56.4 57.5 Q60 55 63.6 57.5"/><path d="M35.8 57 L31 55.5"/><path d="M84.2 57 L89 55.5"/></g>
      <path d="M60 65 q-1.6 3 1 3.6" stroke="#b27a52" fill="none" stroke-width="1.2" stroke-linecap="round"/>
      <path class="cb-mouth cb-m-smile" d="M53 72 Q60 78 67 72"/>
      <g class="cb-mouth cb-m-grin"><path d="M52 71 Q60 83 68 71 Z" fill="#3a1420"/><ellipse cx="60" cy="77.4" rx="4" ry="2.2" fill="#e0607a"/></g>
      <ellipse class="cb-mouth cb-m-o" cx="60" cy="75" rx="3.2" ry="4" fill="#3a1420"/>
      <path class="cb-mouth cb-m-flat" d="M54 74 H66"/>
      <ellipse class="cb-mouth cb-m-talk" cx="60" cy="74.5" rx="4.2" ry="3" fill="#3a1420"/>
      <ellipse class="cb-blush" cx="36" cy="70" rx="4.2" ry="2.5"/><ellipse class="cb-blush" cx="84" cy="70" rx="4.2" ry="2.5"/>
      <g class="cb-think"><circle cx="98" cy="30" r="2"/><circle cx="104" cy="21" r="2.6"/><circle cx="111" cy="10" r="3.2"/></g>
    </g>
  </g>
</svg>`;
}
