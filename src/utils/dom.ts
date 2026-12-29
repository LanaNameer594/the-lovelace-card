type ElementConstructor<T extends Element> = {
    new (): T;
};

export function requireElement<T extends Element>(
    selector: string,
    elementType: ElementConstructor<T>,
    root: ParentNode = document
): T {

    const element = root.querySelector(selector);

    if (!(element instanceof elementType)) {
        throw new Error(
            `Missing or invalid DOM element: ${selector}`
        );
    }

    return element;
}