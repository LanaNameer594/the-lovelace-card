import {
    readFileSync,
    writeFileSync,
    mkdirSync,
    existsSync
} from "node:fs";

import { join } from "node:path";


/* Source stylesheet */

const source = readFileSync("styles.css", "utf8");

const lines = source.split("\n");


/* Original stylesheet section boundaries */

const sections = [
    ["tokens.css", null],

    ["base.css", "html {"],

    ["navigation.css", "/* Navigation */"],

    ["opening.css", "/* Opening composition */"],

    ["exhibition.css", "/* Punch card exhibition */"],

    ["reader.css", ".reader {"],

    ["archive.css", ".contents {"],

    [
        "reader-typography.css",
        "/*Initial script seperation from remaining sans word*/"
    ],

    ["encoding.css", "/*encoding section styling*/"],

    ["responsive.css", "/* Tablet */"],

    [
        "refinements.css",
        "/* Encoding Lab — editorial refinement */"
    ]
];


/* Locate each section */

let previous = -1;

const offsets = sections.map(function ([filename, marker]) {
    const start = marker === null
        ? 0
        : lines.findIndex(function (line, index) {
            return (
                index > previous &&
                line.trim() === marker
            );
        });

    if (start === -1) {
        throw new Error(
            `Could not find section for ${filename}: ${marker}`
        );
    }

    previous = start;

    return start;
});


/* Extract stylesheet modules */

const modules = sections.map(function ([filename], index) {
    const start = offsets[index];

    const end =
        offsets[index + 1] ?? lines.length;

    const content =
        lines.slice(start, end).join("\n") +
        (end < lines.length ? "\n" : "");

    return {
        filename,
        content
    };
});


/* Verify that no original content was lost */

const reconstructed = modules.map(function (module) {
    return module.content;
}).join("");

if (reconstructed !== source) {
    throw new Error(
        "Stylesheet verification failed. No files were modified."
    );
}


/* Prevent accidental overwrites */

const outputDirectory = "src/styles";

const backupPath = "styles.before-modularization.css";

if (existsSync(backupPath)) {
    throw new Error(
        "A stylesheet backup already exists."
    );
}

modules.forEach(function (module) {
    const path = join(
        outputDirectory,
        module.filename
    );

    if (existsSync(path)) {
        throw new Error(
            `Stylesheet already exists: ${path}`
        );
    }
});


/* Back up the original stylesheet */

writeFileSync(backupPath, source, {
    encoding: "utf8",
    flag: "wx"
});


/* Write the new stylesheet modules */

mkdirSync(outputDirectory, {
    recursive: true
});

modules.forEach(function (module) {
    const path = join(
        outputDirectory,
        module.filename
    );

    writeFileSync(path, module.content, {
        encoding: "utf8",
        flag: "wx"
    });

    console.log(`Created ${path}`);
});


/* Generate the new stylesheet entry point */

const entryPoint = modules.map(function (module) {
    return `@import "./src/styles/${module.filename}";`;
}).join("\n") + "\n";

writeFileSync("styles.css", entryPoint, "utf8");


/* Completed */

console.log(
    "\nCSS modularization completed successfully."
);

console.log(
    "Original stylesheet saved as " + backupPath
);