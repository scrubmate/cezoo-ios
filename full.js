/* NOTE: Product viewer logic is intentionally unchanged.
   Progressive page loading does not touch this popup, pinch zoom,
   drag, double-tap, thumbnails or swipe behavior. */

/* =========================================
   FULL-SCREEN PRODUCT IMAGE VIEWER
   - Android/WebView safe
   - Same existing UI
   - Pinch, drag and double-tap zoom
   - Does not change body/html overflow
========================================= */

(() => {
  "use strict";

  function initProductImageViewer() {
    const productImageViewer =
      document.getElementById("productImageViewer");

    const productImageViewerStage =
      document.getElementById("productImageViewerStage");

    const productImageViewerMain =
      document.getElementById("productImageViewerMain");

    const productImageViewerThumbs =
      document.getElementById("productImageViewerThumbs");

    const productImageViewerClose =
      document.getElementById("productImageViewerClose");

    if (
      !productImageViewer ||
      !productImageViewerStage ||
      !productImageViewerMain ||
      !productImageViewerThumbs ||
      !productImageViewerClose
    ) {
      return;
    }

    let productViewerImages = [];
    let productViewerIndex = 0;

    let productViewerScale = 1;
    let productViewerTranslateX = 0;
    let productViewerTranslateY = 0;

    let productViewerStartX = 0;
    let productViewerStartY = 0;
    let productViewerStartTranslateX = 0;
    let productViewerStartTranslateY = 0;

    let productViewerStartDistance = 0;
    let productViewerStartScale = 1;

    let productViewerDragging = false;
    let productViewerLastTap = 0;
    let productViewerRequestId = 0;

    function applyProductViewerTransform() {
      productImageViewerMain.style.transform = `
        translate3d(
          ${productViewerTranslateX}px,
          ${productViewerTranslateY}px,
          0
        )
        scale(${productViewerScale})
      `;
    }

    function resetProductViewerZoom() {
      productViewerScale = 1;
      productViewerTranslateX = 0;
      productViewerTranslateY = 0;
      applyProductViewerTransform();
    }

    function loadMainViewerImage(source) {
      const requestId = ++productViewerRequestId;
      const preloader = new Image();

      preloader.decoding = "async";

      const apply = () => {
        if (requestId !== productViewerRequestId) {
          return;
        }

        productImageViewerMain.src = source;
      };

      preloader.addEventListener("load", apply, {
        once: true
      });

      preloader.addEventListener("error", apply, {
        once: true
      });

      preloader.src = source;

      if (
        preloader.complete &&
        preloader.naturalWidth > 0
      ) {
        apply();
      }
    }

    function showProductViewerImage(index) {
      if (
        index < 0 ||
        index >= productViewerImages.length
      ) {
        return;
      }

      productViewerIndex = index;
      resetProductViewerZoom();

      loadMainViewerImage(
        productViewerImages[index]
      );

      productImageViewerThumbs
        .querySelectorAll(
          ".productImageViewerThumb"
        )
        .forEach((thumb, thumbIndex) => {
          thumb.classList.toggle(
            "active",
            thumbIndex === index
          );
        });

      const activeThumb =
        productImageViewerThumbs.querySelector(
          ".productImageViewerThumb.active"
        );

      activeThumb?.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest"
      });
    }

    function renderProductImageViewerThumbs() {
      productImageViewerThumbs.innerHTML =
        productViewerImages
          .map((image, index) => `
            <button
              type="button"
              class="productImageViewerThumb ${
                index === productViewerIndex
                  ? "active"
                  : ""
              }"
              data-index="${index}"
              aria-label="View product image ${index + 1}"
            >
              <img
                src="${image}"
                alt="Product image ${index + 1}"
                loading="${index === productViewerIndex ? "eager" : "lazy"}"
                decoding="async"
                draggable="false"
              >
            </button>
          `)
          .join("");

      productImageViewerThumbs.classList.toggle(
        "singleImage",
        productViewerImages.length <= 1
      );

      productImageViewerThumbs
        .querySelectorAll(
          ".productImageViewerThumb"
        )
        .forEach(thumb => {
          thumb.addEventListener(
            "click",
            event => {
              event.stopPropagation();

              showProductViewerImage(
                Number(thumb.dataset.index)
              );
            }
          );
        });
    }

    function openProductImageViewer(
      images,
      selectedIndex = 0
    ) {
      productViewerImages = [
        ...new Set(
          (images || [])
            .map(value => String(value || "").trim())
            .filter(Boolean)
        )
      ];

      if (!productViewerImages.length) {
        return;
      }

      productViewerIndex = Math.max(
        0,
        Math.min(
          selectedIndex,
          productViewerImages.length - 1
        )
      );

      renderProductImageViewerThumbs();
      showProductViewerImage(productViewerIndex);

      productImageViewer.classList.add("open");
      productImageViewer.setAttribute(
        "aria-hidden",
        "false"
      );
    }

    function closeProductImageViewer() {
      productImageViewer.classList.remove("open");
      productImageViewer.setAttribute(
        "aria-hidden",
        "true"
      );

      productImageViewer.classList.remove(
        "dragging"
      );

      resetProductViewerZoom();

      productViewerRequestId += 1;
      productImageViewerMain.removeAttribute("src");

      productViewerDragging = false;
      productViewerStartDistance = 0;
      productViewerLastTap = 0;
    }

    function getProductViewerTouchDistance(
      touches
    ) {
      const x =
        touches[0].clientX -
        touches[1].clientX;

      const y =
        touches[0].clientY -
        touches[1].clientY;

      return Math.hypot(x, y);
    }

    function clampProductViewerPosition() {
      if (productViewerScale <= 1) {
        productViewerTranslateX = 0;
        productViewerTranslateY = 0;
        return;
      }

      const stageWidth =
        productImageViewerStage.clientWidth;

      const stageHeight =
        productImageViewerStage.clientHeight;

      const maxX =
        (stageWidth *
          (productViewerScale - 1)) /
        2;

      const maxY =
        (stageHeight *
          (productViewerScale - 1)) /
        2;

      productViewerTranslateX = Math.max(
        -maxX,
        Math.min(
          maxX,
          productViewerTranslateX
        )
      );

      productViewerTranslateY = Math.max(
        -maxY,
        Math.min(
          maxY,
          productViewerTranslateY
        )
      );
    }

    productImageViewerClose.addEventListener(
      "click",
      closeProductImageViewer
    );

    productImageViewerStage.addEventListener(
      "touchstart",
      event => {
        if (event.touches.length === 2) {
          productViewerDragging = false;

          productViewerStartDistance =
            getProductViewerTouchDistance(
              event.touches
            );

          productViewerStartScale =
            productViewerScale;

          productImageViewer.classList.add(
            "dragging"
          );

          return;
        }

        if (event.touches.length === 1) {
          productViewerDragging = true;

          productViewerStartX =
            event.touches[0].clientX;

          productViewerStartY =
            event.touches[0].clientY;

          productViewerStartTranslateX =
            productViewerTranslateX;

          productViewerStartTranslateY =
            productViewerTranslateY;

          productImageViewer.classList.add(
            "dragging"
          );
        }
      },
      { passive: false }
    );

    productImageViewerStage.addEventListener(
      "touchmove",
      event => {
        event.preventDefault();

        if (event.touches.length === 2) {
          const currentDistance =
            getProductViewerTouchDistance(
              event.touches
            );

          if (!productViewerStartDistance) {
            return;
          }

          productViewerScale =
            productViewerStartScale *
            (
              currentDistance /
              productViewerStartDistance
            );

          productViewerScale = Math.max(
            1,
            Math.min(
              4,
              productViewerScale
            )
          );

          clampProductViewerPosition();
          applyProductViewerTransform();
          return;
        }

        if (
          event.touches.length === 1 &&
          productViewerDragging &&
          productViewerScale > 1
        ) {
          const moveX =
            event.touches[0].clientX -
            productViewerStartX;

          const moveY =
            event.touches[0].clientY -
            productViewerStartY;

          productViewerTranslateX =
            productViewerStartTranslateX +
            moveX;

          productViewerTranslateY =
            productViewerStartTranslateY +
            moveY;

          clampProductViewerPosition();
          applyProductViewerTransform();
        }
      },
      { passive: false }
    );

    productImageViewerStage.addEventListener(
      "touchend",
      event => {
        productViewerDragging = false;
        productViewerStartDistance = 0;

        productImageViewer.classList.remove(
          "dragging"
        );

        if (productViewerScale < 1.08) {
          resetProductViewerZoom();
        }

        if (
          event.changedTouches.length === 1
        ) {
          const now = Date.now();

          if (
            now - productViewerLastTap <
            280
          ) {
            if (productViewerScale > 1) {
              resetProductViewerZoom();
            } else {
              productViewerScale = 2.5;
              productViewerTranslateX = 0;
              productViewerTranslateY = 0;
              applyProductViewerTransform();
            }

            productViewerLastTap = 0;
          } else {
            productViewerLastTap = now;
          }
        }
      },
      { passive: false }
    );

    document.addEventListener(
      "keydown",
      event => {
        if (
          event.key === "Escape" &&
          productImageViewer.classList.contains(
            "open"
          )
        ) {
          closeProductImageViewer();
        }
      }
    );

    window.openProductImageViewer =
      openProductImageViewer;

    window.closeProductImageViewer =
      closeProductImageViewer;
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      initProductImageViewer,
      { once: true }
    );
  } else {
    initProductImageViewer();
  }
})();
