
const svgNS = "http://www.w3.org/2000/svg";

/* SVG and HTML element references */
const columnNumbers = document.querySelector("#column-numbers");
const cardNumbers = document.querySelector("#card-numbers");
const cardHoles = document.querySelector("#card-holes");
const activeRegion = document.querySelector("#active-region");
const hotspots = document.querySelector("#hotspots");
const reader = document.querySelector("#reader");
const storyTitle = document.querySelector("#story-title");
const storyDate = document.querySelector("#story-date");
const storyBody = document.querySelector("#story-body");
const closeButton = document.querySelector("#close-story");
const storyNumber =
    document.querySelector("#story-number");
const storyImage =
    document.querySelector("#story-image");
const storyCaption =
    document.querySelector("#story-caption");
const imageCredit =
    document.querySelector("#image-credit");
const storySourceLink =
    document.querySelector("#story-source-link");
const previousButton =
    document.querySelector("#previous-story");
const nextButton =
    document.querySelector("#next-story");
const chapterProgress =
    document.querySelector("#chapter-progress");
const chapterIndex =
    document.querySelector("#chapter-index");
const sourceList =
    document.querySelector("#source-list");

/* Card geometry */

const columns = 80;

const rowLabels = [
    "12", "11", "0", "1", "2", "3",
    "4", "5", "6", "7", "8", "9"
];

const rows = rowLabels.length;
const cardWidth = 900;
const cardHeight = 397;
const gridX = 30;
const gridY = 65;
const columnWidth = 10.5;
const rowHeight = 22;
const holeWidth = 5.6;
const holeHeight = 16;
const holeOffsetX = (columnWidth - holeWidth) / 2;
const holeOffsetY = (rowHeight - holeHeight) / 2;

/* Historical chapters */


const chapters = [
    {
    title: "Before the computer.",
    date: "1843–1930 / The origins of programming",
    column: 9,
    row: 4,
    body: [
        "Long before the emergence of electronic computers, Ada Lovelace imagined the possibilities of a programmable machine. In 1843, she published extensive notes on Charles Babbage's Analytical Engine, a proposed mechanical computer designed to receive instructions through punched cards.",
        "Her notes included a method for calculating Bernoulli numbers, earning her recognition as one of the earliest computer programmers.",
        "Decades later, punched cards became a practical medium for data processing and programming, with IBM introducing its 80-column format in 1928. The Lovelace Card takes its name from Ada's pioneering vision, using the punched card as a gateway to the stories of women who shaped computing."
    ],
    image: {
        src: "images/ada-lovelace.png",
        alt: "Portrait of Ada Lovelace.",
        caption: "Ada Lovelace. Image sourced from The Engineer.",
        creditUrl: "https://www.theengineer.co.uk/content/in-depth/late-great-engineers-ada-lovelace-the-name-in-the-machine"
    },
    source: {
        label: "Computer History Museum — Ada Lovelace",
        url: "https://www.computerhistory.org/babbage/adalovelace/"
    }
},

    {
        title: "The invisible workforce.",
        date: "1930s onward / Data preparation",
        column: 26,
        row: 7,
        body: [
            "Behind the machines that processed information stood a workforce responsible for preparing it. Keypunch operators transferred written records into patterns of holes that machines could interpret.",
            "Many of these operators were women. The occupation was commonly classified as clerical work, even though accurate data preparation was essential to the functioning of computing systems.",
            "Their contributions reveal how the history of computing extends beyond the invention of machines. It also encompasses the people whose labor made those machines useful."
        ],
        image: {
            src: "images/keypunch.jpg",
            alt: "Workers seated at keypunch machines in a New Orleans office.",
            caption: "Keypunch operators, New Orleans, 1938. Works Progress Administration photograph.",
            creditUrl: "https://commons.wikimedia.org/wiki/File:NOLAPunchCards1938.jpg"
        },
        source: {
            label: "Computer History Museum — Punched cards and keypunch operators",
            url: "https://www.computerhistory.org/revolution/punched-cards/2/4/40"
        }
    },

    {
        title: "The women of ENIAC.",
        date: "1940s / Early programming",
        column: 40,
        row: 2,
        body: [
            "During the Second World War, electronic computing created new possibilities for performing complex mathematical calculations. Six women were selected to program ENIAC, an early general-purpose electronic digital computer.",
            "Programming the machine required an understanding of its mathematical operations and physical architecture. The programmers configured cables and switches to establish the sequence of calculations.",
            "Their work helped establish techniques that would become fundamental to computer programming, although widespread recognition of their contributions arrived much later."
        ],
        image: {
            src: "images/eniac.jpg",
            alt: "Two women configuring the controls of the ENIAC computer.",
            caption: "ENIAC programmers preparing the machine for its demonstration in 1946. US Army photograph.",
            creditUrl: "https://commons.wikimedia.org/wiki/File:Two_women_operating_ENIAC_(full_resolution).jpg"
        },
        source: {
            label: "Smithsonian — Human Computer Project",
            url: "https://womenshistory.si.edu/human-computer-project"
        }
    },

    {
        title: "Lois Haibt.",
        date: "1957 / Compiler development",
        column: 57,
        row: 6,
        body: [
            "Lois Haibt joined IBM after studying mathematics at Vassar College. She became the only woman on the original team responsible for developing FORTRAN, a pioneering high-level programming language.",
            "FORTRAN allowed programmers to express scientific and mathematical instructions in a form that was more accessible than writing machine-level instructions directly.",
            "Haibt's contribution belongs to a significant transition in computing history: the development of programming languages that increasingly separated human instructions from the underlying operations of the machine."
        ],
        image: {
            src: "images/fortran.jpg",
            alt: "Two people working with an IBM 704 computer.",
            caption: "IBM 704 computer at Langley. NASA/NACA archive. The photograph illustrates the hardware used by early FORTRAN systems.",
            creditUrl: "https://commons.wikimedia.org/wiki/File:IBM_Electronic_Data_Processing_Machine_-_GPN-2000-001881.jpg"
        },
        source: {
            label: "IBM — The history of FORTRAN",
            url: "https://www.ibm.com/history/fortran"
        }
    },

    {
        title: "Dorothy Vaughan.",
        date: "1950s–1960s / Scientific computing",
        column: 73,
        row: 4,
        body: [
            "Dorothy Vaughan worked as a mathematician at the Langley Memorial Aeronautical Laboratory. In 1949, she became the supervisor of the segregated West Area Computing Unit.",
            "As electronic computers began transforming scientific research, Vaughan developed expertise in FORTRAN. Her work bridged the transition between calculations performed by human computers and those performed electronically.",
            "She also contributed to the Scout Launch Vehicle Program. Her career demonstrates how mathematical knowledge and programming skills became interconnected during the development of modern scientific computing."
        ],
        image: {
            src: "images/dorothy-vaughan.jpg",
            alt: "Dorothy Vaughan.",
            caption: "Dorothy Vaughan. Image reproduced from SDS Tech.",
            creditUrl: "https://www.sdstech.co.za/post/dorothy-vaughan-a-pioneer-in-technology-and-a-beacon-of-change"
        },
        source: {
            label: "NASA — Dorothy Vaughan",
            url: "https://www.nasa.gov/centers-and-facilities/langley/dorothy-j-vaughan/"
        }
    }
];


/* Interaction state */
let activeChapter = -1;
let lastTrigger = null;

/* Reusable SVG element creation */

function createSVG(tag, attributes, content) {
    const element = document.createElementNS(svgNS, tag);
    for (const [key, value] of Object.entries(attributes)) {
        element.setAttribute(key, value);
    }
    if (content !== undefined) {
        element.textContent = content;
    }
    return element;
}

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
                        chapterIndex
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
        button.dataset.chapter = index;
        // Converting SVG coordinates into CSS percentages
        button.style.left = (x / cardWidth) * 100 + "%";
        button.style.top = (y / cardHeight) * 100 + "%";
        // Accessibility attributes
        button.setAttribute("aria-label", chapter.title);
        button.setAttribute("aria-expanded", "false");
        button.setAttribute("aria-controls", "reader");

        // Creating the visible chapter number

        const number = document.createElement("span");

        number.textContent =
            String(index + 1).padStart(2, "0");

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
        button.dataset.chapter = index;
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
function updateHotspots() {
    const buttons = document.querySelectorAll(".hotspot, .index-button");
    const holes = document.querySelectorAll(".chapter-hole");
    // Updating the HTML buttons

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
function highlightRegion(index) {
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

function updateStoryImage(chapter) {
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

function renderStory(index) {
    const chapter = chapters[index];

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

    reader.dataset.chapter = index + 1;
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
function openChapter(index, trigger) {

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

        const destination =
            lastTrigger.closest("#chapter-index")
                ? document.querySelector("#contents")
                : document.querySelector("#artifact");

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
    const button = event.target.closest(".hotspot");
    if (!button) {
        return;
    }
    const index = Number(button.dataset.chapter);
    openChapter(index, button);
});

// Clicking the close button.

closeButton.addEventListener("click", closeChapter);

// Closing the article with the Escape key.

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && activeChapter !== -1) {
        closeChapter();
    }
});

storyImage.addEventListener("error", function () {

    storyImage.hidden = true;

});

chapterIndex.addEventListener("click", function (event) {
    const button =
        event.target.closest(".index-button");
    if (!button) {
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

const preloadedImages = new Map();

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