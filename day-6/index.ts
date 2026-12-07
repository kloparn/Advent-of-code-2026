/*

    Note of the progress of this day:

    I've noticed that i am quite bad at visualy understanding of to find middle point of
    grids that are not in an actual "grid", and i am also bad at rotating from a set space.

    So i've had the use of AI teaching me how to make these types of findings.
    Everything is written by hand with the help here, wanted to keep AI low, but this day
    was tough
*/

import { importFiledata } from "../helpers/utils.ts";

type Lights = {
    [key: string]: Set<number>;
};

const parseRawDataToLights = (str: string): Lights => {
    const allLights: Lights = {};
    const rawRows = str.split(/\n/);

    for (const rawRow of rawRows) {
        const [firstLight, lightsString] = rawRow.split("-");
        const [light2, ...otherLights] = lightsString.split(",").map(Number);
        const light1 = Number(firstLight);

        if (!allLights[light1]) allLights[light1] = new Set();
        if (!allLights[light2]) allLights[light2] = new Set();
        allLights[light1].add(light2);
        allLights[light2].add(light1);

        for (const light of otherLights) {
            allLights[light1].add(light);
            if (!allLights[light]) allLights[light] = new Set();
            allLights[light].add(light1);
        }
    }

    return allLights;
};

// const lights: Lights = importFiledata("./day-6/data.example", parseRawDataToLights);
const lights: Lights = importFiledata("./day-6/data", parseRawDataToLights);

// ------------- Part 1 ----------------

const findCenter = (lightGraph: Lights): number[] => {
    const totalPoints = Object.keys(lightGraph).length;
    let centers: number[] = [];
    let minimumEccentricity = Infinity;

    for (const i in lightGraph) {
        if (!Object.hasOwn(lightGraph, i)) continue;

        const startLight = Number(i);
        const distances: Record<number, number> = { [startLight]: 0 };
        const queue = [startLight];

        let head = 0;
        let maximumDistance = 0;

        while (head < queue.length) {
            const currentLight = queue[head++];

            for (const neighborLight of lightGraph[currentLight]) {
                if (distances[neighborLight] === undefined) {
                    distances[neighborLight] = distances[currentLight] + 1;
                    maximumDistance = Math.max(
                        maximumDistance,
                        distances[neighborLight]
                    );
                    queue.push(neighborLight);
                }
            }
        }

        if (queue.length === totalPoints) {
            if (maximumDistance < minimumEccentricity) {
                minimumEccentricity = maximumDistance;
                centers = [startLight];
            } else if (maximumDistance === minimumEccentricity) {
                centers.push(startLight);
            }
        }
    }

    return centers;
};

console.log("Part 1: ", findCenter(lights));

// ------------- Part 2 ----------------
// Reconstruct the grid from three known points.

type Point = [number, number];
type LightPoints = Record<number, Set<number>>;

const buildGrid = (
    graph: LightPoints,
    [id1, p1]: [number, Point],
    [id2, p2]: [number, Point],
    [id3, p3]: [number, Point]
): Map<number, Point> => {
    const findDistances = (start: number) => {
        const distances: Record<number, number> = { [start]: 0 };
        const queue = [start];

        for (let i = 0; i < queue.length; i++) {
            for (const next of graph[queue[i]]) {
                if (distances[next] === undefined) {
                    distances[next] = distances[queue[i]] + 1;
                    queue.push(next);
                }
            }
        }

        return distances;
    };

    const [distancesFrom2, distancesFrom3] = [
        findDistances(id2),
        findDistances(id3),
    ];
    const coordinates = new Map<number, Point>([[id1, p1]]);
    const taken = new Set<string>([`${p1[0]},${p1[1]}`]);
    const queue: Array<[number, number]> = [];

    const directions: Point[] = [
        [p1[0] + 1, p1[1]],
        [p1[0] - 1, p1[1]],
        [p1[0], p1[1] + 1],
        [p1[0], p1[1] - 1],
    ];

    const candidates = Array.from(graph[id1]).map((neighbor) => ({
        neighbor,
        validDirections: directions.filter(
            ([x, y]) =>
                Math.abs(x - p2[0]) + Math.abs(y - p2[1]) === distancesFrom2[neighbor] &&
                Math.abs(x - p3[0]) + Math.abs(y - p3[1]) === distancesFrom3[neighbor]
        ),
    }));

    candidates.sort(
        (a, b) => a.validDirections.length - b.validDirections.length
    );

    let referenceNeighbor: number | undefined;
    for (const { neighbor, validDirections } of candidates) {
        const match = validDirections.find(([x, y]) => {
            if (taken.has(`${x},${y}`)) return false;
            if (referenceNeighbor === undefined) return true;

            const [refX, refY] = coordinates.get(referenceNeighbor)!;
            const sharesCorner = Array.from(graph[neighbor]).some(
                (other) => other !== id1 && graph[referenceNeighbor!].has(other)
            );
            const isPerpendicular =
                (x - p1[0]) * (refX - p1[0]) +
                (y - p1[1]) * (refY - p1[1]) === 0;
            return sharesCorner === isPerpendicular;
        })!;

        coordinates.set(neighbor, match);
        taken.add(`${match[0]},${match[1]}`);
        queue.push([neighbor, id1]);

        if (referenceNeighbor === undefined) referenceNeighbor = neighbor;
    }

    // Place remaining nodes relative to their parent.
    for (let i = 0; i < queue.length; i++) {
        const [current, parent] = queue[i];
        const [currentX, currentY] = coordinates.get(current)!;
        const [parentX, parentY] = coordinates.get(parent)!;

        for (const next of graph[current]) {
            if (coordinates.has(next)) continue;

            const side = Array.from(graph[next]).find(
                (neighbor) => neighbor !== current && graph[parent].has(neighbor)
            );

            const position: Point =
                side !== undefined
                    ? [
                        currentX + coordinates.get(side)![0] - parentX,
                        currentY + coordinates.get(side)![1] - parentY,
                    ]
                    : [
                        currentX + currentX - parentX,
                        currentY + currentY - parentY,
                    ];

            coordinates.set(next, position);
            queue.push([next, current]);
        }
    }

    return coordinates;
};

// const exampleGrid = buildGrid(
//     lights,
//     [1, [11, 20]],
//     [2, [10, 22]],
//     [3, [12, 20]]
// );
// console.log("Part 2: ", exampleGrid.get(7));
const grid = buildGrid(
    lights,
    [1, [47, 30]],
    [2, [29, 59]],
    [3, [56, 35]]
);

console.log("Part 2: ", grid.get(2026));

