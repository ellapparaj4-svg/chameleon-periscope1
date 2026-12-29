/**
 * Safe DOM helper utilities.
 */

export function qs(selector, scope = document) {
  return scope.querySelector(selector);
}

export function qsa(selector, scope = document) {
  return Array.from(scope.querySelectorAll(selector));
}

export function clear(node) {
  node.replaceChildren();
}

/**
 * Create a DOM element with attributes, classes, event listeners, and children.
 * @param {string} tag
 * @param {object} [options]
 * @param {...(Node|string|null|undefined|false)} children
 * @returns {HTMLElement}
 */
export function el(tag, options = {}, ...children) {
  const element = document.createElement(tag);

  for (const [key, value] of Object.entries(options)) {
    if (value === undefined || value === null || value === false) continue;

    if (key === 'className') {
      element.className = value;
    } else if (key === 'dataset' && typeof value === 'object') {
      Object.assign(element.dataset, value);
    } else if (key.startsWith('on') && typeof value === 'function') {
      element.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (key in element && key !== 'list' && key !== 'form') {
      try {
        element[key] = value;
      } catch {
        element.setAttribute(key, String(value));
      }
    } else {
      element.setAttribute(key, value === true ? '' : String(value));
    }
  }

  for (const child of children.flat()) {
    if (child === undefined || child === null || child === false) continue;
    element.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }

  return element;
}
