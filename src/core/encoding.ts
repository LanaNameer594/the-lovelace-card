import {
    columns,
    rowLabels
} from "./geometry.ts";

import type { PunchRow } from "./geometry.ts";


/* Type definitions */

export type CardColumn = boolean[];

export type CardState = CardColumn[];

export type ValidationError =
    | "too-long"
    | "unsupported-characters"
    | null;

export interface DecodedCard {
    message: string;
    unsupportedColumns: number[];
}


/* Character encoding table */

const characterMap = new Map<
    string,
    readonly PunchRow[]
>();

characterMap.set(" ", []);


// Numerical characters

const numericRows = rowLabels.slice(2);

numericRows.forEach(function (row) {
    characterMap.set(row, [row]);
});


// Alphabetical characters

const alphabetGroups = [
    {
        letters: "ABCDEFGHI",
        zone: "12",
        rows: numericRows.slice(1)
    },
    {
        letters: "JKLMNOPQR",
        zone: "11",
        rows: numericRows.slice(1)
    },
    {
        letters: "STUVWXYZ",
        zone: "0",
        rows: numericRows.slice(2)
    }
] as const;

alphabetGroups.forEach(function (group) {
    group.rows.forEach(function (row, index) {
        const letter = group.letters.charAt(index);

        characterMap.set(letter, [
            group.zone,
            row
        ]);
    });
});


/* Reverse character lookup table */

const reverseMap = new Map<string, string>();

characterMap.forEach(function (punches, character) {
    const key = punches.join("-");
    reverseMap.set(key, character);
});


/* Validate a message */

export function validateMessage(
    message: unknown
): ValidationError {

    if (typeof message !== "string") {
        throw new TypeError("Message must be a string.");
    }

    if (message.length > columns) {
        return "too-long";
    }

    if (/[^A-Za-z0-9 ]/.test(message)) {
        return "unsupported-characters";
    }

    return null;
}


/* Convert a message into a card */

export function encodeMessage(
    message: string
): CardState {

    const validationError = validateMessage(message);

    if (validationError === "too-long") {
        throw new RangeError(
            "A punch card can contain only 80 characters."
        );
    }

    if (validationError === "unsupported-characters") {
        throw new TypeError(
            "Use letters A–Z, numbers 0–9 and spaces only."
        );
    }

    const normalizedMessage = message.toUpperCase();

    return Array.from(
        { length: columns },
        function (_, column) {
            const character =
                normalizedMessage[column] ?? " ";

            const punches = characterMap.get(character);

            if (punches === undefined) {
                throw new Error(
                    `Missing encoding for character: ${character}`
                );
            }

            return rowLabels.map(function (row) {
                return punches.includes(row);
            });
        }
    );
}


/* Convert a column back into a character */

export function decodeColumn(
    columnState: unknown
): string | null {

    if (
        !Array.isArray(columnState) ||
        columnState.length !== rowLabels.length ||
        !rowLabels.every(function (_, index) {
            return typeof columnState[index] === "boolean";
        })
    ) {
        return null;
    }

    const punchedRows = rowLabels.filter(
        function (_, index) {
            return columnState[index];
        }
    );

    const key = punchedRows.join("-");

    return reverseMap.get(key) ?? null;
}


/* Decode an entire punch card */

export function decodeCard(
    cardState: unknown
): DecodedCard {

    if (
        !Array.isArray(cardState) ||
        cardState.length !== columns
    ) {
        throw new RangeError(
            "A punch card must contain exactly 80 columns."
        );
    }

    const characters = Array.from(
        cardState,
        decodeColumn
    );

    const unsupportedColumns: number[] = [];

    characters.forEach(function (character, index) {
        if (character === null) {
            unsupportedColumns.push(index + 1);
        }
    });

    const message = characters.map(function (character) {
        return character ?? "�";
    }).join("").trimEnd();

    return {
        message,
        unsupportedColumns
    };
}