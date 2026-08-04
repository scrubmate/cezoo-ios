
(() => {
  "use strict";

  /* =========================================
     CEZOO GIFT POPUP
     HTML required:
     <div id="cezooGiftPopup"></div>
  ========================================= */

  /*
   The page currently loads an older gift file before this file.
   Do not return when the old file has already set the flag.
   This file replaces the old popup safely.
  */

  window.cezooGiftPopupLoaded = true;
  window.cezooGiftPopupVersion = "supabase-safe-four-day-v9-open-after-assets-ready";

  const oldGiftStyle =
    document.getElementById("cezooGiftPopupStyle");

  if (oldGiftStyle) {
    oldGiftStyle.remove();
  }

  /* =========================================
     PRODUCT ROW CONFIGURATION

     You can replace these IDs later.
     The products are loaded from your existing
     Supabase tables.
  ========================================= */

  const CEZOO_GIFT_PRODUCT_ROWS =
    window.cezooGiftProductRows || [
      {
        table: "cezoogroceries",
        ids: [738,739,740,741,742,743,744,745,746,202,214,216]
      },
      {
        table: "cezoogroceries",
        ids: [271,277,281,283,287,621,623,627,625,217,219]
      }
    ];

  /* =========================================
     LOAD BANGERS FONT
  ========================================= */

  if (!document.getElementById("cezooGiftFont")) {
    const fontLink = document.createElement("link");

    fontLink.id = "cezooGiftFont";
    fontLink.rel = "stylesheet";
    fontLink.href =
      "https://fonts.googleapis.com/css2?family=Bangers&display=swap";

    document.head.appendChild(fontLink);
  }

  /* =========================================
     CREATE ALL CSS FROM JAVASCRIPT
  ========================================= */

  if (!document.getElementById("cezooGiftPopupStyle")) {
    const style = document.createElement("style");

    style.id = "cezooGiftPopupStyle";

    style.textContent = `
      #cezooGiftPopup,
      #cezooGiftPopup * {
        box-sizing: border-box;
      }

      #cezooGiftPopup {
        position: relative;
        z-index: 99999999999;
      }

      .cezooGiftOverlay {
        position: fixed;
        inset: 0;
        z-index: 9999999999999;

        display: flex;
        align-items: flex-end;
        justify-content: center;

        background: rgba(0, 0, 0, 0.45);

        opacity: 0;
        visibility: hidden;

        transition:
          opacity 0.3s ease,
          visibility 0.3s ease;
      }

      .cezooGiftOverlay.active {
        opacity: 1;
        visibility: visible;
      }

      .cezooGiftSheet {
        position: relative;

        width: 100%;
        max-width: 500px;
        min-height: 480px;
        max-height: 88vh;

        padding: 24px 20px 30px;

        overflow-x: hidden;
        overflow-y: auto;
        overscroll-behavior: contain;
        -webkit-overflow-scrolling: touch;

        background: #ffffff;
        border-radius: 28px 28px 0 0;

        transform: translateY(100%);
        transition:
          transform 0.4s ease,
          min-height 0.35s ease;
      }

      .cezooGiftOverlay.active .cezooGiftSheet {
        transform: translateY(0);
      }

      .cezooGiftSheet.claimed {
        min-height: 620px;
        height: min(82vh, 680px);
      }

      #cezooGiftPopup .cezooGiftClose {
        position: absolute !important;
        top: 13px !important;
        right: 16px !important;
        left: auto !important;
        bottom: auto !important;
        z-index: 1000 !important;

        display: block !important;

        width: auto !important;
        height: auto !important;

        margin: 0 !important;
        padding: 0 !important;

        border: 0 !important;
        border-radius: 0 !important;
        outline: 0 !important;

        background: transparent !important;
        color: #222 !important;
        box-shadow: none !important;

        font-family: Arial, sans-serif !important;
        font-size: 34px !important;
        font-weight: 400 !important;
        line-height: 1 !important;
        text-align: center !important;

        transform: none !important;
        appearance: none !important;
        -webkit-appearance: none !important;

        cursor: pointer !important;
        -webkit-tap-highlight-color: transparent;
      }

      #cezooGiftPopup .cezooGiftClose::before,
      #cezooGiftPopup .cezooGiftClose::after {
        content: none !important;
        display: none !important;
      }

      .cezooGiftHandle {
        width: 45px;
        height: 5px;

        margin: 0 auto 20px;

        background: #dddddd;
        border-radius: 10px;

        transition:
          opacity 0.3s ease,
          transform 0.3s ease;
      }

      .cezooGiftTopImage {
        display: block;

        width: 100%;
        height: 190px;

        margin: 0 auto 10px;

        object-fit: contain;

        transition:
          opacity 0.3s ease,
          transform 0.3s ease,
          visibility 0.3s ease;
      }

      .cezooGiftImageArea {
        position: relative;

        display: flex;
        align-items: center;
        justify-content: center;

        width: 220px;
        height: 220px;

        margin: 0 auto;

        cursor: pointer;

        transition:
          opacity 0.3s ease,
          transform 0.3s ease,
          visibility 0.3s ease;

        -webkit-tap-highlight-color: transparent;
      }

      .cezooGiftMainImage {
        position: relative;
        z-index: 2;

        width: 145px;
        height: 145px;

        object-fit: contain;

        user-select: none;
        -webkit-user-drag: none;

        transform-origin: center bottom;

        animation:
          cezooGiftShake 1.1s ease-in-out infinite;
      }

      .cezooGiftStar {
        position: absolute;
        z-index: 1;

        color: #ffc107;

        pointer-events: none;

        animation:
          cezooStarBlink 1.3s ease-in-out infinite;
      }

      .cezooGiftStar:nth-child(1) {
        top: 25px;
        left: 25px;
        font-size: 28px;
      }

      .cezooGiftStar:nth-child(2) {
        top: 20px;
        right: 30px;
        font-size: 20px;
        animation-delay: 0.2s;
      }

      .cezooGiftStar:nth-child(3) {
        top: 105px;
        left: 5px;
        font-size: 20px;
        animation-delay: 0.4s;
      }

      .cezooGiftStar:nth-child(4) {
        top: 110px;
        right: 4px;
        font-size: 32px;
        animation-delay: 0.6s;
      }

      .cezooGiftStar:nth-child(5) {
        bottom: 25px;
        left: 40px;
        font-size: 25px;
        animation-delay: 0.8s;
      }

      .cezooGiftStar:nth-child(6) {
        right: 40px;
        bottom: 20px;
        font-size: 20px;
        animation-delay: 1s;
      }

      .cezooGiftStar:nth-child(7) {
        top: 5px;
        left: 102px;
        font-size: 16px;
        animation-delay: 0.5s;
      }

      .cezooGiftClaimText {
        display: block;

        width: 100%;

        margin: 20px 0 0;

        text-align: center;

        color: #ff3d00;

        font-family: "Bangers", cursive;
        font-size: 42px;
        font-weight: 400;
        letter-spacing: 2px;
        line-height: 1.1;

        animation:
          cezooClaimShake 0.7s infinite;

        transition:
          opacity 0.3s ease,
          transform 0.3s ease,
          visibility 0.3s ease;
      }

      .cezooGiftBlast {
        position: absolute;
        top: 50%;
        left: 50%;
        z-index: 80;

        width: 20px;
        height: 20px;

        pointer-events: none;

        transform: translate(-50%, -50%);
      }

      .cezooBlastParticle {
        position: absolute;
        top: 50%;
        left: 50%;

        width: 14px;
        height: 14px;

        opacity: 0;

        border-radius: 50%;
      }

      /* =========================================
         5-SECOND RIBBON CELEBRATION
      ========================================= */

      .cezooGiftCelebration {
        position: absolute;
        inset: 0;
        z-index: 60;

        display: flex;
        align-items: center;
        justify-content: center;

        overflow: hidden;

        opacity: 0;
        visibility: hidden;
        pointer-events: none;

        background: #ffffff;

        transition: opacity 0.25s ease, visibility 0.25s ease;
      }

      .cezooGiftSheet.celebrating .cezooGiftCelebration {
        opacity: 1;
        visibility: visible;
        pointer-events: auto;
      }

     .cezooGiftCelebrationImage {
    display: block;

    width: auto;
    max-width: 98%;

    height: auto;
    max-height: 92%;

    object-fit: contain;

    margin: auto;

    user-select: none;
    -webkit-user-drag: none;

    animation: cezooCelebrationImagePop .72s cubic-bezier(.2,1.35,.35,1) both;
}
.cezooGiftCelebration::before,
.cezooGiftCelebration::after{
    content:"";
    position:absolute;
    left:0;
    width:100%;
    height:80px;
    z-index:5;
    pointer-events:none;
}

.cezooGiftCelebration::before{
    top:0;
    background:linear-gradient(
        to bottom,
        #ffffff 0%,
        rgba(255,255,255,.95) 20%,
        rgba(255,255,255,.7) 45%,
        rgba(255,255,255,0) 100%
    );
}

.cezooGiftCelebration::after{
    bottom:0;
    background:linear-gradient(
        to top,
        #ffffff 0%,
        rgba(255,255,255,.95) 20%,
        rgba(255,255,255,.7) 45%,
        rgba(255,255,255,0) 100%
    );
}
      .cezooGiftRibbonRain {
        position: absolute;
        inset: -25% 0 0;
        z-index: 3;
        overflow: hidden;
        pointer-events: none;
      }

      .cezooGiftRibbon {
        position: absolute;
        top: -18%;
        left: var(--left);

        width: var(--width);
        height: var(--height);

        opacity: 0;
        border-radius: 3px;
        background: var(--ribbon-color);

        transform: translate3d(0, -40px, 0) rotate(0deg);
        animation:
          cezooRibbonFall var(--duration) linear var(--delay) infinite,
          cezooRibbonTwist 0.65s ease-in-out var(--delay) infinite alternate;
      }

      .cezooGiftRibbon:nth-child(3n) {
        border-radius: 50%;
      }

      .cezooGiftRibbon:nth-child(4n) {
        clip-path: polygon(0 0, 100% 15%, 72% 100%, 15% 84%);
      }

      .cezooGiftSheet.celebrating .cezooGiftHandle,
      .cezooGiftSheet.celebrating .cezooGiftTopImage,
      .cezooGiftSheet.celebrating .cezooGiftImageArea,
      .cezooGiftSheet.celebrating .cezooGiftClaimText {
        opacity: 0;
        visibility: hidden;
        transform: scale(0.72);
        pointer-events: none;
      }

      /* =========================================
         PRODUCT RESULT AREA
      ========================================= */

      .cezooGiftProductsResult {
        position: absolute;
        inset: 0;
        z-index: 20;

        display: flex;
        flex-direction: column;

        padding: 92px 12px 18px;

        opacity: 0;
        visibility: hidden;

        background: #ffffff;

        transform: scale(0.92);

        transition:
          opacity 0.4s ease,
          transform 0.4s ease,
          visibility 0.4s ease;
      }

      .cezooGiftCornerImage {
        position: absolute;
        top: 12px;
        z-index: 25;

        width: 78px;
        height: 78px;

        object-fit: contain;

        pointer-events: none;
        user-select: none;
        -webkit-user-drag: none;

        animation:
          cezooGiftCornerFloat 1.6s ease-in-out infinite;
      }

      .cezooGiftCornerLeft {
        left: 14px;
        transform: rotate(-10deg);
      }

      .cezooGiftCornerRight {
        right: 58px;
        transform: rotate(10deg);
        animation-delay: 0.25s;
      }

      .cezooGiftProductsScroll {
        width: 100%;
        height: 100%;

        overflow-y: auto;
        overflow-x: hidden;

        padding-bottom: 12px;

        -webkit-overflow-scrolling: touch;
        scrollbar-width: none;
        overscroll-behavior: contain;
      }

      .cezooGiftProductsScroll::-webkit-scrollbar {
        display: none;
      }

      /*
       Every section is one horizontal scrolling row.
       Exactly two complete product cards are visible.
      */
      .cezooGiftProductRow {
        position: relative;

        display: flex;
        align-items: flex-start;
        gap: 12px;

        width: 100%;

        padding: 18px 2px 30px;

        overflow-x: auto;
        overflow-y: hidden;

        scroll-snap-type: x mandatory;
        scroll-padding-inline: 2px;

        -webkit-overflow-scrolling: touch;
        scrollbar-width: none;
        overscroll-behavior-x: contain;
      }

      .cezooGiftProductRow::-webkit-scrollbar {
        display: none;
      }

      /*
       Curved scrolling guide line behind the cards.
       It stays inside the horizontal product row.
      */
      .cezooGiftProductRow::before {
        content: "";

        position: absolute;
        left: 4%;
        right: 4%;
        bottom: 8px;
        z-index: 0;

        height: 34px;

        border-top: 3px solid #ffd44d;
        border-radius: 50% 50% 0 0 / 100% 100% 0 0;

        opacity: 0.9;
        pointer-events: none;
      }

      .cezooGiftProductRow::after {
        content: "";

        position: absolute;
        left: 50%;
        bottom: 35px;
        z-index: 0;

        width: 8px;
        height: 8px;

        border-radius: 50%;
        background: #ffb800;

        transform: translateX(-50%);
        box-shadow:
          -92px 14px 0 -1px #ffd44d,
          92px 14px 0 -1px #ffd44d;

        pointer-events: none;
      }

      .cezooGiftProductRow + .cezooGiftProductRow {
        margin-top: 4px;
        padding-top: 22px;

        border-top: 1px solid #f1f1f1;
      }

      .cezooGiftProductRow .productCard {
        position: relative;
        z-index: 2;

        flex: 0 0 calc((100% - 12px) / 2);
        width: calc((100% - 12px) / 2);
        min-width: 0;

        padding: 8px;

        border: 1px solid #f1f1f1;
        border-radius: 16px;

        background: #ffffff;

        box-shadow: 0 3px 10px rgba(0, 0, 0, 0.05);

        scroll-snap-align: start;
        scroll-snap-stop: always;
      }

      .cezooGiftProductRow .productImageWrap {
        position: relative;

        display: flex;
        align-items: center;
        justify-content: center;

        width: 100%;
        height: 126px;

        margin-bottom: 7px;

        border-radius: 12px;
        background: #ffffff;
      }

      .cezooGiftProductRow .productImage {
        display: block;

        width: 92%;
        height: 92%;

        object-fit: contain;

        user-select: none;
        -webkit-user-drag: none;
      }

      .cezooGiftProductRow .addBtn {
        position: absolute;
        right: 2px;
        bottom: 2px;

        display: flex;
        align-items: center;
        justify-content: center;

        width: 32px;
        height: 32px;

        padding: 0;

        border: 1px solid #dff5e8;
        border-radius: 10px;

        outline: none;
        background: #f8fffb;
        color: #0bd957;

        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);

        line-height: 1;
        cursor: pointer;

        transition: 0.2s ease;

        -webkit-tap-highlight-color: transparent;
      }

      .cezooGiftProductRow .addBtn > span {
        font-size: 18px;
        font-weight: 700;
        line-height: 1;
      }

      .cezooGiftProductRow .addBtn.qtyMode {
        width: 70px;

        justify-content: space-between;

        padding: 0 7px;
      }

      .cezooGiftProductRow .addBtn.qtyMode button {
        display: flex;
        align-items: center;
        justify-content: center;

        width: 18px;
        height: 18px;

        padding: 0;
        margin: 0;

        border: 0;
        outline: 0;
        background: transparent;
        color: #0bd957;

        font-size: 18px;
        font-weight: 800;
        line-height: 18px;

        cursor: pointer;
      }

      .cezooGiftProductRow .addBtn.qtyMode .qty {
        display: flex;
        align-items: center;
        justify-content: center;

        min-width: 14px;

        color: #111;

        font-size: 13px;
        font-weight: 800;
        line-height: 1;
      }

      .cezooGiftProductRow .productInfo {
        padding-left: 3px;

        text-align: left;
      }

      .cezooGiftProductRow .priceRow {
        display: flex;
        align-items: center;
        gap: 4px;

        margin-bottom: 3px;
      }

      .cezooGiftProductRow .discountPrice {
        padding: 2px 6px;

        border-radius: 6px;

        background: #f5f6f7;
        color: #111;

        font-size: 13px;
        font-weight: 900;
      }

      .cezooGiftProductRow .originalPrice {
        color: #999;

        font-size: 8px;
        text-decoration: line-through;
      }

      .cezooGiftProductRow .productName {
        width: 100%;

        margin-bottom: 2px;

        overflow: hidden;

        color: #111;

        font-size: 11px;
        font-weight: 700;
        line-height: 1.35;

        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
      }

      .cezooGiftProductRow .productNameTelugu {
        width: 100%;

        margin-bottom: 2px;

        overflow: hidden;

        color: #555;

        font-size: 9px;
        font-weight: 600;
        line-height: 1.25;

        white-space: nowrap;
        text-overflow: ellipsis;
      }

      .cezooGiftProductRow .productQty {
        color: #666;

        font-size: 10px;
        font-weight: 600;
      }

      /* Loading cards */

      .cezooGiftShimmerCard {
        position: relative;
        z-index: 2;

        flex: 0 0 calc((100% - 12px) / 2);
        width: calc((100% - 12px) / 2);
        min-width: 0;

        padding: 8px;

        border: 1px solid #f1f1f1;
        border-radius: 16px;
        background: #ffffff;

        scroll-snap-align: start;
      }

      .cezooGiftShimmerImage,
      .cezooGiftShimmerPrice,
      .cezooGiftShimmerName,
      .cezooGiftShimmerQty {
        position: relative;

        overflow: hidden;

        border-radius: 8px;
        background: #f1f1f1;
      }

      .cezooGiftShimmerImage {
        height: 126px;
      }

      .cezooGiftShimmerPrice {
        width: 55px;
        height: 20px;

        margin-top: 4px;
      }

      .cezooGiftShimmerName {
        width: 90px;
        height: 13px;

        margin-top: 7px;
      }

      .cezooGiftShimmerQty {
        width: 45px;
        height: 10px;

        margin-top: 5px;
      }

      .cezooGiftShimmerImage::after,
      .cezooGiftShimmerPrice::after,
      .cezooGiftShimmerName::after,
      .cezooGiftShimmerQty::after {
        content: "";

        position: absolute;
        inset: 0;

        background:
          linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.85),
            transparent
          );

        transform: translateX(-100%);

        animation:
          cezooGiftShimmerMove 1s infinite;
      }

      .cezooGiftProductsMessage {
        display: flex;
        align-items: center;
        justify-content: center;

        width: 100%;
        min-height: 115px;

        padding: 20px;

        color: #777;

        font-family: Arial, sans-serif;
        font-size: 13px;
        font-weight: 600;
        text-align: center;
      }

      /* Hide first screen after gift claim */

      .cezooGiftSheet.claimed .cezooGiftHandle,
      .cezooGiftSheet.claimed .cezooGiftTopImage,
      .cezooGiftSheet.claimed .cezooGiftImageArea,
      .cezooGiftSheet.claimed .cezooGiftClaimText {
        opacity: 0;
        visibility: hidden;

        transform: scale(0.6);

        pointer-events: none;
      }

      .cezooGiftSheet.claimed .cezooGiftProductsResult {
        opacity: 1;
        visibility: visible;

        transform: scale(1);
        animation: cezooGiftProductsRise 0.72s cubic-bezier(0.22, 1, 0.36, 1) both;
      }

      .cezooGiftSheet.claimed .cezooGiftCelebration {
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
      }

      .cezooGiftSheet.claiming {
        animation: cezooGiftSheetLift 0.68s cubic-bezier(0.22, 1, 0.36, 1) both;
      }

      .cezooGiftSheet.claiming .cezooGiftHandle {
        animation: cezooGiftHandleFade 0.38s ease forwards;
      }

      .cezooGiftSheet.claiming .cezooGiftTopImage {
        animation: cezooGiftTopExit 0.48s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }

      .cezooGiftSheet.claiming .cezooGiftImageArea {
        animation: cezooGiftCenterExit 0.58s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }

      .cezooGiftSheet.claiming .cezooGiftClaimText {
        animation: cezooGiftTextExit 0.44s ease forwards;
      }

      .cezooGiftSheet.claimed .cezooGiftProductRow {
        animation: cezooGiftRowReveal 0.58s cubic-bezier(0.22, 1, 0.36, 1) both;
      }

      .cezooGiftSheet.claimed .cezooGiftProductRow:nth-child(2) {
        animation-delay: 0.1s;
      }

      /* Blast animation */

      .cezooGiftSheet.blasting .cezooGiftMainImage {
        animation:
          cezooGiftOpenBlast 0.55s ease forwards;
      }

      .cezooGiftSheet.blasting .cezooBlastParticle {
        animation:
          cezooParticleBlast 0.7s ease-out forwards;
      }

      .cezooGiftSheet.blasting
      .cezooBlastParticle:nth-child(1) {
        --cezoo-x: -120px;
        --cezoo-y: -90px;
        background: #ff3d00;
      }

      .cezooGiftSheet.blasting
      .cezooBlastParticle:nth-child(2) {
        --cezoo-x: 120px;
        --cezoo-y: -100px;
        background: #ffc107;
        animation-delay: 0.03s;
      }

      .cezooGiftSheet.blasting
      .cezooBlastParticle:nth-child(3) {
        --cezoo-x: -135px;
        --cezoo-y: 20px;
        background: #00bcd4;
        animation-delay: 0.06s;
      }

      .cezooGiftSheet.blasting
      .cezooBlastParticle:nth-child(4) {
        --cezoo-x: 135px;
        --cezoo-y: 35px;
        background: #e91e63;
        animation-delay: 0.09s;
      }

      .cezooGiftSheet.blasting
      .cezooBlastParticle:nth-child(5) {
        --cezoo-x: -90px;
        --cezoo-y: 110px;
        background: #9c27b0;
        animation-delay: 0.12s;
      }

      .cezooGiftSheet.blasting
      .cezooBlastParticle:nth-child(6) {
        --cezoo-x: 95px;
        --cezoo-y: 110px;
        background: #4caf50;
        animation-delay: 0.15s;
      }

      .cezooGiftSheet.blasting
      .cezooBlastParticle:nth-child(7) {
        --cezoo-x: 0;
        --cezoo-y: -145px;
        background: #ff9800;
        animation-delay: 0.18s;
      }

      .cezooGiftSheet.blasting
      .cezooBlastParticle:nth-child(8) {
        --cezoo-x: 0;
        --cezoo-y: 145px;
        background: #2196f3;
        animation-delay: 0.21s;
      }

      @keyframes cezooGiftShake {
        0%,
        100% {
          transform:
            translateX(0)
            translateY(0)
            rotate(0deg)
            scale(1);
        }

        10% {
          transform:
            translateX(-8px)
            translateY(-3px)
            rotate(-6deg)
            scale(1.02);
        }

        20% {
          transform:
            translateX(8px)
            translateY(-5px)
            rotate(6deg)
            scale(1.04);
        }

        30% {
          transform:
            translateX(-7px)
            translateY(-3px)
            rotate(-5deg)
            scale(1.03);
        }

        40% {
          transform:
            translateX(7px)
            translateY(-5px)
            rotate(5deg)
            scale(1.04);
        }

        50% {
          transform:
            translateX(-4px)
            translateY(-2px)
            rotate(-3deg)
            scale(1.02);
        }

        60% {
          transform:
            translateX(4px)
            translateY(-3px)
            rotate(3deg)
            scale(1.02);
        }

        75% {
          transform:
            translateX(0)
            translateY(-10px)
            rotate(0deg)
            scale(1.07);
        }

        90% {
          transform:
            translateX(0)
            translateY(0)
            rotate(0deg)
            scale(1);
        }
      }

      @keyframes cezooGiftSheetLift {
        0% {
          transform: translateY(0) scale(1);
          border-radius: 28px 28px 0 0;
        }

        45% {
          transform: translateY(-14px) scale(0.985);
          border-radius: 32px 32px 0 0;
        }

        100% {
          transform: translateY(0) scale(1);
          border-radius: 28px 28px 0 0;
        }
      }

      @keyframes cezooCelebrationImagePop {
        0% {
          opacity: 0;
          transform: translateY(34px) scale(0.55) rotate(-5deg);
        }

        62% {
          opacity: 1;
          transform: translateY(-8px) scale(1.08) rotate(2deg);
        }

        100% {
          opacity: 1;
          transform: translateY(0) scale(1) rotate(0deg);
        }
      }

      @keyframes cezooRibbonFall {
        0% {
          opacity: 0;
          transform: translate3d(0, -40px, 0) rotate(0deg);
        }

        8% {
          opacity: 1;
        }

        100% {
          opacity: 0.95;
          transform: translate3d(var(--drift), 125vh, 0) rotate(var(--rotate));
        }
      }

      @keyframes cezooRibbonTwist {
        from {
          margin-left: -6px;
        }

        to {
          margin-left: 10px;
        }
      }

      @keyframes cezooGiftHandleFade {
        to {
          opacity: 0;
          transform: translateY(-10px) scaleX(0.6);
        }
      }

      @keyframes cezooGiftTopExit {
        0% {
          opacity: 1;
          transform: translateY(0) scale(1);
        }

        100% {
          opacity: 0;
          transform: translateY(-42px) scale(0.88);
        }
      }

      @keyframes cezooGiftCenterExit {
        0% {
          opacity: 1;
          transform: translateY(0) scale(1);
        }

        55% {
          opacity: 1;
          transform: translateY(-18px) scale(1.08);
        }

        100% {
          opacity: 0;
          transform: translateY(56px) scale(0.72);
        }
      }

      @keyframes cezooGiftTextExit {
        0% {
          opacity: 1;
          transform: translateY(0) scale(1);
        }

        100% {
          opacity: 0;
          transform: translateY(32px) scale(0.82);
        }
      }

      @keyframes cezooGiftProductsRise {
        0% {
          opacity: 0;
          transform: translateY(100%) scale(0.98);
        }

        70% {
          opacity: 1;
          transform: translateY(-10px) scale(1.005);
        }

        100% {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }

      @keyframes cezooGiftRowReveal {
        0% {
          opacity: 0;
          transform: translateY(28px) scale(0.97);
        }

        100% {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }

      @keyframes cezooGiftOpenBlast {
        0% {
          opacity: 1;
          transform: scale(1) rotate(0deg);
        }

        50% {
          opacity: 1;
          transform: scale(1.35) rotate(10deg);
        }

        100% {
          opacity: 0;
          transform: scale(2.5) rotate(-10deg);
        }
      }

      @keyframes cezooParticleBlast {
        0% {
          opacity: 1;

          transform:
            translate(-50%, -50%)
            scale(0.4);
        }

        100% {
          opacity: 0;

          transform:
            translate(
              calc(-50% + var(--cezoo-x)),
              calc(-50% + var(--cezoo-y))
            )
            scale(1.5);
        }
      }

      @keyframes cezooStarBlink {
        0%,
        100% {
          opacity: 0.3;
          transform: scale(0.7) rotate(0deg);
        }

        50% {
          opacity: 1;
          transform: scale(1.2) rotate(20deg);
        }
      }

      @keyframes cezooClaimShake {
        0%,
        100% {
          transform: translateX(0);
        }

        15% {
          transform: translateX(-8px) rotate(-5deg);
        }

        30% {
          transform: translateX(8px) rotate(5deg);
        }

        45% {
          transform: translateX(-6px) rotate(-4deg);
        }

        60% {
          transform: translateX(6px) rotate(4deg);
        }

        75% {
          transform: translateX(-3px);
        }
      }

      @keyframes cezooGiftCornerFloat {
        0%,
        100% {
          margin-top: 0;
        }

        50% {
          margin-top: -7px;
        }
      }

      @keyframes cezooGiftShimmerMove {
        100% {
          transform: translateX(100%);
        }
      }

      @media (max-width: 400px) {
        .cezooGiftSheet {
          min-height: 470px;
        }

        .cezooGiftSheet.claimed {
          min-height: 560px;
          height: 82vh;
        }

        .cezooGiftTopImage {
          height: 180px;
        }

        .cezooGiftImageArea {
          width: 200px;
          height: 200px;
        }

        .cezooGiftMainImage {
          width: 135px;
          height: 135px;
        }

        .cezooGiftClaimText {
          font-size: 38px;
        }

        .cezooGiftProductsResult {
          padding-top: 86px;
        }

        .cezooGiftCornerImage {
          width: 70px;
          height: 70px;
        }

        .cezooGiftCornerLeft {
          left: 10px;
        }

        .cezooGiftCornerRight {
          right: 52px;
        }

        .cezooGiftProductRow {
          gap: 10px;
          padding-left: 2px;
          padding-right: 2px;
        }

        .cezooGiftProductRow .productCard,
        .cezooGiftShimmerCard {
          flex-basis: calc((100% - 10px) / 2);
          width: calc((100% - 10px) / 2);
        }

        .cezooGiftProductRow .productImageWrap {
          height: 112px;
        }
      }
    `;

    document.head.appendChild(style);
  }

  /* =========================================
     FIND THE ONE HTML DIV
  ========================================= */

  const root =
    document.getElementById("cezooGiftPopup");

  if (!root) {
    console.error(
      'CEZOO Gift: Add <div id="cezooGiftPopup"></div>'
    );

    return;
  }

  /* =========================================
     CREATE ALL POPUP HTML FROM JAVASCRIPT
  ========================================= */

  root.replaceChildren();

  root.innerHTML = `
    <div
      class="cezooGiftOverlay"
      id="cezooGiftOverlay"
    >
      <div
        class="cezooGiftSheet"
        id="cezooGiftSheet"
      >
        <button
          type="button"
          class="cezooGiftClose"
          id="cezooGiftClose"
          aria-label="Close"
        >
          ×
        </button>

        <div class="cezooGiftHandle"></div>

        <img
          src="4.png"
          alt="CEZOO Gift Offer"
          class="cezooGiftTopImage"
          decoding="async"
        >

        <div
          class="cezooGiftImageArea"
          id="cezooGiftImageArea"
          role="button"
          tabindex="0"
          aria-label="Claim gift"
        >
          <span class="cezooGiftStar">★</span>
          <span class="cezooGiftStar">✦</span>
          <span class="cezooGiftStar">★</span>
          <span class="cezooGiftStar">✦</span>
          <span class="cezooGiftStar">★</span>
          <span class="cezooGiftStar">✦</span>
          <span class="cezooGiftStar">★</span>

          <img
            src="gift.webp"
            alt="Gift"
            class="cezooGiftMainImage"
            decoding="async"
          >
        </div>

        <h2 class="cezooGiftClaimText">
          SHAKE TO CLAIM
        </h2>

        <div class="cezooGiftBlast">
          <span class="cezooBlastParticle"></span>
          <span class="cezooBlastParticle"></span>
          <span class="cezooBlastParticle"></span>
          <span class="cezooBlastParticle"></span>
          <span class="cezooBlastParticle"></span>
          <span class="cezooBlastParticle"></span>
          <span class="cezooBlastParticle"></span>
          <span class="cezooBlastParticle"></span>
        </div>

        <div
          class="cezooGiftCelebration"
          id="cezooGiftCelebration"
          aria-hidden="true"
        >
          <div
            class="cezooGiftRibbonRain"
            id="cezooGiftRibbonRain"
          ></div>

          <!-- Replace only this image file with your own image -->
          <img
            src="5.png"
            alt="Gift unlocked"
            class="cezooGiftCelebrationImage"
            decoding="async"
          >
        </div>

        <div
          class="cezooGiftProductsResult"
          id="cezooGiftProductsResult"
        >
          <img
            src="6.png"
            alt=""
            class="cezooGiftCornerImage cezooGiftCornerLeft"
            decoding="async"
          >

          <img
            src="7.png"
            alt=""
            class="cezooGiftCornerImage cezooGiftCornerRight"
            decoding="async"
          >

          <div
            class="cezooGiftProductsScroll"
            id="cezooGiftProductsScroll"
          ></div>
        </div>
      </div>
    </div>
  `;

  /* =========================================
     ELEMENTS AND STATE
  ========================================= */

  const overlay =
    document.getElementById("cezooGiftOverlay");

  const sheet =
    document.getElementById("cezooGiftSheet");

  const closeButton =
    document.getElementById("cezooGiftClose");

  const giftImageArea =
    document.getElementById("cezooGiftImageArea");

  const giftCelebration =
    document.getElementById("cezooGiftCelebration");

  const giftRibbonRain =
    document.getElementById("cezooGiftRibbonRain");

  const productsScroll =
    document.getElementById("cezooGiftProductsScroll");

  let giftClaimed = false;
  let productsLoaded = false;
  let productsLoadingPromise = null;
  let giftStartY = 0;
  let giftCanSwipeClose = false;
  let giftScrollLock = null;
  let giftBootStarted = false;

  const CEZOO_GIFT_FIRST_DAY_KEY =
    "cezooGiftFirstOpenDayV2";

  const CEZOO_GIFT_CAMPAIGN_DAYS = 4;

  function getLocalDayNumber() {
    const now = new Date();

    return Math.floor(
      new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate()
      ).getTime() / 86400000
    );
  }

  function getOrCreateGiftFirstDay() {
    const today = getLocalDayNumber();

    try {
      const savedValue =
        Number(
          localStorage.getItem(
            CEZOO_GIFT_FIRST_DAY_KEY
          )
        );

      if (
        Number.isFinite(savedValue) &&
        savedValue > 0
      ) {
        return savedValue;
      }

      localStorage.setItem(
        CEZOO_GIFT_FIRST_DAY_KEY,
        String(today)
      );
    } catch (error) {
      console.warn(
        "CEZOO Gift: localStorage unavailable.",
        error
      );
    }

    return today;
  }

  function isGiftCampaignActive() {
    const firstDay =
      getOrCreateGiftFirstDay();

    const today =
      getLocalDayNumber();

    const elapsedDays =
      today - firstDay;

    return (
      elapsedDays >= 0 &&
      elapsedDays < CEZOO_GIFT_CAMPAIGN_DAYS
    );
  }

  /* =========================================
     HELPERS
  ========================================= */

  function escapeGiftHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function preloadGiftImage(src) {
    return new Promise((resolve, reject) => {
      if (!src) {
        resolve();
        return;
      }

      const image = new Image();
      let settled = false;

      const finishReady = async () => {
        if (settled) {
          return;
        }

        settled = true;

        /*
          decode() makes sure the browser has not only downloaded
          the image but has also prepared it for immediate painting.
        */
        if (typeof image.decode === "function") {
          try {
            await image.decode();
          } catch (error) {
            /*
              Some older WebViews reject decode() even when the
              image loaded correctly. naturalWidth remains the
              final source of truth.
            */
          }
        }

        if (image.naturalWidth > 0) {
          resolve(src);
        } else {
          reject(
            new Error(
              `CEZOO Gift image did not decode: ${src}`
            )
          );
        }
      };

      image.onload = finishReady;

      image.onerror = () => {
        if (settled) {
          return;
        }

        settled = true;

        reject(
          new Error(
            `CEZOO Gift image failed: ${src}`
          )
        );
      };

      image.decoding = "async";
      image.src = src;

      if (
        image.complete &&
        image.naturalWidth > 0
      ) {
        finishReady();
      }
    });
  }

  function getGiftImageSources() {
    const sources = new Set([
      "4.png",
      "gift.webp",
      "5.png",
      "6.png",
      "7.png"
    ]);

    root
      .querySelectorAll("img")
      .forEach(image => {
        const src = (
          image.currentSrc ||
          image.getAttribute("src") ||
          image.dataset.src ||
          ""
        ).trim();

        if (src) {
          sources.add(src);
        }
      });

    return Array.from(sources);
  }

  async function preloadAllGiftImages() {
    const sources =
      getGiftImageSources();

    await Promise.all(
      sources.map(preloadGiftImage)
    );

    /*
      The visible DOM images are already in the document.
      Wait for their own decode state as well so the popup
      never opens with blank image areas.
    */
    const renderedImages =
      Array.from(
        root.querySelectorAll("img")
      );

    await Promise.all(
      renderedImages.map(async image => {
        if (
          image.complete &&
          image.naturalWidth > 0
        ) {
          if (typeof image.decode === "function") {
            try {
              await image.decode();
            } catch (error) {}
          }

          return;
        }

        await new Promise((resolve, reject) => {
          const handleLoad = async () => {
            cleanup();

            if (typeof image.decode === "function") {
              try {
                await image.decode();
              } catch (error) {}
            }

            if (image.naturalWidth > 0) {
              resolve();
            } else {
              reject(
                new Error(
                  "CEZOO Gift rendered image is empty."
                )
              );
            }
          };

          const handleError = () => {
            cleanup();

            reject(
              new Error(
                `CEZOO Gift rendered image failed: ${
                  image.currentSrc ||
                  image.getAttribute("src") ||
                  "unknown"
                }`
              )
            );
          };

          const cleanup = () => {
            image.removeEventListener(
              "load",
              handleLoad
            );

            image.removeEventListener(
              "error",
              handleError
            );
          };

          image.addEventListener(
            "load",
            handleLoad,
            { once: true }
          );

          image.addEventListener(
            "error",
            handleError,
            { once: true }
          );
        });
      })
    );
  }

  async function waitForGiftFont() {
    if (
      document.fonts &&
      typeof document.fonts.load ===
        "function"
    ) {
      try {
        await document.fonts.load(
          '42px "Bangers"'
        );
      } catch (error) {
        /*
          Font failure must not break the popup.
          The CSS fallback remains available.
        */
      }
    }
  }

  function waitForGiftPaint() {
    return new Promise(resolve => {
      requestAnimationFrame(() => {
        requestAnimationFrame(resolve);
      });
    });
  }

  async function prepareGiftPopupContent() {
    if (!isGiftCampaignActive()) {
      return false;
    }

    /*
      Keep the popup fully hidden while every product,
      every popup image and the display font prepare.
    */
    await loadGiftProducts();

    await Promise.all([
      preloadAllGiftImages(),
      waitForGiftFont()
    ]);

    await waitForGiftPaint();

    return true;
  }

  let giftPrepareRunning = false;
  let giftRetryTimer = null;

  /*
   The gift may download in the background while the CEZOO opening
   loader is visible, but it must never open above that loading screen.

   This waits until #cezooOpeningLoader is completely removed.
   It uses MutationObserver, not a repeating timer, so it does not
   keep using CPU after the loader is gone.
  */
  function waitForCezooOpeningLoaderToFinish() {
    const openingLoader =
      document.getElementById("cezooOpeningLoader");

    if (!openingLoader) {
      return Promise.resolve();
    }

    return new Promise(resolve => {
      let finished = false;

      const finish = () => {
        if (finished) {
          return;
        }

        finished = true;
        observer.disconnect();
        resolve();
      };

      const observer = new MutationObserver(() => {
        if (
          !document.body.contains(openingLoader) ||
          !document.getElementById("cezooOpeningLoader")
        ) {
          finish();
        }
      });

      observer.observe(document.body, {
        childList: true,
        subtree: true
      });

      if (!document.body.contains(openingLoader)) {
        finish();
      }
    });
  }

  async function prepareAndOpenGiftPopup() {
    if (
      giftPrepareRunning ||
      !isGiftCampaignActive()
    ) {
      return;
    }

    giftPrepareRunning = true;

    console.log(
      "CEZOO Gift: preparing products and images before opening..."
    );

    try {
      const ready =
        await prepareGiftPopupContent();

      if (
        ready &&
        isGiftCampaignActive()
      ) {
        console.log(
          "CEZOO Gift: all popup products and images are ready."
        );

        await waitForCezooOpeningLoaderToFinish();

        /*
         Check again after waiting. The popup opens only after the
         opening loader has fully disappeared from the document.
        */
        if (
          isGiftCampaignActive() &&
          !document.getElementById("cezooOpeningLoader")
        ) {
          openCezooGiftPopup();
        }
      }
    } catch (error) {
      console.error(
        "CEZOO Gift prepare error:",
        error
      );

      productsLoaded = false;
      productsLoadingPromise = null;

      clearTimeout(giftRetryTimer);

      /*
        Stay hidden and retry quietly. No animation or
        interval runs while the popup is waiting.
      */
      giftRetryTimer = setTimeout(() => {
        prepareAndOpenGiftPopup();
      }, 3000);
    } finally {
      giftPrepareRunning = false;
    }
  }

  function createGiftShimmerCards() {
    return Array.from(
      { length: 6 },
      () => `
        <div class="cezooGiftShimmerCard">
          <div class="cezooGiftShimmerImage"></div>
          <div class="cezooGiftShimmerPrice"></div>
          <div class="cezooGiftShimmerName"></div>
          <div class="cezooGiftShimmerQty"></div>
        </div>
      `
    ).join("");
  }

  function getSupabaseClient() {
    return (
      window._supabaseClient ||
      window.supabaseClient ||
      null
    );
  }

  async function waitForSupabaseClient(
    timeoutMs = 60000
  ) {
    const startedAt = Date.now();

    while (
      Date.now() - startedAt < timeoutMs
    ) {
      const client =
        getSupabaseClient();

      if (
        client &&
        typeof client.from === "function"
      ) {
        console.log(
          "✅ CEZOO Gift: Supabase is ready"
        );

        return client;
      }

      await new Promise(resolve => {
        setTimeout(resolve, 250);
      });
    }

    console.warn(
      "⚠️ CEZOO Gift: Supabase was not ready. Retrying..."
    );

    return null;
  }

  function restoreGiftCartButtons(container) {
    if (
      typeof window.restoreCartButtons ===
      "function"
    ) {
      window.restoreCartButtons(container);
    }
  }

  function callExistingAddToCart(
    event,
    button,
    product
  ) {
    if (
      typeof window.addToCart ===
      "function"
    ) {
      return window.addToCart(
        event,
        button,
        product
      );
    }

    console.error(
      "CEZOO Gift: addToCart() is not ready."
    );

    return false;
  }

  /* =========================================
     RENDER ONE PRODUCT ROW
  ========================================= */

  async function loadGiftProductRow(
    rowElement,
    rowConfig
  ) {
    rowElement.innerHTML =
      createGiftShimmerCards();

    const client =
      await waitForSupabaseClient();

    if (!client) {
      throw new Error(
        "CEZOO Gift: Supabase client is not ready."
      );
    }

    const ids = Array.from(
      new Set(
        (rowConfig.ids || [])
          .map(Number)
          .filter(Boolean)
      )
    );

    if (!ids.length) {
      rowElement.innerHTML = "";
      return;
    }

    try {
      const response = await client
        .from(rowConfig.table)
        .select("*")
        .in("id", ids);

      if (response.error) {
        throw response.error;
      }

      const receivedProducts =
        Array.isArray(response.data)
          ? response.data
          : [];

      const productMap =
        new Map(
          receivedProducts.map(
            product => [
              Number(product.id),
              product
            ]
          )
        );

      const products =
        ids
          .map(id => productMap.get(id))
          .filter(Boolean);

      if (!products.length) {
        rowElement.innerHTML = `
          <div class="cezooGiftProductsMessage">
            No products found.
          </div>
        `;

        return;
      }

      rowElement.innerHTML =
        products
          .map(product => {
            const discountPrice =
              Number(
                product.discount_price || 0
              );

            const originalPrice =
              Number(
                product.original_price || 0
              );

            const quantityText = [
              product.quantity || "",
              product.unit || ""
            ]
              .filter(Boolean)
              .join(" ");

            return `
              <div
                class="productCard"
                data-id="${Number(product.id)}"
                data-table="${escapeGiftHtml(
                  rowConfig.table
                )}"
              >
                <div class="productImageWrap">
                  <img
                    class="productImage"
                    src="${escapeGiftHtml(
                      product.image1 || ""
                    )}"
                    alt="${escapeGiftHtml(
                      product.name || "Product"
                    )}"
                    loading="eager"
                    decoding="async"
                  >

                  <button
                    type="button"
                    class="addBtn"
                    aria-label="Add ${escapeGiftHtml(
                      product.name || "product"
                    )} to cart"
                  >
                    <span>+</span>
                  </button>
                </div>

                <div class="productInfo">
                  <div class="priceRow">
                    <span class="discountPrice">
                      ₹${discountPrice}
                    </span>

                    ${
                      originalPrice > discountPrice
                        ? `
                          <span class="originalPrice">
                            ₹${originalPrice}
                          </span>
                        `
                        : ""
                    }
                  </div>

                  <div class="productName">
                    ${escapeGiftHtml(
                      product.name || ""
                    )}
                  </div>

                  ${
                    product.name_telugu
                      ? `
                        <div class="productNameTelugu">
                          ${escapeGiftHtml(
                            product.name_telugu
                          )}
                        </div>
                      `
                      : ""
                  }

                  <div class="productQty">
                    ${escapeGiftHtml(quantityText)}
                  </div>
                </div>
              </div>
            `;
          })
          .join("");

      rowElement
        .querySelectorAll(".productCard")
        .forEach(card => {
          const productId =
            Number(card.dataset.id);

          const product =
            products.find(
              item =>
                Number(item.id) === productId
            );

          const addButton =
            card.querySelector(".addBtn");

          /*
           Product-card click intentionally does
           nothing. No product-details popup opens.
           Only the + / quantity controls work.
          */

          addButton.addEventListener(
            "click",
            event => {
              callExistingAddToCart(
                event,
                addButton,
                product
              );
            }
          );
        });

      restoreGiftCartButtons(rowElement);
    } catch (error) {
      console.error(
        "CEZOO Gift products error:",
        error
      );

      rowElement.innerHTML = `
        <div class="cezooGiftProductsMessage">
          Loading products...
        </div>
      `;

      throw error;
    }
  }

  /* =========================================
     LOAD ALL HORIZONTAL PRODUCT ROWS
  ========================================= */

  async function loadGiftProducts() {
    if (productsLoaded) {
      restoreGiftCartButtons(
        productsScroll
      );

      return true;
    }

    if (productsLoadingPromise) {
      return productsLoadingPromise;
    }

    productsLoadingPromise = (async () => {
      productsScroll.innerHTML = "";

      const rowJobs =
        CEZOO_GIFT_PRODUCT_ROWS.map(
          (rowConfig, index) => {
            const row =
              document.createElement("div");

            row.className =
              "cezooGiftProductRow";

            row.dataset.giftRow =
              String(index);

            productsScroll.appendChild(row);

            return loadGiftProductRow(
              row,
              rowConfig
            );
          }
        );

      await Promise.all(rowJobs);

      restoreGiftCartButtons(
        productsScroll
      );

      productsLoaded = true;

      return true;
    })();

    try {
      return await productsLoadingPromise;
    } finally {
      productsLoadingPromise = null;
    }
  }

  /* =========================================
     OPEN AND CLOSE
  ========================================= */

  function lockGiftPageScroll() {
    /*
     Do not capture the locked state twice. The popup boot can be called
     from both DOMContentLoaded and window.load, so repeated opens must
     never overwrite the real pre-popup body styles with "hidden".
    */
    if (giftScrollLock) {
      return;
    }

    const body = document.body;
    const html = document.documentElement;
    const scrollX = window.scrollX || window.pageXOffset || 0;
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const scrollbarGap = Math.max(0, window.innerWidth - html.clientWidth);

    giftScrollLock = {
      scrollX,
      scrollY,
      bodyOverflow: body.style.overflow,
      bodyPosition: body.style.position,
      bodyTop: body.style.top,
      bodyLeft: body.style.left,
      bodyRight: body.style.right,
      bodyWidth: body.style.width,
      bodyPaddingRight: body.style.paddingRight,
      htmlOverflow: html.style.overflow,
      htmlOverscrollBehavior: html.style.overscrollBehavior
    };

    html.style.overflow = "hidden";
    html.style.overscrollBehavior = "none";

    body.style.overflow = "hidden";
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = `-${scrollX}px`;
    body.style.right = "0";
    body.style.width = "100%";

    if (scrollbarGap > 0) {
      body.style.paddingRight = `${scrollbarGap}px`;
    }
  }

  function unlockGiftPageScroll() {
    if (!giftScrollLock) {
      return;
    }

    const body = document.body;
    const html = document.documentElement;
    const saved = giftScrollLock;

    /* Clear first so another immediate open gets a fresh snapshot. */
    giftScrollLock = null;

    body.style.overflow = saved.bodyOverflow;
    body.style.position = saved.bodyPosition;
    body.style.top = saved.bodyTop;
    body.style.left = saved.bodyLeft;
    body.style.right = saved.bodyRight;
    body.style.width = saved.bodyWidth;
    body.style.paddingRight = saved.bodyPaddingRight;

    html.style.overflow = saved.htmlOverflow;
    html.style.overscrollBehavior = saved.htmlOverscrollBehavior;

    /* Restore the exact page position immediately, including iOS Safari. */
    window.scrollTo(saved.scrollX, saved.scrollY);

    requestAnimationFrame(() => {
      window.scrollTo(saved.scrollX, saved.scrollY);
    });
  }

  function openCezooGiftPopup() {
    if (
      !isGiftCampaignActive() ||
      overlay.classList.contains("active")
    ) {
      return;
    }

    lockGiftPageScroll();
    overlay.classList.add("active");
    overlay.setAttribute("aria-hidden", "false");

    if (giftClaimed) {
      loadGiftProducts();
    }
  }

  function closeCezooGiftPopup() {
    overlay.classList.remove("active");
    overlay.setAttribute("aria-hidden", "true");

    /* Unlock now, not after the closing animation. */
    unlockGiftPageScroll();
  }

  function createCezooGiftRibbons() {
    if (!giftRibbonRain || giftRibbonRain.childElementCount) {
      return;
    }

    const colors = [
      "#ff3d00", "#ffc107", "#00bcd4", "#e91e63",
      "#9c27b0", "#4caf50", "#2196f3", "#ff9800"
    ];

    const fragment = document.createDocumentFragment();

    for (let index = 0; index < 58; index += 1) {
      const ribbon = document.createElement("span");
      const width = 6 + Math.floor(Math.random() * 8);
      const height = 14 + Math.floor(Math.random() * 20);
      const duration = 1.8 + Math.random() * 1.6;
      const delay = -(Math.random() * duration);
      const drift = -70 + Math.floor(Math.random() * 140);
      const rotate = 360 + Math.floor(Math.random() * 900);

      ribbon.className = "cezooGiftRibbon";
      ribbon.style.setProperty("--left", `${Math.random() * 100}%`);
      ribbon.style.setProperty("--width", `${width}px`);
      ribbon.style.setProperty("--height", `${height}px`);
      ribbon.style.setProperty("--duration", `${duration}s`);
      ribbon.style.setProperty("--delay", `${delay}s`);
      ribbon.style.setProperty("--drift", `${drift}px`);
      ribbon.style.setProperty("--rotate", `${rotate}deg`);
      ribbon.style.setProperty(
        "--ribbon-color",
        colors[index % colors.length]
      );

      fragment.appendChild(ribbon);
    }

    giftRibbonRain.appendChild(fragment);
  }

  /* =========================================
     CLAIM GIFT
  ========================================= */

  function claimCezooGift() {
    if (giftClaimed) return;

    giftClaimed = true;

    /* STEP 1: keep the original gift blast */
    sheet.classList.add("blasting");
    sheet.classList.add("claiming");

    createCezooGiftRibbons();

    /* STEP 2: show replacement image + infinite ribbon rain for 5 seconds */
    setTimeout(() => {
      sheet.classList.remove("claiming");
      sheet.classList.add("celebrating");
    }, 450);

    setTimeout(() => {
      sheet.classList.remove("blasting");
    }, 1000);

    /* STEP 3: after exactly 5 seconds of celebration, show products */
    setTimeout(async () => {
      sheet.classList.remove("celebrating");
      sheet.classList.add("claimed");

      await loadGiftProducts();
      await preloadAllGiftImages();
    }, 5450);
  }

  /* =========================================
     EVENTS
  ========================================= */

  /*
   Download immediately on every app/page open.
   There is no fixed delay. Open only after all
   Supabase products and popup images are ready.
   Repeat on every open for four local days.
  */
  function startCezooGiftBoot() {
    if (giftBootStarted) {
      return;
    }

    giftBootStarted = true;

    if (!isGiftCampaignActive()) {
      console.log(
        "🎁 CEZOO Gift: four-day campaign finished"
      );

      return;
    }

    prepareAndOpenGiftPopup();
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      startCezooGiftBoot,
      { once: true }
    );
  } else {
    startCezooGiftBoot();
  }

  window.addEventListener(
    "load",
    startCezooGiftBoot,
    { once: true }
  );

  giftImageArea.addEventListener(
    "click",
    claimCezooGift
  );

  giftImageArea.addEventListener(
    "keydown",
    event => {
      if (
        event.key === "Enter" ||
        event.key === " "
      ) {
        event.preventDefault();
        claimCezooGift();
      }
    }
  );

  closeButton.addEventListener(
    "click",
    closeCezooGiftPopup
  );

  overlay.addEventListener(
    "click",
    event => {
      if (event.target === overlay) {
        closeCezooGiftPopup();
      }
    }
  );

  document.addEventListener(
    "keydown",
    event => {
      if (
        event.key === "Escape" &&
        overlay.classList.contains("active")
      ) {
        closeCezooGiftPopup();
      }
    }
  );

  sheet.addEventListener(
    "touchstart",
    event => {
      giftStartY =
        event.touches[0].clientY;

      const activeScroller =
        event.target.closest(".cezooGiftProductsScroll") ||
        sheet;

      giftCanSwipeClose =
        activeScroller.scrollTop <= 0;
    },
    {
      passive: true
    }
  );

  sheet.addEventListener(
    "touchend",
    event => {
      const giftEndY =
        event.changedTouches[0].clientY;

      const swipeDistance =
        giftEndY - giftStartY;

      if (
        giftCanSwipeClose &&
        swipeDistance > 80
      ) {
        closeCezooGiftPopup();
      }

      giftCanSwipeClose = false;
    },
    {
      passive: true
    }
  );

  window.addEventListener(
    "pagehide",
    unlockGiftPageScroll
  );

  window.addEventListener(
    "pageshow",
    () => {
      if (overlay.classList.contains("active")) {
        lockGiftPageScroll();
      } else {
        unlockGiftPageScroll();
      }
    }
  );

  /*
   When another CEZOO card changes cart quantity,
   refresh this popup's buttons too.
  */

  document.addEventListener(
    "click",
    event => {
      if (
        event.target.closest(
          ".addBtn"
        )
      ) {
        setTimeout(() => {
          if (giftClaimed) {
            restoreGiftCartButtons(
              productsScroll
            );
          }
        }, 0);
      }
    }
  );

  /* =========================================
     GLOBAL FUNCTIONS
  ========================================= */

  window.openCezooGiftPopup =
    openCezooGiftPopup;

  window.closeCezooGiftPopup =
    closeCezooGiftPopup;

  window.reloadCezooGiftProducts =
    async () => {
      productsLoaded = false;
      productsLoadingPromise = null;

      await loadGiftProducts();
      await preloadAllGiftImages();

      return true;
    };

  window.checkCezooGiftStatus =
    () => {
      const firstDay =
        getOrCreateGiftFirstDay();

      const today =
        getLocalDayNumber();

      const status = {
        version:
          window.cezooGiftPopupVersion,
        active:
          isGiftCampaignActive(),
        firstDay,
        today,
        elapsedDays:
          today - firstDay,
        productsLoaded,
        supabaseReady:
          Boolean(getSupabaseClient())
      };

      console.table(status);

      return status;
    };

  window.resetCezooGiftFourDays =
    () => {
      try {
        localStorage.removeItem(
          CEZOO_GIFT_FIRST_DAY_KEY
        );

        localStorage.removeItem(
          "cezooGiftFirstOpenDayV1"
        );

        localStorage.removeItem(
          "cezooGiftProductAddedV1"
        );
      } catch (error) {}

      productsLoaded = false;
      productsLoadingPromise = null;

      return prepareAndOpenGiftPopup();
    };
})();
