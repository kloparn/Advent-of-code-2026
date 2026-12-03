import { importFiledata, type FileObject } from "../helpers/utils.ts";

const parseData = (str: string): FileObject => {
    const strArr = str.split(/\n/);
    const map = strArr.map((row: string) => row.split("")); 

    return map;
}

const data: string[][] = importFiledata("./day-3/data.example", parseData);
// const data: string[][] = importFiledata("./day-3/data", parseData);

// -------------- Part 1 --------------------
let corners: { [key: string]: number[] } = {}
let squares: number = 0;

// count squares
for (let i = 0; i < data.length; i++) {
    for (let j = 0; j < data[i].length; j++) {
        if (data[i][j] === "#") {
            if (!corners[i]) corners[i] = [j];
            else corners[i].push(j);
        }
    }
}

for (let [_y1, xCords] of Object.entries(corners)) {
    // Have to be more than 1 point on a row
    if (xCords.length <= 1) continue;

    const y1 = Number(_y1)    
    xCords = structuredClone(xCords);

    outer: while (xCords.length > 1) {
        const x1 = xCords.shift()!;
        const xCordsCopy = structuredClone(xCords);

        for (const x2 of xCordsCopy) {
            const distance = x2 - x1;
            const y2Row = corners[y1 + distance];
            
            if (!y2Row) continue outer;
            if (y2Row.includes(x1) && y2Row.includes(x2)) squares++;
        }
    }
}

console.log(`Part 1: ${squares}`)

// -------------- Part 2 --------------------

// In part 2, the idea is that the squares can now be rotated, Which is find interesting.

// Reset
squares = 0;

const points: { x: number; y: number }[] = [];

for (const [_y, xCords] of Object.entries(corners)) {
    for (const x of xCords) {
        points.push({ x, y: Number(_y) });
    }
}

const uniqueSquares: { [key: string]: boolean } = {};

for (let i = 0; i < points.length; i++) {
    const point1 = points[i]!;

    for (let j = i + 1; j < points.length; j++) {
        const point2 = points[j]!;
        const xDistance = point2.x - point1.x;
        const yDistance = point2.y - point1.y;

        for (const direction of [1, -1]) {
            const x3 = point1.x - direction * yDistance;
            const y3 = point1.y + direction * xDistance;
            const x4 = point2.x - direction * yDistance;
            const y4 = point2.y + direction * xDistance;
            const row3 = corners[y3];
            const row4 = corners[y4];

            if (!row3 || !row4) continue;
            if (!row3.includes(x3) || !row4.includes(x4)) continue;

            const squareKey = [
                `${point1.x},${point1.y}`,
                `${point2.x},${point2.y}`,
                `${x3},${y3}`,
                `${x4},${y4}`,
            ].sort().join("|");

            if (uniqueSquares[squareKey]) continue;

            uniqueSquares[squareKey] = true;
            squares++;
        }
    }
}

console.log(`Part 2: ${squares}`);
