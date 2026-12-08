import { importFiledata } from "../helpers/utils.ts"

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

// const { seed, start, length } : PasswordSetup = importFiledata("./day-8/data.example", passwordParser);
const { seed, start, length } : PasswordSetup = importFiledata("./day-8/data", passwordParser);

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