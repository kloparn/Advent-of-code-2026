import { importFiledata, type FileObject } from "../helpers/utils.ts";

const fileParser = (str: string): string[] => str.split("")

const data = "roygbv";
const program: string[] = importFiledata("./day-2/data.example", fileParser);
// const program: string[] = importFiledata("./day-2/data", fileParser);

// ------------- Part 1 -------------- 

let position = [...data].findIndex((c) => c === "r");
let start = position;
let travelInstructions = structuredClone(program);

let lookingFor: string | undefined = travelInstructions.shift();

outer: while (lookingFor !== undefined) {
    for (let i = position + 1; i % data.length < data.length; i++) {
        if (data[i % data.length] === lookingFor) {
            lookingFor = travelInstructions.shift();
            position = i;
            continue outer;
        }
    }
}

console.log(`Part 1: Total traveled spaces ${position - start}`);

// -------------- Part 2 ----------------
position = [...data].findIndex((c) => c === "r");
start = position;

// We now sort the travelInstructions to the best sorting of longest path.
const bestOrder = "rvbgyo".split("");

while(bestOrder.length) {
    const toSplice = [];
    for (let i = 0; i < program.length; i++) {
        if (program[i] === bestOrder[0]) {
            travelInstructions.push(program[i]);
            toSplice.push(i);
        }
    }

    // We splice out the usedNumbers;
    for (const i of toSplice.reverse()) {
        program.splice(i, 1);
    }

    // We're done with ordering one space.
    bestOrder.shift();
}

lookingFor = travelInstructions.shift();

outer: while (lookingFor !== undefined) {
    for (let i = position + 1; i % data.length < data.length; i++) {
        if (data[i % data.length] === lookingFor) {
            lookingFor = travelInstructions.shift();
            position = i;
            continue outer;
        }
    }
}

console.log(`Part 2: Total traveled spaces ${position - start}`);
