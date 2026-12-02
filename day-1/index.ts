import { importFiledata, type FileObject } from "../helpers/utils.ts";

const dataParse = (str: string): FileObject => {
    const s = str.split(/\n/).map(Number);
    return s;
};

const data = importFiledata("./day-1/data.example", dataParse);
// const data = importFiledata("./day-1/data", dataParse);

// ----------- Part 1 ----------------
const countHash: { [key: string]: number} = {};

for (const id of data as number[]) {
    countHash[id] ? countHash[id]++ : countHash[id] = 1;
}

let sortedSizes = Object.entries(countHash).sort(([aa, ab], [ba, bb]) => bb - ab).map((it) => Number(it[0]));
let [first, second, third]: number[] = sortedSizes;

console.log("Part 1:", { first, second, third, multipliedId: first * second * third });

// ------------- Part 2 --------------

sortedSizes = Object.entries(countHash).sort(([aa, ab], [ba, bb]) => ab - bb).map((it) => Number(it[0]));
[first, second, third] = sortedSizes;

console.log("Part 2:", { first, second, third, multipliedId: first * second * third });