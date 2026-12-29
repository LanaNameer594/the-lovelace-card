export interface Chapter {
    title: string;
    date: string;
    column: number;
    row: number;
    body: string[];

    image: {
        src: string;
        alt: string;
        caption: string;
        creditUrl: string;
    };

    source: {
        label: string;
        url: string;
    };
}
/* Historical chapters */


export const chapters: readonly Chapter[] = [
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