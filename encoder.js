/* Card geometry */

const columns = 80;

const rowLabels = [
    "12", "11", "0", "1", "2", "3",
    "4", "5", "6", "7", "8", "9"
];


/* Character encoding table */

const characterMap = new Map();

characterMap.set(" ", []);


// Numerical characters

for (let number = 0; number <= 9; number++) {
    characterMap.set(
        String(number),
        [String(number)]
    );
}

const alphabetGroups = [
    {
        letters: "ABCDEFGHI",
        zone: "12",
        start: 1
    },
    {
        letters: "JKLMNOPQR",
        zone: "11",
        start: 1
    },
    {
        letters: "STUVWXYZ",
        zone: "0",
        start: 2
    }
];


alphabetGroups.forEach(function (group) {
    [...group.letters].forEach(function (letter, index) {
        characterMap.set(letter, [
            group.zone,
            String(group.start + index)
        ]);
    });
});

/* Reverse character lookup table */

const reverseMap = new Map();
characterMap.forEach(function (punches, character) {
    const key = punches.join("-");
    reverseMap.set(key, character);
});

/* Convert a message into a card */

function encodeMessage(message) {
    return Array.from(
        { length: columns },
        function (_, column) {
            const character = message[column] ?? " ";
            const punches = characterMap.get(character);

            return rowLabels.map(function (row) {
                return punches.includes(row);

            });
        }
    );
}

/* Convert a column back into a character */

function decodeColumn(columnState) {
    const punchedRows = rowLabels.filter(
        function (row, index) {
            return columnState[index];
        }
    );
    const key = punchedRows.join("-");
    return reverseMap.get(key) ?? null;
}

/* references */

const messageInput =
    document.querySelector("#encoding-message");
const characterCount =
    document.querySelector("#encoding-count");
const inputError =
    document.querySelector("#encoding-error");
const cardSVG =
    document.querySelector("#encoding-card");
const columnSelect =
    document.querySelector("#encoding-column");
const characterDisplay =
    document.querySelector("#encoding-character");
const patternDisplay =
    document.querySelector("#encoding-pattern");
const rowContainer =
    document.querySelector("#encoding-rows");
const binaryDisplay =
    document.querySelector("#encoding-binary");
const decodedOutput =
    document.querySelector("#encoding-output");
const statusDisplay =
    document.querySelector("#encoding-status");
const clearButton =
    document.querySelector("#encoding-clear");
const downloadButton =
    document.querySelector("#encoding-download");

/* Application state */

let cardState = encodeMessage("ADA LOVELACE");
let selectedColumn = 0;
const columnGraphics = [];
const rowButtons = [];

/*cardState	Stores all 960 Boolean punch positions
selectedColumn	Remembers the currently inspected column
columnGraphics	Stores references to the generated SVG elements
rowButtons	Stores references to the manual punching controls */


/*same programming technique as in script.js */
const svgNS = "http://www.w3.org/2000/svg";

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

/* SVG geometry */

const gridX = 30;
const gridY = 65;
const columnWidth = 10.5;
const rowHeight = 22;
const holeWidth = 5.6;
const holeHeight = 16;
const holeOffsetX =
    (columnWidth - holeWidth) / 2;
const holeOffsetY =
    (rowHeight - holeHeight) / 2;

/*straight rather than rotated? better considering that it is an experimental tool */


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
    // Heading
    const heading = createSVG("text", {
        x: 30,
        y: 25,
        fill: "#474448",
        "font-size": 12,
        "letter-spacing": 2
    }, "THE LOVELACE CARD / ENCODED RECORD");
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
        heading,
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
        const cells = [];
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

/* Update one column w/o rebuilding the SVG */

function renderColumn(column) {
    const state = cardState[column];
    const graphics = columnGraphics[column];
    state.forEach(function (punched, row) {
        const cell = graphics.cells[row];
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
        option.value = column;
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
        button.dataset.row = index;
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


function updateInspector() {
    const state = cardState[selectedColumn];
    const character = decodeColumn(state);

    // Synchronize the column selector
    columnSelect.value = selectedColumn;

    // Move the highlighted region
    columnHighlight.setAttribute(
        "x",
        gridX + selectedColumn * columnWidth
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
            String(state[index])
        );
    });
    // Display a modern binary representation
    binaryDisplay.textContent =
        "Binary: " +
        state.map(function (punched) {
            return punched ? "1" : "0";
        }).join("");
}

/*Historical punched-card operators would not necessarily have viewed each column this way
but this helps demonstrate with boolean values */

/*basically a twin of openChapter() */
function selectColumn(column) {
    if (
        !Number.isInteger(column) ||
        column < 0 ||
        column >= columns
    ) {
        return;
    }
    selectedColumn = column;
    updateInspector();
}

/*validate index -> update state -> update interface */

/*must make sure than input satisfiers rules of the encoding system */


function handleMessageInput() {
    const message = messageInput.value;

    // Update the character counter
    characterCount.textContent =
        message.length + " / " + columns;

    // Validate the maximum length
    if (message.length > columns) {
        inputError.textContent =
            "A punch card can contain only 80 characters. " +
            "The previous card has been retained.";
        messageInput.setAttribute(
            "aria-invalid",
            "true"
        );
        return;
    }
    // Validate supported characters
    if (/[^A-Za-z0-9 ]/.test(message)) {
        inputError.textContent =
            "Use letters A–Z, numbers 0–9 and spaces only. " +
            "The previous card has been retained.";
        messageInput.setAttribute(
            "aria-invalid",
            "true"
        );
        return;
    }
    // Clear any previous errors
    inputError.textContent = "";
    messageInput.setAttribute(
        "aria-invalid",
        "false"
    );
    // Encode the validated message
    cardState = encodeMessage(
        message.toUpperCase()
    );
    // Render the new state
    renderCard();
}

/*NOT removing invalid chars, but preserving last valid card */


/*A blank column represents a legitimate space character
An unsupported pattern has no equivalent in our current character set */
function updateDecodedMessage() {
    const characters = cardState.map(
        decodeColumn
    );
    const unsupportedColumns = [];
    characters.forEach(function (character, index) {
        if (character === null) {
            unsupportedColumns.push(index + 1);
        }
    });

    const message = characters.map(
        function (character) {
            return character ?? "�";

        }
    ).join("").trimEnd();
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

function togglePunch(row) {
    if (
        !Number.isInteger(row) ||
        row < 0 ||
        row >= rowLabels.length
    ) {
        return;
    }

    // Reverse the Boolean state
    cardState[selectedColumn][row] =
        !cardState[selectedColumn][row];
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
    const target = event.target.closest("[data-column]");
    if (!target) {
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
    const scale = cardSVG.clientWidth / 900;
    const position =
        (gridX + selectedColumn * columnWidth) * scale;
    if (
        position < viewport.scrollLeft ||
        position + columnWidth * scale >
            viewport.scrollLeft + viewport.clientWidth
    ) {
        viewport.scrollLeft =
            Math.max(
                0,
                position - viewport.clientWidth / 2
            );
    }
});

/* Manual punch interaction */

rowContainer.addEventListener("click", function (event) {
    const button = event.target.closest(".punch-toggle");
    if (!button) {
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

    // Remove interactive interface elements
    copy.querySelectorAll("[data-ui]").forEach(
        function (element) {
            element.remove();
        }
    );

    // Define standalone image dimensions
    copy.setAttribute("width", "900");
    copy.setAttribute("height", "397");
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
    cardSVG.parentElement.scrollLeft = 0;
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