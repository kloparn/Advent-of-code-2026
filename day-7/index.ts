import { importFiledata } from "../helpers/utils.ts"

type Point = [number, number];

type PointInstruction =
    | { type: "at"; dot: string; point: Point }
    | { type: "offset"; dot: string; from: string; offset: Point }
    | { type: "between"; dot: string; first: string; second: string };

type PointMap = {
    [key: string]: Point;
}

const lavaFlowParser = (str: string): PointInstruction[] => {
    const instructions: PointInstruction[] = [];

    for (const rawInstruction of str.split(/\n/)) {
        const instruction = rawInstruction.trim();
        if (!instruction) continue;

        let match = instruction.match(/^([\w]+) is at ([+-]?\d+),([+-]?\d+)$/);
        if (match) {
            instructions.push({
                type: "at",
                dot: match[1],
                point: [Number(match[2]), Number(match[3])],
            });
            continue;
        }

        match = instruction.match(/^([\w]+) is ([+-]?\d+),([+-]?\d+) from ([\w]+)$/);
        if (match) {
            instructions.push({
                type: "offset",
                dot: match[1],
                offset: [Number(match[2]), Number(match[3])],
                from: match[4],
            });
            continue;
        }

        match = instruction.match(/^([\w]+) is between ([\w]+) and ([\w]+)$/);
        if (match) {
            instructions.push({
                type: "between",
                dot: match[1],
                first: match[2],
                second: match[3],
            });
            continue;
        }

        throw new Error(`Unrecognized instruction: ${instruction}`);
    }

    return instructions;
}

const instructions: PointInstruction[] = importFiledata("./day-7/data.example", lavaFlowParser);
// const instructions: PointInstruction[] = importFiledata("./day-7/data", lavaFlowParser);

const findPoints = (instructions: PointInstruction[]): PointMap => {
    const names = new Set<string>();

    for (const instruction of instructions) {
        names.add(instruction.dot);
        if (instruction.type === "offset") names.add(instruction.from);
        if (instruction.type === "between") {
            names.add(instruction.first);
            names.add(instruction.second);
        }
    }

    const dots = Array.from(names);
    const dotIndexes = new Map<string, number>();
    dots.forEach((dot, index) => dotIndexes.set(dot, index));
    const dotCount = dots.length;

    // Each instruction becomes one equation for x and one for y.
    const rows = instructions.map((instruction) => {
        const row = new Float64Array(dotCount + 2);
        const addCoefficient = (dot: string, coefficient: number) => {
            row[dotIndexes.get(dot)!] += coefficient;
        };

        if (instruction.type === "at") {
            addCoefficient(instruction.dot, 1);
            row[dotCount] = instruction.point[0];
            row[dotCount + 1] = instruction.point[1];
        } else if (instruction.type === "offset") {
            addCoefficient(instruction.dot, 1);
            addCoefficient(instruction.from, -1);
            row[dotCount] = instruction.offset[0];
            row[dotCount + 1] = instruction.offset[1];
        } else {
            addCoefficient(instruction.dot, 2);
            addCoefficient(instruction.first, -1);
            addCoefficient(instruction.second, -1);
        }

        return row;
    });

    const pivotRows = new Array<number>(dotCount).fill(-1);
    const epsilon = 1e-9;
    let pivotRow = 0;

    // Reduce the equations so determined coordinates can be read from their rows.
    for (let column = 0; column < dotCount && pivotRow < rows.length; column++) {
        let pivot = pivotRow;
        for (let row = pivotRow + 1; row < rows.length; row++) {
            if (Math.abs(rows[row][column]) > Math.abs(rows[pivot][column])) pivot = row;
        }
        if (Math.abs(rows[pivot][column]) < epsilon) continue;

        [rows[pivotRow], rows[pivot]] = [rows[pivot], rows[pivotRow]];
        const currentPivotRow = rows[pivotRow];
        const divisor = currentPivotRow[column];
        for (let index = column; index < dotCount + 2; index++) {
            currentPivotRow[index] /= divisor;
        }

        for (let row = 0; row < rows.length; row++) {
            if (row === pivotRow) continue;
            const currentRow = rows[row];
            const factor = currentRow[column];
            if (Math.abs(factor) < epsilon) continue;

            for (let index = column; index < dotCount + 2; index++) {
                currentRow[index] -= factor * currentPivotRow[index];
            }
        }

        pivotRows[column] = pivotRow;
        pivotRow++;
    }

    for (const row of rows) {
        const hasDot = row.slice(0, dotCount).some((value) => Math.abs(value) >= epsilon);
        if (!hasDot && (Math.abs(row[dotCount]) >= epsilon || Math.abs(row[dotCount + 1]) >= epsilon)) {
            throw new Error("The location instructions conflict");
        }
    }

    const points: PointMap = {};
    // Keep only dots that do not depend on any undetermined coordinates.
    for (let dotIndex = 0; dotIndex < dotCount; dotIndex++) {
        const rowIndex = pivotRows[dotIndex];
        if (rowIndex === -1) continue;

        const dependsOnUnknown = pivotRows.some((pivot, index) =>
            pivot === -1 && Math.abs(rows[rowIndex][index]) >= epsilon
        );
        if (dependsOnUnknown) continue;

        points[dots[dotIndex]] = [rows[rowIndex][dotCount], rows[rowIndex][dotCount + 1]];
    }

    return points;
}

const findDot = (dot: string, points: PointMap): Point => {
    const point = points[dot];
    if (!point) throw new Error(`The location of ${dot} is not determined`);

    return point;
}

const points = findPoints(instructions);

// ---------------- Part 1 ----------------
console.log("Part 1: ", findDot("SHOVEL", points));

// ---------------- Part 2 ----------------
console.log("Part 2: ", findDot("X", points));
