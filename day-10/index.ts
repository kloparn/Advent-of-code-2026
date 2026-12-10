import { importFiledata } from "../helpers/utils.ts";

type snowMap = string[][]

type SnowMaps = snowMap[];

const mapParser = (input: string): SnowMaps => {
  const maps: SnowMaps = [];

  const rawMaps = input.split(/\n/);

  let mapIndex = 0;
  for (const line of rawMaps) {
    if (line === "") {
       mapIndex++;
       continue;
    }

    if (!maps[mapIndex]) maps[mapIndex] = [];
    maps[mapIndex].push(line.split(""));
  }

  return maps;
}

type RobotPositions = number[][];

type GoalPositions = [number, number, boolean][] | undefined;

const getRobotStartPositions = (map: snowMap): RobotPositions => {
  const robots: RobotPositions = [];

  // Robots are always in the second row
  const robotLine = map[1];

  let amountOfRobots = 0;
  for (const [index, char] of robotLine.entries()) if (char === "@") robots[amountOfRobots++] = [1, index]

  return robots;
}

const getGoalPositions = (map: snowMap): GoalPositions => {
  let goals: GoalPositions;

  // Goals are always on the second to last row
  const goalLine = map[map.length - 2];

  for (const [index, char] of goalLine!.entries()) {
    if (char === "S") {
      if (goals === undefined) goals = [[map.length - 2, index, true]]
      else goals.push([map.length - 2, index, true])
    }
  }

  return goals;
}

// A depth first search to look for valid goals.
const find = (map: snowMap, robot: number[], goals: GoalPositions, visited: { [key: string]: number } = {}, steps: number = 0): number => {
  const [y, x] = robot;
  const key = robot.join("|");
  if (visited[key] !== undefined && visited[key] <= steps) return Infinity;
  visited[key] = steps;

  const isOnGoal = goals!.some((goal) => goal[0] === y && goal[1] === x);
  if (isOnGoal) return steps;

  let goalDistance = Infinity;
  const directions = [[1, 0], [0, 1], [-1, 0], [0, -1]];

  for (const [dy, dx] of directions) {
    const ny = y + dy;
    const nx = x + dx;

    if (["@", "S", "."].includes(map[ny]?.[nx])) {
      goalDistance = Math.min(goalDistance, find(map, [ny, nx], goals, visited, steps + 1));
    }
  }

  return goalDistance;
}

const maps = importFiledata("./day-10/data.example", mapParser);
// const maps = importFiledata("./day-10/data", mapParser);

let multipledRobotDistance = 0;

// For each map, sum the shortest routes for the robots in their separate areas.
for (const map of maps) {
  const robotStartPositions = getRobotStartPositions(map);
  const goalPositions = getGoalPositions(map);
  let robotDistancesToGoal = 0;

  for (const robot of robotStartPositions) {
    const distance = find(map, robot, goalPositions);
    if (!Number.isFinite(distance)) throw Error("Something odd happened, didn't find goal");
    robotDistancesToGoal += distance;
  }

  if (multipledRobotDistance === 0) multipledRobotDistance = robotDistancesToGoal;
  else multipledRobotDistance *= robotDistancesToGoal;
}

console.log("Part 1: ", multipledRobotDistance);

// ------------- Part 2 -------------
const getShelterDistances = (map: snowMap, goals: [number, number, boolean][]): Map<string, number> => {
  const directions = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const shelterDistances = new Map<string, number>();
  const tilesToVisit = goals.map(([y, x]) => [y, x]);

  for (const [y, x] of tilesToVisit) shelterDistances.set(`${y}|${x}`, 0);

  for (let index = 0; index < tilesToVisit.length; index++) {
    const [y, x] = tilesToVisit[index];
    const distance = shelterDistances.get(`${y}|${x}`)!;

    for (const [dy, dx] of directions) {
      const ny = y + dy;
      const nx = x + dx;
      const key = `${ny}|${nx}`;

      if (["@", "S", "."].includes(map[ny]?.[nx]) && !shelterDistances.has(key)) {
        shelterDistances.set(key, distance + 1);
        tilesToVisit.push([ny, nx]);
      }
    }
  }

  return shelterDistances;
}

const moveRobots = (map: snowMap, robots: RobotPositions, [dy, dx]: number[]): RobotPositions => {
  const nextPositions = [...robots];
  const occupiedPositions = new Set(robots.map(robot => robot.join("|")));
  const frontToBackRobotIndices = robots.map((_, index) => index).sort((a, b) =>
    (robots[b][0] - robots[a][0]) * dy + (robots[b][1] - robots[a][1]) * dx
  );

  for (const index of frontToBackRobotIndices) {
    const [y, x] = robots[index];
    const ny = y + dy;
    const nx = x + dx;
    occupiedPositions.delete(`${y}|${x}`);

    if (["@", "S", "."].includes(map[ny]?.[nx]) && !occupiedPositions.has(`${ny}|${nx}`)) {
      nextPositions[index] = [ny, nx];
    }
    occupiedPositions.add(nextPositions[index].join("|"));
  }

  return nextPositions;
}

type RobotState = { robots: RobotPositions, steps: number, priority: number };

const findShortest = (map: snowMap, robots: RobotPositions, goals: GoalPositions): number => {
  if (!goals || goals.length === 0) throw Error("No shelters found");

  const directions = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const goalSet = new Set(goals.map(([y, x]) => `${y}|${x}`));
  const shelterDistances = getShelterDistances(map, goals);

  // Broadcasts move robots together, so the lower bound is the maximum, not the sum.
  const getMinimumRemainingSteps = (positions: RobotPositions): number =>
    Math.max(0, ...positions.map(([y, x]) => shelterDistances.get(`${y}|${x}`) ?? Infinity));

  const pendingStates: RobotState[] = [];
  const hasHigherPriority = (a: RobotState, b: RobotState): boolean =>
    a.priority < b.priority || (a.priority === b.priority && a.steps > b.steps);

  const addPendingState = (state: RobotState): void => {
    pendingStates.push(state);
    let index = pendingStates.length - 1;

    while (index > 0) {
      const parentIndex = Math.floor((index - 1) / 2);
      if (!hasHigherPriority(pendingStates[index], pendingStates[parentIndex])) break;
      [pendingStates[index], pendingStates[parentIndex]] = [pendingStates[parentIndex], pendingStates[index]];
      index = parentIndex;
    }
  }

  const takeNextState = (): RobotState => {
    const nextState = pendingStates[0];
    const lastState = pendingStates.pop()!;

    if (pendingStates.length > 0) {
      pendingStates[0] = lastState;
      let index = 0;

      while (index * 2 + 1 < pendingStates.length) {
        let childIndex = index * 2 + 1;
        if (childIndex + 1 < pendingStates.length && hasHigherPriority(pendingStates[childIndex + 1], pendingStates[childIndex])) childIndex++;
        if (!hasHigherPriority(pendingStates[childIndex], pendingStates[index])) break;
        [pendingStates[index], pendingStates[childIndex]] = [pendingStates[childIndex], pendingStates[index]];
        index = childIndex;
      }
    }

    return nextState;
  }

  const minimumRemainingSteps = getMinimumRemainingSteps(robots);
  if (!Number.isFinite(minimumRemainingSteps)) return -1;

  const bestSteps = new Map<string, number>();
  bestSteps.set(robots.map(robot => robot.join("|")).join(":"), 0);
  addPendingState({ robots, steps: 0, priority: minimumRemainingSteps });

  while (pendingStates.length > 0) {
    const { robots: currentRobots, steps } = takeNextState();
    const key = currentRobots.map(robot => robot.join("|")).join(":");
    if (steps !== bestSteps.get(key)) continue;

    const allOnGoals = currentRobots.every(([y, x]) => goalSet.has(`${y}|${x}`));
    if (allOnGoals) return steps;

    for (const direction of directions) {
      const nextPositions = moveRobots(map, currentRobots, direction);
      const nextKey = nextPositions.map(robot => robot.join("|")).join(":");
      const nextSteps = steps + 1;

      if (nextSteps < (bestSteps.get(nextKey) ?? Infinity)) {
        const remainingSteps = getMinimumRemainingSteps(nextPositions);
        if (!Number.isFinite(remainingSteps)) continue;
        bestSteps.set(nextKey, nextSteps);
        addPendingState({ robots: nextPositions, steps: nextSteps, priority: nextSteps + remainingSteps });
      }
    }
  }

  return -1;
}

// Reset
multipledRobotDistance = 0;

for(const map of maps) {
  const robotStartPositions = getRobotStartPositions(map);
  const goalPositions = getGoalPositions(map);

  const distance = findShortest(map, robotStartPositions, goalPositions);
  if (distance === -1) throw Error("Something odd happened, didn't find goal");

  if (multipledRobotDistance === 0) multipledRobotDistance = distance;
  else multipledRobotDistance *= distance;
}

console.log("Part 2: ", multipledRobotDistance);