import { gcd, importFiledata, lcm } from "../helpers/utils.ts"

type PasswordSetup = {
    seed: string,
    start: number,
    length: number
}

const passwordParser = (str: string): PasswordSetup => {
    const lines = str.split(/\n/);

    const obj: PasswordSetup = {
        seed: lines[0].split(" ").at(-1)!,
        start: Number(lines[1].split(" ").at(-1)),
        length: Number(lines[2].split(" ").at(-1))
    }

    return obj;
}

let { seed, start, length } : PasswordSetup = importFiledata("./day-8/data.example", passwordParser);
// let { seed, start, length } : PasswordSetup = importFiledata("./day-8/data", passwordParser);

// --------- Part 1 -------- 
let password = "";

let generatedPassword = seed;

for (let i = 0, j = 1;; i++, j++) {
    const generatedBit = generatedPassword.substring(i, i + j);
    
    // We have to reverse the generated part and add it to the string.

    const reversedBit = generatedBit.split("").reverse().join("");
    generatedPassword += reversedBit;

    if (generatedPassword.length >= start + length) {
        password = generatedPassword.substring(start - 1, start + length - 1);
        break;
    }
}

console.log("Part 1 :", password);

// ------- Part 2 --------

// Part 2 entails that we have to add "100000000000000" to the start value.

// We reset
password = "";
generatedPassword = seed;

// The extra rule
start += 100000000000000;

const chunkStart = (n: number) => seed.length + n * (n + 1) / 2;

const getGeneratedChar = (target: number): string => {
    let index = target;

    while (index >= seed.length) {
        // Find n such that chunk n contains index.
        const distance = index - seed.length;

        // Invert the triangular chunk-start formula; the 8 comes from the quadratic formula.
        let n = Math.floor((Math.sqrt(8 * distance + 1) - 1) / 2);

        // Correct for any rounding at chunk boundaries.
        while (chunkStart(n + 1) <= index) n++;
        while (chunkStart(n) > index) n--;

        // The chunk was appended in reverse, so trace this character back.
        index = 2 * n - (index - chunkStart(n));
    }

    return seed[index];
};

password = "";

for (let offset = 0; offset < length; offset++) {
    // Convert the 1-based start from the input to a 0-based index.
    password += getGeneratedChar(start - 1 + offset);
}

console.log("Part 2 :", password);