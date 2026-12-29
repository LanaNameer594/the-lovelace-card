import {
    columns,
    rowLabels,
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
import {
    validateMessage,
    encodeMessage,
    decodeColumn,
    decodeCard
} from "./src/core/encoding.ts";
import type { CardState } from "./src/core/encoding.ts";

/* DOM references */

const messageInput = requireElement(
    "#encoding-message", HTMLInputElement
);

const characterCount = requireElement(
    "#encoding-count", HTMLSpanElement
);

const inputError = requireElement(
    "#encoding-error", HTMLParagraphElement
);

const cardSVG = requireElement(
    "#encoding-card", SVGSVGElement
);

const columnSelect = requireElement(
    "#encoding-column", HTMLSelectElement
);

const characterDisplay = requireElement(
    "#encoding-character", HTMLDivElement
);

const patternDisplay = requireElement(
    "#encoding-pattern", HTMLParagraphElement
);

const rowContainer = requireElement(
    "#encoding-rows", HTMLDivElement
);

const binaryDisplay = requireElement(
    "#encoding-binary", HTMLParagraphElement
);

const decodedOutput = requireElement(
    "#encoding-output", HTMLOutputElement
);

const statusDisplay = requireElement(
    "#encoding-status", HTMLParagraphElement
);

const clearButton = requireElement(
    "#encoding-clear", HTMLButtonElement
);

const downloadButton = requireElement(
    "#encoding-download", HTMLButtonElement
);
const inspectorStatus = requireElement(
    "#encoding-inspector-status",
    HTMLParagraphElement
);

/* Application state */

interface PunchCellGraphics {
    number: SVGTextElement;
    hole: SVGRectElement;
}

interface ColumnGraphics {
    character: SVGTextElement;
    cells: PunchCellGraphics[];
}

let cardState: CardState =
    encodeMessage("ADA LOVELACE");

let selectedColumn: number = 0;

const columnGraphics: ColumnGraphics[] = [];

const rowButtons: HTMLButtonElement[] = [];

/* every graphical column must contain an SVG character element and an array of graphical punch cells*/


/* Selected column indicator */

const columnHighlight = createSVG("rect", {

    x: gridX,
    y: gridY - 4,

    width: columnWidth,
    height: rowLabels.length * rowHeight + 8,

    fill: "#93E1D8",
    opacity: .55,

    "pointer-events": "none",
    "data-ui": "true"

});


/* Generate the card graphic */

function generateEncodingCard() {
    cardSVG.setAttribute(
        "font-family",
        "Arial, sans-serif"
    );

    // Paper background
    const paper = createSVG("path", {
        d: "M0 0 H862 L900 38 V397 H0 Z",
        fill: "#F5E6E8"
    });
    // Interior border
    const border = createSVG("path", {
        d: "M12 12 H856 L888 44 V385 H12 Z",
        fill: "none",
        stroke: "#474448",
        "stroke-opacity": .4,
        "stroke-width": .7
    });

    // Footer divider
    const rule = createSVG("line", {
        x1: 30,
        y1: 353,
        x2: 870,
        y2: 353,
        stroke: "#474448",
        "stroke-opacity": .4
    });
    const footer = createSVG("text", {
        x: 870,
        y: 372,
        "text-anchor": "end",
        "font-size": 10,
        fill: "#474448"
    }, "80 × 12");
    cardSVG.append(
        paper,
        border,
        columnHighlight,
        rule,
        footer
    );

    // Groups for printed content and interaction
    const printGroup = createSVG("g", {});

    const hitGroup = createSVG("g", {
        "data-ui": "true"
    });

    // Generate all 80 columns
    for (let column = 0; column < columns; column++) {
        const x = gridX + column * columnWidth;
        const centerX = x + columnWidth / 2;
        // Character printed above each column
        const character = createSVG("text", {
            x: centerX,
            y: 42,
            fill: "#2D232E",
            "font-size": 8,
            "text-anchor": "middle"
        });

        // Column number
        const columnNumber = createSVG("text", {
            x: centerX,
            y: 55,
            fill: "#474448",
            "font-size": 5.5,
            "text-anchor": "middle"
        }, column + 1);
        const bottomNumber = createSVG("text", {
            x: centerX,
            y: 341,
            fill: "#474448",
            "font-size": 5.5,
            "text-anchor": "middle"
        }, column + 1);
        printGroup.append(
            character,
            columnNumber,
            bottomNumber
        );
        // Store each column's graphical elements
        const cells: PunchCellGraphics[] = [];
        // Generate all 12 possible punch positions
        for (let row = 0; row < rowLabels.length; row++) {
            const y = gridY + row * rowHeight;

            const number = createSVG("text", {
                x: centerX,
                y: y + 14,
                fill: "#474448",
                opacity: .6,
                "font-size": 6.5,
                "text-anchor": "middle"
            }, rowLabels[row]);
            const hole = createSVG("rect", {
                x: x + holeOffsetX,
                y: y + holeOffsetY,
                width: holeWidth,
                height: holeHeight,
                rx: .2,
                fill: "#2D232E"
            });
            printGroup.append(number, hole);
            cells.push({
                number: number,
                hole: hole
            });
        }
        // Store references for future updates
        columnGraphics.push({
            character: character,
            cells: cells
        });
        // Invisible clickable column
        const hitArea = createSVG("rect", {
            x: x,
            y: 33,
            width: columnWidth,
            height: 311,
            fill: "transparent",
            "data-column": column
        });
        hitGroup.append(hitArea);
    }
    cardSVG.append(printGroup, hitGroup);
}

/* additional checks prevent invalid array access*/

function renderColumn(column: number): void {
    const state = cardState[column];
    const graphics = columnGraphics[column];

    if (!state || !graphics) {
        return;
    }

    state.forEach(function (punched, row) {
        const cell = graphics.cells[row];

        if (!cell) {
            return;
        }

        cell.hole.setAttribute(
            "visibility",
            punched ? "visible" : "hidden"
        );

        cell.number.setAttribute(
            "visibility",
            punched ? "hidden" : "visible"
        );
    });

    const character = decodeColumn(state);

    graphics.character.textContent =
        character ?? "?";
}

function renderCard() {
    cardState.forEach(function (_, column) {
        renderColumn(column);
    });
    updateInspector();
    updateDecodedMessage();
}

/*when a new message is entered, all 80 cols will be updated */
/*when someone manually changes one punch, only affected col is updated */

function generateColumnSelector() {
    for (let column = 0; column < columns; column++) {
        const option = document.createElement("option");
        option.value = String(column);
        option.textContent =
            String(column + 1).padStart(2, "0");
        columnSelect.append(option);
    }
}

/*alt way to inspect the card */


/*The button displaying 12 will have row index 0, 
the button displaying 11 will have row index 1, and so forth */
function generateRowButtons() {
    rowLabels.forEach(function (row, index) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "punch-toggle";
        button.dataset.row = String(index);
        button.textContent = row;
        button.setAttribute(
            "aria-label",
            "Punch row " + row
        );
        button.setAttribute(
            "aria-pressed",
            "false"
        );
        rowContainer.append(button);
        rowButtons.push(button);
    });
}


function updateInspector(announce: boolean = false): void {
    const state = cardState[selectedColumn];

    if (!state) {
        return;
    }

    const character = decodeColumn(state);

    // Synchronize the column selector
    columnSelect.value = String(selectedColumn);

    // Move the highlighted region
    columnHighlight.setAttribute(
        "x",
        String(gridX + selectedColumn * columnWidth)
    );

    // Display the decoded character
    if (character === null) {
        characterDisplay.textContent = "?";
    } else if (character === " ") {
        characterDisplay.textContent = "␣";
    } else {
        characterDisplay.textContent = character;
    }
    // Identify the punched rows
    const punchedRows = rowLabels.filter(
        function (row, index) {
            return state[index];
        }
    );
    patternDisplay.textContent =
        punchedRows.length > 0
            ? "Rows: " + punchedRows.join(" + ")
            : "No punches / Space";

    // Update the manual button states
    rowButtons.forEach(function (button, index) {
        button.setAttribute(
            "aria-pressed",
            String(state[index] === true)
        );
    });
    // Display a modern binary representation
    binaryDisplay.textContent =
        "Binary: " +
        state.map(function (punched) {
            return punched ? "1" : "0";
        }).join("");
    
    if (announce) {
        const spokenCharacter =
            character === null
                ? "Unsupported pattern"
                : character === " "
                    ? "Space"
                    : character;

        const spokenPattern =
            punchedRows.length > 0
                ? `Punched rows ${punchedRows.join(", ")}.`
                : "No punches.";

        inspectorStatus.textContent =
            `Column ${selectedColumn + 1}: ` +
            `${spokenCharacter}. ${spokenPattern}`;
    } else {
        inspectorStatus.textContent = "";
    }
}

/*Historical punched-card operators would not necessarily have viewed each column this way
but this helps demonstrate with boolean values */

function selectColumn(column: number): void {
    if (
        !Number.isInteger(column) ||
        column < 0 ||
        column >= columns
    ) {
        return;
    }
    selectedColumn = column;
    updateInspector(true);
}

/*validate index -> update state -> update interface */

/*must make sure than input satisfiers rules of the encoding system */


function handleMessageInput() {
    const message = messageInput.value;

    // Update the character counter
    characterCount.textContent =
        message.length + " / " + columns;

    // Validate the message
    const validationError = validateMessage(message);

    if (validationError) {
        if (validationError === "too-long") {
            inputError.textContent =
                "A punch card can contain only 80 characters. " +
                "The previous card has been retained.";
        } else {
            inputError.textContent =
                "Use letters A–Z, numbers 0–9 and spaces only. " +
                "The previous card has been retained.";
        }

        messageInput.setAttribute(
            "aria-invalid",
            "true"
        );

        return;
    }

    // Clear previous errors
    inputError.textContent = "";

    messageInput.setAttribute(
        "aria-invalid",
        "false"
    );

    // Encode the validated message
    cardState = encodeMessage(message);

    // Render the new state
    renderCard();
}

/*NOT removing invalid chars, but preserving last valid card */


/*now only responsible for displaying decoded result */
function updateDecodedMessage() {
    const {
        message,
        unsupportedColumns
    } = decodeCard(cardState);

    decodedOutput.textContent =
        message || "(Blank card)";

    if (unsupportedColumns.length > 0) {
        statusDisplay.textContent =
            "Unsupported punch patterns in columns: " +
            unsupportedColumns.join(", ") +
            ". The symbol � indicates an unsupported pattern.";
    } else {
        statusDisplay.textContent =
            "All columns are valid. " +
            "Trailing blank columns are omitted.";
    }
}

/*manual punching */

function togglePunch(row: number): void {
    if (
        !Number.isInteger(row) ||
        row < 0 ||
        row >= rowLabels.length
    ) {
        return;
    }

    const state = cardState[selectedColumn];
    const punched = state?.[row];

    if (!state || punched === undefined) {
        return;
    }

    // Reverse the Boolean state
    state[row] = !punched;

    // Update only the affected column
    renderColumn(selectedColumn);

    updateInspector();
    updateDecodedMessage();
}
/*Event Listeners */


/* Live message encoding */

messageInput.addEventListener(
    "input",
    handleMessageInput
);

/* Select a column from the SVG */
cardSVG.addEventListener("click", function (event) {
    if (!(event.target instanceof Element)) {
        return;
    }

    const target =
        event.target.closest("[data-column]");

    if (!(target instanceof SVGRectElement)) {
        return;
    }

    selectColumn(
        Number(target.dataset.column)
    );
});

/* Select a column from the dropdown */
columnSelect.addEventListener("change", function () {
    selectColumn(
        Number(columnSelect.value)
    );

    // Reveal the selected column on smaller screens
    const viewport = cardSVG.parentElement;

    if (!viewport) {
        return;
    }

    const scale =
        cardSVG.clientWidth / cardWidth;

    const position =
        (gridX + selectedColumn * columnWidth) * scale;

    if (
        position < viewport.scrollLeft ||
        position + columnWidth * scale >
            viewport.scrollLeft + viewport.clientWidth
    ) {
        viewport.scrollLeft = Math.max(
            0,
            position - viewport.clientWidth / 2
        );
    }
});

/* Manual punch interaction */

rowContainer.addEventListener("click", function (event) {
    if (!(event.target instanceof Element)) {
        return;
    }

    const button =
        event.target.closest(".punch-toggle");

    if (!(button instanceof HTMLButtonElement)) {
        return;
    }

    togglePunch(
        Number(button.dataset.row)
    );
});

/*input fires while the visitor types, 
whereas change on a text field generally fires when the edited value is committed */


/*download card bc why not? abuse APIs */


/* Export the current punch card */

function downloadCard() {
    // Create an independent copy of the SVG
    const copy = cardSVG.cloneNode(true);

    if (!(copy instanceof SVGSVGElement)) {
        throw new Error("Failed to clone the punch card.");
    }

    // Remove interactive interface elements
    copy.querySelectorAll("[data-ui]").forEach(
        function (element) {
            element.remove();
        }
    );

    // Define standalone image dimensions
    copy.setAttribute("width", String(cardWidth));
    copy.setAttribute("height", String(cardHeight));
    copy.setAttribute(
        "xmlns",
        "http://www.w3.org/2000/svg"
    );
    // Convert the SVG structure into text
    const serializer = new XMLSerializer();
    const svgText = serializer.serializeToString(copy);
    // Create a downloadable file
    const file = new Blob(
        [svgText],
        { type: "image/svg+xml;charset=utf-8" }
    );
    // Create a temporary browser URL
    const url = URL.createObjectURL(file);
    // Create a temporary download link
    const link = document.createElement("a");
    link.href = url;
    link.download = "the-lovelace-card.svg";

    document.body.append(link);
    link.click();
    link.remove();
    // Release the temporary URL

    setTimeout(function () {
        URL.revokeObjectURL(url);
    }, 1000);
}


/* Clear the card */

clearButton.addEventListener("click", function () {
    messageInput.value = "";
    selectedColumn = 0;

    const viewport = cardSVG.parentElement;

    if (viewport) {
        viewport.scrollLeft = 0;
    }

    handleMessageInput();
});


/* Download the current card */

downloadButton.addEventListener(
    "click",
    downloadCard
);


/*Initialization!*/

generateEncodingCard();
generateColumnSelector();
generateRowButtons();
handleMessageInput();