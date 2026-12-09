import { importFiledata } from "../helpers/utils.ts";

type Mainboard = string[][];

const parseBoard = (input: string): Mainboard => {
  return input.split(/\n/).map((row: string): string[] => row.split(""));
}

// const inputBoard = importFiledata("./day-9/data.example", parseBoard);
const inputBoard = importFiledata("./day-9/data", parseBoard);

type Coordinate = [number, number];

const neighborCoordinatesByShape = {
  "|": ([x, y]: Coordinate): Coordinate[] => [[x, y - 1], [x, y + 1]],
  "-": ([x, y]: Coordinate): Coordinate[] => [[x - 1, y], [x + 1, y]],
  "F": ([x, y]: Coordinate): Coordinate[] => [[x, y + 1], [x + 1, y]],
  "7": ([x, y]: Coordinate): Coordinate[] => [[x, y + 1], [x - 1, y]],
  "L": ([x, y]: Coordinate): Coordinate[] => [[x, y - 1], [x + 1, y]],
  "J": ([x, y]: Coordinate): Coordinate[] => [[x, y - 1], [x - 1, y]]
}

const areNeighborCoordinatesInBounds = (board: Mainboard, [x1, y1]: Coordinate, [x2, y2]: Coordinate): boolean => {
  const boardWidth = board[0].length;
  const boardHeight = board.length;

  if (x1 < 0 || x1 > boardWidth - 1) return false
  if (x2 < 0 || x2 > boardWidth - 1) return false
  if (y1 < 0 || y1 > boardHeight - 1) return false
  if (y2 < 0 || y2 > boardHeight - 1) return false

  return true;
}

const areNeighborConnectionsCompatible = (board: Mainboard, current: Coordinate, candidateConnections: Coordinate[]): boolean => {
  const [x, y] = current;
  const adjacentCoordinates: Coordinate[] = [
    [x - 1, y],
    [x + 1, y],
    [x, y - 1],
    [x, y + 1]
  ];

  return adjacentCoordinates.every(([neighborX, neighborY]) => {
    const candidateConnects = candidateConnections.some(([connectionX, connectionY]) =>
      connectionX === neighborX && connectionY === neighborY);

    if (neighborX < 0 || neighborX >= board[0].length || neighborY < 0 || neighborY >= board.length) {
      return !candidateConnects;
    }

    const neighborTile = board[neighborY][neighborX];
    if (neighborTile === "#") return !candidateConnects;

    return Object.entries(neighborCoordinatesByShape)
      .filter(([shape]) => neighborTile === "." || shape === neighborTile)
      .some(([, getNeighborCoordinates]) => {
        const neighborConnectsBack = getNeighborCoordinates([neighborX, neighborY])
          .some(([connectionX, connectionY]) => connectionX === x && connectionY === y);
        return candidateConnects === neighborConnectsBack;
      });
  });
}

// ------------- Part 1 -------------

const repairBoard = (inputBoard: Mainboard): Mainboard => {
  const repairedBoard = structuredClone(inputBoard);

  let hasChanges = true;

  while (hasChanges) {
    // We reset to make sure we can go out of the loop if no updates are propegated.
    hasChanges = false;

    // While logic to check each row and spaces.
    for (let row = 0; row < inputBoard.length; row++) {
      for (let column = 0; column < inputBoard[row].length; column++) {
        const tile = repairedBoard[row][column];

        // Base case
        if (tile !== ".") continue;
        if (row === 0 && column === 0) repairedBoard[0][0] = "F";

        const shapeCandidates = Object.entries(neighborCoordinatesByShape)
          .map(([shape, getNeighborCoordinates]): [string, Coordinate[]] => [shape, getNeighborCoordinates([column, row])]);

        const inBoundsCandidates = shapeCandidates
          .filter(([_shape, [firstNeighbor, secondNeighbor]]): boolean => areNeighborCoordinatesInBounds(repairedBoard, firstNeighbor, secondNeighbor));

        const candidatesThatConnectBack = inBoundsCandidates
          .filter(([_shape, connections]): boolean =>
            areNeighborConnectionsCompatible(repairedBoard, [column, row], connections));

        if (candidatesThatConnectBack.length === 1) {
          hasChanges = true;
          repairedBoard[row][column] = candidatesThatConnectBack[0][0];
        }
      }
    }
  }

  return repairedBoard;
}

const partlyRepairedBoard = repairBoard(inputBoard);

const multiplyValues = {
  "|": 2,
  "-": 3,
  "F": 5,
  "7": 7,
  "L": 11,
  "J": 13
}

// Now we get the total printValue

let printTime = 0;

for(let i = 0; i < partlyRepairedBoard.length; i++) {
  for (let j = 0; j < partlyRepairedBoard[0].length; j++) {
    const addativeValue = (i + 1) + ( (j) * 1000 );
    const char = partlyRepairedBoard[i][j];
    const value = multiplyValues[char as keyof typeof multiplyValues]

    if (value) {
      printTime += addativeValue * value;
    }
  }
}

console.log("Part 1: ", printTime);

// ------------ Part 2 ---------------

const connectionsByShape: Record<string, string[]> = {
  "|": ["up", "down"],
  "-": ["left", "right"],
  "F": ["right", "down"],
  "7": ["left", "down"],
  "L": ["right", "up"],
  "J": ["left", "up"]
}

const directions = [
  { name: "up", opposite: "down", dx: 0, dy: -1 },
  { name: "right", opposite: "left", dx: 1, dy: 0 },
  { name: "down", opposite: "up", dx: 0, dy: 1 },
  { name: "left", opposite: "right", dx: -1, dy: 0 }
]

const findCircuit = (board: Mainboard): Mainboard => {
  const height = board.length;
  const width = board[0]?.length ?? 0;

  if (height === 0 || width === 0 || board.some((row) => row.length !== width)) throw new Error("The mainboard must be a non-empty rectangle.");

  const tiles = board.flat();
  const neighbors = Array.from({ length: tiles.length }, (_, index) => {
    const x = index % width;
    const y = Math.floor(index / width);
    return directions.map(({ dx, dy }) => {
      const neighborX = x + dx;
      const neighborY = y + dy;
      if (neighborX < 0 || neighborX >= width || neighborY < 0 || neighborY >= height) return -1;
      return neighborY * width + neighborX;
    });
  });
  const shapes = Object.keys(connectionsByShape);
  const candidates = tiles.map((tile) => {
    if (tile === "#") return [];
    if (tile === ".") return [...shapes];
    if (!connectionsByShape[tile]) throw new Error(`Unexpected mainboard tile: ${tile}`);
    return [tile];
  });
  const traceCount = tiles.filter((tile) => tile !== "#").length;

  const reduceCandidates = (possibleShapes: string[][], changedCell?: number): boolean => {
    const queue: number[] = [];
    const queued = new Uint8Array(tiles.length);
    const addToQueue = (cell: number): void => {
      if (cell < 0 || tiles[cell] === "#" || queued[cell]) return;
      queue.push(cell);
      queued[cell] = 1;
    };
    let head = 0;

    if (changedCell === undefined) {
      for (let cell = 0; cell < tiles.length; cell++) addToQueue(cell);
    } else {
      addToQueue(changedCell);
      for (const neighbor of neighbors[changedCell]) addToQueue(neighbor);
    }

    while (head < queue.length) {
      const cell = queue[head++];
      queued[cell] = 0;
      const validShapes = possibleShapes[cell].filter((shape) => {
        for (let direction = 0; direction < directions.length; direction++) {
          const neighbor = neighbors[cell][direction];
          const connects = connectionsByShape[shape].includes(directions[direction].name);

          if (neighbor < 0 || tiles[neighbor] === "#") {
            if (connects) return false;
            continue;
          }

          const hasMatchingConnection = possibleShapes[neighbor].some((neighborShape) =>
            connectionsByShape[neighborShape].includes(directions[direction].opposite) === connects);
          if (!hasMatchingConnection) return false;
        }
        return true;
      });

      if (validShapes.length === 0) return false;
      if (validShapes.length === possibleShapes[cell].length) continue;

      possibleShapes[cell] = validShapes;
      for (const neighbor of neighbors[cell]) addToQueue(neighbor);
    }

    return true;
  }

  const canReachAllTraces = (possibleShapes: string[][]): boolean => {
    const start = tiles.findIndex((tile) => tile !== "#");
    const visited = new Uint8Array(tiles.length);
    const queue = [start];
    visited[start] = 1;
    let visitedCount = 1;

    for (let head = 0; head < queue.length; head++) {
      const cell = queue[head];
      for (let direction = 0; direction < directions.length; direction++) {
        const neighbor = neighbors[cell][direction];
        if (neighbor < 0 || tiles[neighbor] === "#" || visited[neighbor]) continue;

        const canConnect = possibleShapes[cell].some((shape) =>
          connectionsByShape[shape].includes(directions[direction].name));
        if (!canConnect) continue;

        visited[neighbor] = 1;
        visitedCount++;
        queue.push(neighbor);
      }
    }

    return visitedCount === traceCount;
  }

  const hasNoSeparateLoop = (possibleShapes: string[][]): boolean => {
    const forcedConnections = Array.from({ length: tiles.length }, () => [] as number[]);

    for (let cell = 0; cell < tiles.length; cell++) {
      if (tiles[cell] === "#") continue;

      for (let direction = 0; direction < directions.length; direction++) {
        const neighbor = neighbors[cell][direction];
        if (neighbor < 0 || tiles[neighbor] === "#" || neighbor < cell) continue;

        const alwaysConnects = possibleShapes[cell].every((shape) =>
          connectionsByShape[shape].includes(directions[direction].name));
        if (!alwaysConnects) continue;

        forcedConnections[cell].push(neighbor);
        forcedConnections[neighbor].push(cell);
        if (forcedConnections[cell].length > 2 || forcedConnections[neighbor].length > 2) return false;
      }
    }

    const visited = new Uint8Array(tiles.length);
    for (let start = 0; start < tiles.length; start++) {
      if (tiles[start] === "#" || visited[start]) continue;

      const queue = [start];
      visited[start] = 1;
      let cellCount = 0;
      let edgeCount = 0;

      for (let head = 0; head < queue.length; head++) {
        const cell = queue[head];
        cellCount++;
        edgeCount += forcedConnections[cell].length;

        for (const neighbor of forcedConnections[cell]) {
          if (visited[neighbor]) continue;
          visited[neighbor] = 1;
          queue.push(neighbor);
        }
      }

      if (edgeCount / 2 >= cellCount && cellCount < traceCount) return false;
    }

    return true;
  }

  const findCircuitArrangement = (possibleShapes: string[][], changedCell?: number): string[][] | undefined => {
    if (!reduceCandidates(possibleShapes, changedCell) ||
        !canReachAllTraces(possibleShapes) ||
        !hasNoSeparateLoop(possibleShapes)) {
      return undefined;
    }

    let nextCell = -1;
    let fewestCandidates = shapes.length + 1;
    let fewestOpenNeighbors = directions.length + 1;

    for (let cell = 0; cell < tiles.length; cell++) {
      const candidateCount = possibleShapes[cell].length;
      if (candidateCount <= 1) continue;

      let openNeighbors = 0;
      for (const neighbor of neighbors[cell]) {
        if (neighbor >= 0 && tiles[neighbor] !== "#" && possibleShapes[neighbor].length > 1) {
          openNeighbors++;
        }
      }

      if (candidateCount < fewestCandidates ||
          (candidateCount === fewestCandidates && openNeighbors < fewestOpenNeighbors)) {
        nextCell = cell;
        fewestCandidates = candidateCount;
        fewestOpenNeighbors = openNeighbors;
      }
    }

    if (nextCell < 0) return possibleShapes;

    for (const shape of possibleShapes[nextCell]) {
      const nextCandidates = possibleShapes.map((shapes) => [...shapes]);
      nextCandidates[nextCell] = [shape];

      const solution = findCircuitArrangement(nextCandidates, nextCell);
      if (solution) return solution;
    }

    return undefined;
  }

  const solution = findCircuitArrangement(candidates);
  if (!solution) throw new Error("No single connected circuit can be formed from this mainboard.");

  return board.map((row, y) => row.map((tile, x) =>
    tile === "#" ? tile : solution[y * width + x][0]));
}

const fullyRepairedBoard = findCircuit(partlyRepairedBoard);
let partTwoPrintTime = 0;

for (let row = 0; row < fullyRepairedBoard.length; row++) {
  for (let column = 0; column < fullyRepairedBoard[row].length; column++) {
    const positionFactor = (row + 1) + (column * 1000);
    const tile = fullyRepairedBoard[row][column];
    const baseTime = multiplyValues[tile as keyof typeof multiplyValues];

    if (baseTime) {
      partTwoPrintTime += positionFactor * baseTime;
    }
  }
}

console.log("Part 2: ", partTwoPrintTime);
