import {
    describe,
    it,
    expect
} from "vitest";

import {
    validateMessage,
    encodeMessage,
    decodeColumn,
    decodeCard
} from "../../src/core/encoding.ts";


/* Independent test helper */

const testRows = [
    "12", "11", "0", "1", "2", "3",
    "4", "5", "6", "7", "8", "9"
];

function makeColumn(...punchedRows) {
    return testRows.map(function (row) {
        return punchedRows.includes(row);
    });
}


/* Message validation */

describe("validateMessage", function () {

    it("accepts an empty message", function () {
        expect(validateMessage("")).toBeNull();
    });

    it("accepts letters, numbers and spaces", function () {
        expect(validateMessage("ADA 1843")).toBeNull();
    });

    it("accepts lowercase letters", function () {
        expect(validateMessage("lovelace")).toBeNull();
    });

    it("accepts exactly 80 characters", function () {
        expect(
            validateMessage("A".repeat(80))
        ).toBeNull();
    });

    it("rejects messages longer than 80 characters", function () {
        expect(
            validateMessage("A".repeat(81))
        ).toBe("too-long");
    });

    it.each([
        "HELLO!",
        "CAFÉ",
        "A\nB",
        "A\tB"
    ])("rejects unsupported input %j", function (message) {
        expect(
            validateMessage(message)
        ).toBe("unsupported-characters");
    });

    it("rejects non-string input", function () {
        expect(function () {
            validateMessage(null);
        }).toThrow(TypeError);
    });

});


/* Card structure and encoding */

describe("encodeMessage", function () {

    it("generates exactly 80 columns", function () {
        const card = encodeMessage("ADA");

        expect(card).toHaveLength(80);
    });

    it("generates 12 punch positions per column", function () {
        const card = encodeMessage("ADA");

        card.forEach(function (column) {
            expect(column).toHaveLength(12);
        });
    });

    it("stores exactly 960 Boolean punch positions", function () {
        const card = encodeMessage("ADA");

        const punches = card.flat();

        expect(punches).toHaveLength(960);

        expect(
            punches.every(function (value) {
                return typeof value === "boolean";
            })
        ).toBe(true);
    });

    it("normalizes lowercase letters", function () {
        expect(
            encodeMessage("ada")
        ).toEqual(
            encodeMessage("ADA")
        );
    });

    it("pads unused columns with blank punches", function () {
        const card = encodeMessage("A");

        card.slice(1).forEach(function (column) {
            expect(column).toEqual(makeColumn());
        });
    });

    it("generates a blank card for empty input", function () {
        const card = encodeMessage("");

        expect(
            card.flat().every(function (punched) {
                return punched === false;
            })
        ).toBe(true);
    });

    it("creates independent column arrays", function () {
        const card = encodeMessage("");

        card[0][0] = true;

        expect(card[1][0]).toBe(false);
    });

    it("encodes a complete 80-character message", function () {
        const message = "A".repeat(80);

        expect(
            decodeCard(encodeMessage(message)).message
        ).toBe(message);
    });

    it("throws an error for an excessively long message", function () {
        expect(function () {
            encodeMessage("A".repeat(81));
        }).toThrow(RangeError);
    });

    it("throws an error for unsupported characters", function () {
        expect(function () {
            encodeMessage("ADA!");
        }).toThrow(TypeError);
    });

});


/* Character mapping verification */

describe("Character encoding and decoding", function () {

    const cases = [
        [" ", []],

        ["0", ["0"]],
        ["1", ["1"]],
        ["2", ["2"]],
        ["3", ["3"]],
        ["4", ["4"]],
        ["5", ["5"]],
        ["6", ["6"]],
        ["7", ["7"]],
        ["8", ["8"]],
        ["9", ["9"]],

        ["A", ["12", "1"]],
        ["B", ["12", "2"]],
        ["C", ["12", "3"]],
        ["D", ["12", "4"]],
        ["E", ["12", "5"]],
        ["F", ["12", "6"]],
        ["G", ["12", "7"]],
        ["H", ["12", "8"]],
        ["I", ["12", "9"]],

        ["J", ["11", "1"]],
        ["K", ["11", "2"]],
        ["L", ["11", "3"]],
        ["M", ["11", "4"]],
        ["N", ["11", "5"]],
        ["O", ["11", "6"]],
        ["P", ["11", "7"]],
        ["Q", ["11", "8"]],
        ["R", ["11", "9"]],

        ["S", ["0", "2"]],
        ["T", ["0", "3"]],
        ["U", ["0", "4"]],
        ["V", ["0", "5"]],
        ["W", ["0", "6"]],
        ["X", ["0", "7"]],
        ["Y", ["0", "8"]],
        ["Z", ["0", "9"]]
    ];

    it.each(cases)(
        "encodes and decodes character %j",
        function (character, punchedRows) {

            const expectedColumn =
                makeColumn(...punchedRows);

            expect(
                encodeMessage(character)[0]
            ).toEqual(expectedColumn);

            expect(
                decodeColumn(expectedColumn)
            ).toBe(character);
        }
    );

});


/* Invalid column patterns */

describe("decodeColumn", function () {

    it("decodes a blank column as a space", function () {
        expect(
            decodeColumn(makeColumn())
        ).toBe(" ");
    });

    it("identifies unsupported punch combinations", function () {
        expect(
            decodeColumn(makeColumn("12", "11"))
        ).toBeNull();
    });

    it("rejects invalid column lengths", function () {
        expect(
            decodeColumn([true, false])
        ).toBeNull();
    });

    it("rejects non-Boolean punch positions", function () {
        const column = makeColumn();

        column[0] = "1";

        expect(decodeColumn(column)).toBeNull();
    });

    it("rejects non-array input", function () {
        expect(decodeColumn(null)).toBeNull();
    });

    it("rejects sparse arrays", function () {
        expect(
            decodeColumn(new Array(12))
        ).toBeNull();
    });

});


/* Complete card decoding */

describe("decodeCard", function () {

    it("recovers the original encoded message", function () {
        const message = "ADA LOVELACE";

        const result = decodeCard(
            encodeMessage(message)
        );

        expect(result.message).toBe(message);

        expect(
            result.unsupportedColumns
        ).toEqual([]);
    });

    it("preserves leading and internal spaces", function () {
        const card = encodeMessage(" ADA  LOVELACE");

        expect(
            decodeCard(card).message
        ).toBe(" ADA  LOVELACE");
    });

    it("omits trailing blank columns", function () {
        const card = encodeMessage("ADA   ");

        expect(
            decodeCard(card).message
        ).toBe("ADA");
    });

    it("decodes a blank card as an empty message", function () {
        const result = decodeCard(
            encodeMessage("")
        );

        expect(result.message).toBe("");

        expect(
            result.unsupportedColumns
        ).toEqual([]);
    });

    it("reflects manually modified punch positions", function () {
        const card = encodeMessage("ADA");

        card[0] = makeColumn("11", "1");

        expect(
            decodeCard(card).message
        ).toBe("JDA");
    });

    it("reports unsupported columns using one-based indexing", function () {
        const card = encodeMessage("ABC");

        card[0] = makeColumn("12", "11");
        card[2] = makeColumn("2", "3");

        const result = decodeCard(card);

        expect(
            result.unsupportedColumns
        ).toEqual([1, 3]);

        expect(result.message).toBe("�B�");
    });

    it("rejects cards with an invalid number of columns", function () {
        expect(function () {
            decodeCard([]);
        }).toThrow(RangeError);
    });

    it("rejects non-array card data", function () {
        expect(function () {
            decodeCard(null);
        }).toThrow(RangeError);
    });

});