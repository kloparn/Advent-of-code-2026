import { importFiledata } from "../helpers/utils.ts"

type mapPoints = {
    [key: string]: number[];
}

const GOAL = "SHOVEL"

const lavaFlowParser = (str: string): mapPoints => {
    const points: mapPoints = {};
    const instructions = str.split(/\n/);

    const findPoint = (dot: string): void => {
        if (points[dot]) return;

        const instruction = instructions.find((instruction) => instruction.startsWith(`${dot} is `));
        if (!instruction) throw new Error(`No instruction found for ${dot}`);

        if (instruction.includes(" is at ")) {
            const point = instruction.split(" is at ")[1].split(",").map(Number);

            points[dot] = point
            return;
        } else if (instruction.includes(" is ") && !instruction.includes(" between ")) {
            let [, dot2, xDist, yDist, dot1] = instruction.match(/^([\w]+) is ([+\-\d]+),([+\-\d]+) from ([\w]+)$/)!;
            findPoint(dot1);
            const point1 = points[dot1];

            const xD = Number(xDist), yD = Number(yDist);
            const point2 = [point1[0] + xD, point1[1] + yD];

            points[dot2] = point2;
        } else {
            const [, dot3, dot1, dot2] = instruction.match(/^([\w]+) is between ([\w]+) and ([\w]+)$/)!;
            findPoint(dot1);
            findPoint(dot2);
            const [x1, y1] = points[dot1];
            const [x2, y2] = points[dot2];
            const point3 = [Math.floor((x1 + x2) / 2), Math.floor((y1 + y2) / 2)]

            points[dot3] = point3;
        }
    }

    findPoint(GOAL);
    
    return points;
}

const mapPoints = importFiledata("./day-7/data.example", lavaFlowParser);
// const mapPoints = importFiledata("./day-7/data", lavaFlowParser);

console.log("Part 1: ", mapPoints[GOAL]);