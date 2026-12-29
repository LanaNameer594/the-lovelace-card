import {
    columns,
    rowLabels,
    rows,
    cardWidth,
    cardHeight,
    gridX,
    gridY,
    columnWidth,
    rowHeight,
    holeWidth,
    holeHeight,
    holeOffsetX,
    holeOffsetY
} from "./src/core/geometry.ts";

import { createSVG } from "./src/utils/svg.ts";
import { requireElement } from "./src/utils/dom.ts";

import { chapters } from "./src/data/chapters.ts";

import type { Chapter } from "./src/data/chapters.ts";

/* SVG and HTML element references */

const columnNumbers = requireElement(
    "#column-numbers", SVGGElement
);

const cardNumbers = requireElement(
    "#card-numbers", SVGGElement
);

const cardHoles = requireElement(
    "#card-holes", SVGGElement
);

const activeRegion = requireElement(
    "#active-region", SVGGElement
);

const hotspots = requireElement(
    "#hotspots", HTMLDivElement
);

const reader = requireElement(
    "#reader", HTMLElement
);

const storyTitle = requireElement(
    "#story-title", HTMLHeadingElement
);

const storyDate = requireElement(
    "#story-date", HTMLSpanElement
);

const storyBody = requireElement(
    "#story-body", HTMLDivElement
);

const closeButton = requireElement(
    "#close-story", HTMLButtonElement
);

const storyNumber = requireElement(
    "#story-number", HTMLSpanElement
);

const storyImage = requireElement(
    "#story-image", HTMLImageElement
);

const storyCaption = requireElement(
    "#story-caption", HTMLSpanElement
);

const imageCredit = requireElement(
    "#image-credit", HTMLAnchorElement
);

const storySourceLink = requireElement(
    "#story-source-link", HTMLAnchorElement
);

const previousButton = requireElement(
    "#previous-story", HTMLButtonElement
);

const nextButton = requireElement(
    "#next-story", HTMLButtonElement
);

const chapterProgress = requireElement(
    "#chapter-progress", HTMLSpanElement
);

const chapterIndex = requireElement(
    "#chapter-index", HTMLDivElement
);

const sourceList = requireElement(
    "#source-list", HTMLOListElement
);



/* Interaction state */
let activeChapter: number = -1;

let lastTrigger: HTMLButtonElement | null = null;

/* Generate the punch card */
function generateCard() {
    // Clear previously generated elements
    columnNumbers.replaceChildren();
    cardNumbers.replaceChildren();
    cardHoles.replaceChildren();

    // Outer loop: generate each column
    for (let column = 0; column < columns; column++) {
        const centerX =
            gridX + column * columnWidth + columnWidth / 2;
        // Printing the column number at the top
        const topNumber = createSVG("text", {
            x: centerX,
            y: 53
        }, column + 1);
        // Printing the column number at the bottom
        const bottomNumber = createSVG("text", {
            x: centerX,
            y: 341
        }, column + 1);
        columnNumbers.append(topNumber, bottomNumber);
        // Inner loop: generate each row
        for (let row = 0; row < rows; row++) {
            // Determine whether the position belongs
            // to an interactive chapter
            const chapterIndex = chapters.findIndex(
                function (chapter) {
                    return chapter.column === column &&
                           chapter.row === row;
                }
            );
            // Reserve chapter holes while preserving
            // the decorative punch pattern
            const punched =
                chapterIndex !== -1 ||
                (column * 37 + row * 23 +
                 column * row * 7) % 47 < 3;
            if (punched) {
                // Create a rectangular punch hole
                const hole = createSVG("rect", {
                    x: gridX + column * columnWidth + holeOffsetX,
                    y: gridY + row * rowHeight + holeOffsetY,
                    width: holeWidth,
                    height: holeHeight,
                    rx: .2,
                    class: chapterIndex !== -1
                        ? "hole chapter-hole"
                        : "hole"
                });
                // Assign the chapter identity
                if (chapterIndex !== -1) {
                    hole.setAttribute(
                        "data-chapter",
                        String(chapterIndex)
                    );
                }
                cardHoles.append(hole);
            } else {
                // Print a number instead of a hole.
                const number = createSVG("text", {
                    x: centerX,
                    y: gridY + row * rowHeight + 14
                }, rowLabels[row]);
                cardNumbers.append(number);
            }
        }
    }
}
/* Generate interactive hotspots */
function generateHotspots() {

    hotspots.replaceChildren();

    chapters.forEach(function (chapter, index) {
        // Calculate the center of each interactive hole
        const x =
            gridX +
            chapter.column * columnWidth +
            columnWidth / 2;
        const y =
            gridY +
            chapter.row * rowHeight +
            rowHeight / 2;

        // Create the HTML button
        const button = document.createElement("button");
        button.type = "button";
        button.className = "hotspot";
        button.dataset.chapter = String(index);
        // Converting SVG coordinates into CSS percentages
        button.style.left = (x / cardWidth) * 100 + "%";
        button.style.top = (y / cardHeight) * 100 + "%";
        // Accessibility attributes
        const chapterNumber = String(index + 1).padStart(2, "0");

        button.setAttribute(
            "aria-label",
            `${chapterNumber} ${chapter.title}`
        );
        button.setAttribute("aria-expanded", "false");
        button.setAttribute("aria-controls", "reader");

        // Creating the visible chapter number

        const number = document.createElement("span");

        number.textContent = chapterNumber;

        button.append(number);
        hotspots.append(button);

    });
}


function generateIndex() {
    chapterIndex.replaceChildren();
    chapters.forEach(function (chapter, index) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "index-button";
        button.dataset.chapter = String(index);
        button.setAttribute("aria-controls", "reader");
        button.setAttribute("aria-expanded", "false");
        // Chapter number
        const number = document.createElement("span");
        number.className = "index-number";
        number.textContent =
            String(index + 1).padStart(2, "0");

        // Chapter title
        const title = document.createElement("span");
        title.className = "index-title";
        title.textContent = chapter.title;
        // Chapter date
        const date = document.createElement("span");
        date.className = "index-date";
        date.textContent = chapter.date;

        // Directional arrow
        const arrow = document.createElement("span");
        arrow.className = "index-arrow";
        arrow.textContent = "↗";
        arrow.setAttribute("aria-hidden", "true");
        // Assembling the button
        button.append(number, title, date, arrow);
        chapterIndex.append(button);
    });
}

function generateSources() {
    sourceList.replaceChildren();
    chapters.forEach(function (chapter) {
        const item = document.createElement("li");
        const link = document.createElement("a");

        link.textContent = chapter.source.label;

        link.href = chapter.source.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";

        const credit = document.createElement("a");
        credit.textContent = "Image record";
        credit.href = chapter.image.creditUrl;
        credit.target = "_blank";
        credit.rel = "noopener noreferrer";
        item.append(link, " — ", credit);
        sourceList.append(item);
    });
}


/* Update the appearance of interactive holes */
function updateHotspots(): void {
    const buttons = document.querySelectorAll<HTMLButtonElement>(
        ".hotspot, .index-button"
    );

    const holes = document.querySelectorAll<SVGRectElement>(
        ".chapter-hole"
    );

    // Update the HTML buttons
    buttons.forEach(function (button) {
        const index = Number(button.dataset.chapter);
        const selected = index === activeChapter;

        button.setAttribute(
            "aria-expanded",
            String(selected)
        );
    });

    // Update the SVG holes
    holes.forEach(function (hole) {
        const index =
            Number(hole.getAttribute("data-chapter"));

        hole.classList.toggle(
            "is-active",
            index === activeChapter
        );
    });
}

/* Highlight the selected card region */
function highlightRegion(index: number): void {
    // Remove the previous highlight
    activeRegion.replaceChildren();
    // No highlight if no chapter is selected
    if (index === -1) {
        return;
    }

    // Calculating the width of each region.
    const regionWidth =
        (columns / chapters.length) * columnWidth;

    // Create the highlighted rectangle
    const region = createSVG("rect", {
        x: gridX + index * regionWidth,
        y: gridY,
        width: regionWidth,
        height: rows * rowHeight,
        class: "region-highlight"
    });
    activeRegion.append(region);
}

/*func for preloading */

let imageRequestId = 0;

function updateStoryImage(chapter: Chapter): void {
    const requestId = ++imageRequestId;
    storyImage.hidden = false;
    storyImage.style.visibility = "hidden";
    storyImage.alt = chapter.image.alt;
    storyImage.src = chapter.image.src;
    storyImage.decode()
        .then(function () {
            if (requestId === imageRequestId) {
                storyImage.style.visibility = "visible";
            }
        })
        .catch(function () {
            if (requestId === imageRequestId) {
                storyImage.hidden = true;
            }
        });
}

/* Render the selected article */

function renderStory(index: number): void {
    const chapter = chapters[index];

    if (!chapter) {
        return;
    }

    // Populate the heading and metadata
    // Separate the decorative initial from the remaining title

    const initial = document.createElement("span");

    initial.className = "story-initial";
    initial.textContent = chapter.title.charAt(0);

    storyTitle.replaceChildren(
        initial,
        chapter.title.slice(1)
    );

    // Assign the current chapter number to the reader

    reader.dataset.chapter = String(index + 1);
    storyDate.textContent = chapter.date;
    storyNumber.textContent =
        String(index + 1).padStart(2, "0");

    // Generate the paragraphS
    storyBody.replaceChildren();
    chapter.body.forEach(function (paragraph) {
        const text = document.createElement("p");
        text.textContent = paragraph;
        storyBody.append(text);
    });
    // Update the photograph
    updateStoryImage(chapter);
    storyCaption.textContent = chapter.image.caption;
    imageCredit.href = chapter.image.creditUrl;

    // Update the historical source
    storySourceLink.textContent = chapter.source.label;
    storySourceLink.href = chapter.source.url;
    // Update chapter progress
    chapterProgress.textContent =
        String(index + 1).padStart(2, "0") +
        " / " +
        String(chapters.length).padStart(2, "0");
    // Disable unavailable navigation buttons.
    previousButton.disabled = index === 0;
    nextButton.disabled = index === chapters.length - 1;
}

/* Open a historical chapter */
function openChapter(index: number, trigger: HTMLButtonElement | null): void {

    // Prevent invalid chapter selections.
    if (
        !Number.isInteger(index) ||
        index < 0 ||
        index >= chapters.length
    ) {
        return;
    }

    // Clicking the same chapter closes it
    if (activeChapter === index) {
        closeChapter();
        return;
    }

    // Update the interaction state
    activeChapter = index;
    lastTrigger = trigger;

    // Render the selected article
    renderStory(index);

    // Reveal the article
    reader.hidden = false;

    // Update the appearance of the card
    updateHotspots();
    highlightRegion(activeChapter);

    
    storyTitle.focus({
        preventScroll: true
    });

    // reduced-motion preferences
    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    // Bring the article into view!!
    reader.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start"
    });

}
/* Close the current chapter */

/*website remembers where visitor came from in this improved closeChapter func */
function closeChapter() {

    activeChapter = -1;

    reader.hidden = true;

    updateHotspots();
    highlightRegion(-1);

    if (lastTrigger) {

        lastTrigger.focus({
            preventScroll: true
        });

        const destination = requireElement(
            lastTrigger.closest("#chapter-index")
                ? "#contents"
                : "#artifact",
            HTMLElement
        );

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        destination.scrollIntoView({
            behavior: reducedMotion ? "auto" : "smooth",
            block: "start"
        });

    }

    lastTrigger = null;
}
/* Event listeners */

// Clicking an interactive punch

hotspots.addEventListener("click", function (event) {
    if (!(event.target instanceof Element)) {
        return;
    }

    const button = event.target.closest(".hotspot");

    if (!(button instanceof HTMLButtonElement)) {
        return;
    }

    const index = Number(button.dataset.chapter);

    openChapter(index, button);
});

// Clicking the close button.

closeButton.addEventListener("click", closeChapter);

// Closing the article with the Escape key.

document.addEventListener("keydown", function (event) {
    if (
        event.key !== "Escape" ||
        activeChapter === -1
    ) {
        return;
    }

    if (!(event.target instanceof Node)) {
        return;
    }

    const focusInsideReader =
        reader.contains(event.target);

    const focusOnTrigger =
        lastTrigger?.contains(event.target) ?? false;

    if (focusInsideReader || focusOnTrigger) {
        event.preventDefault();

        closeChapter();
    }
});

storyImage.addEventListener("error", function () {

    storyImage.hidden = true;

});

chapterIndex.addEventListener("click", function (event) {
    if (!(event.target instanceof Element)) {
        return;
    }

    const button =
        event.target.closest(".index-button");

    if (!(button instanceof HTMLButtonElement)) {
        return;
    }

    const index = Number(button.dataset.chapter);

    openChapter(index, button);
});

// Previous chapter
previousButton.addEventListener("click", function () {
    if (activeChapter > 0) {
        openChapter(activeChapter - 1, lastTrigger);
    }
});

// Next chapter
nextButton.addEventListener("click", function () {
    if (
        activeChapter >= 0 &&
        activeChapter < chapters.length - 1
    ) {
        openChapter(activeChapter + 1, lastTrigger);
    }
});

/* Preload historical photographs; they tend to lag*/

const preloadedImages = new Map<
    string,
    HTMLImageElement
>();

function preloadImages() {
    chapters.forEach(function (chapter) {
        const image = new Image();
        image.src = chapter.image.src;
        preloadedImages.set(chapter.image.src, image);
    });
}

/*validation */
generateCard();
generateHotspots();
generateIndex();
generateSources(); 
updateHotspots();
highlightRegion(activeChapter);

preloadImages(); 