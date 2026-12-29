const svgNS = "http://www.w3.org/2000/svg";

type SVGAttributes = Record<
    string,
    string | number | boolean
>;

export function createSVG<K extends keyof SVGElementTagNameMap>(
    tag: K,
    attributes: SVGAttributes,
    content?: string | number
): SVGElementTagNameMap[K] {

    const element = document.createElementNS(svgNS, tag);

    for (const [key, value] of Object.entries(attributes)) {
        element.setAttribute(key, String(value));
    }

    if (content !== undefined) {
        element.textContent = String(content);
    }

    return element;
}