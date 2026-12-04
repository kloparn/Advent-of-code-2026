import { type FileObject, importFiledata } from "../helpers/utils.ts"

const parseData = (str: string): FileObject => {
    return str.split(/\n/)
}

const barCodes: string[] = importFiledata("./day-4/data.example", parseData);
// const barCodes: string[] = importFiledata("./day-4/data", parseData);

const getShortestInstructionLength = (barCode: string): number => {
    for (let candidateLength = 1; candidateLength <= barCode.length; candidateLength++) {
        const slots: Array<string | null> = Array.from({ length: candidateLength }, () => null)
        let works = true;

        for (let index = 0; index < barCode.length; index++) {
            const char = barCode[index];

            if (char === "?") continue;

            const slot = index % candidateLength;

            if (slots[slot] === null) {
                slots[slot] = char;
            } else if (slots[slot] !== char) {
                works = false;
                break;
            }
        }

        if (works) return candidateLength;
    }

    return 0;
}

// ------------- Part 1 ------------

// Sum the shortest compatible instruction sequence for each barcode.
let instructionCost = 0;
for (const barCode of barCodes) {
    instructionCost += getShortestInstructionLength(barCode);
}

console.log("Part 1: ", instructionCost)

// ------------- Part 2 ------------

// Part 2... is one long long barcode.

console.log("Part 2: ", getShortestInstructionLength(barCodes.join("")));