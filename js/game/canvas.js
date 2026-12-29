/**
 * Phase 3: Responsive HTML5 Canvas Controller.
 * Maintains crisp HiDPI rendering and a consistent logical coordinate space
 * across desktop and mobile viewports.
 */

export const LOGICAL_WIDTH = 960;
export const LOGICAL_HEIGHT = 540;

/**
 * Initialize a responsive canvas inside a wrapper element.
 * @param {HTMLCanvasElement} canvas
 * @param {HTMLElement} container
 * @param {(ctx: CanvasRenderingContext2D, metrics: { width: number, height: number, dpr: number }) => void} [onResize]
 */
export function setupResponsiveCanvas(canvas, container, onResize) {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('2D canvas context is not supported in this browser.');
  }

  let currentMetrics = {
    width: LOGICAL_WIDTH,
    height: LOGICAL_HEIGHT,
    dpr: window.devicePixelRatio || 1,
  };

  function resize() {
    const rect = container.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const displayWidth = Math.max(1, Math.floor(rect.width));
    const displayHeight = Math.max(1, Math.floor(rect.height));

    canvas.width = Math.floor(displayWidth * dpr);
    canvas.height = Math.floor(displayHeight * dpr);

    // Map logical 960x540 space to physical backing store
    const scaleX = canvas.width / LOGICAL_WIDTH;
    const scaleY = canvas.height / LOGICAL_HEIGHT;
    ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);

    currentMetrics = {
      width: LOGICAL_WIDTH,
      height: LOGICAL_HEIGHT,
      dpr,
    };

    if (onResize) {
      onResize(ctx, currentMetrics);
    }
  }

  const observer = new ResizeObserver(resize);
  observer.observe(container);
  window.addEventListener('orientationchange', resize);

  resize();

  return {
    ctx,
    getMetrics: () => currentMetrics,
    clientToLogical(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) / rect.width) * LOGICAL_WIDTH,
        y: ((clientY - rect.top) / rect.height) * LOGICAL_HEIGHT,
      };
    },
    destroy() {
      observer.disconnect();
      window.removeEventListener('orientationchange', resize);
    },
  };
}
