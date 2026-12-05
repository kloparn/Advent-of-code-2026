import { importFiledata, getPermutations, type FileObject, numToOctal} from "../helpers/utils.ts"

const dataParse = (str: string): FileObject => {
    return str.split(" ").map((str) => str.replace(/[\[\]]/g, ""))
}

// const data: string[] = importFiledata("./day-5/data.example", dataParse);
const data: string[] = importFiledata("./day-5/data", dataParse);

const parseButtonPress = (num: number, action: string): number => {
    if (action.length === 1) {
            num = 10 * num + Number(action)
        } else if (action[0] === "*") {
            num = num === 0 ? 0 : num * Number(action.split("*")[1])
        } else if (action[0] === "/") {
            num = Math.floor(num / Number(action.split("/")[1]))
        } else if (action.includes("->")) {
            const [a,b] = action.split("->");
            num = Number(String(num).replaceAll(a,b));
        } else if (action === "oct") {
            num = numToOctal(num);
        } else if (action === "bksp") {
            num = Math.floor(num / 10)
        }

    return num;
}

// ---------------- Part 1 ---------------------
// At most 3 button presses.

let sum = 0;
let uniqueNumbers: { [key: string] : boolean} = { };
const queue: {acc: number, presses: number | undefined }[] = [{acc: 0, presses: 0}];

while (queue.length) {
    const { acc, presses } = queue.shift()!;

    // Three entries, we will check it's value
    if (presses! <= 3) {
        if (!uniqueNumbers[acc]) {
            uniqueNumbers[acc] = true;
            sum += acc;
        }
    }

    if (presses === 3) continue;

    // Let's push this into the queue with new states.
    for (const action of data) {
        queue.push({ acc: parseButtonPress(acc, action), presses: presses! + 1})
    }
}


console.log("Part 1: ", sum);

// ---------------------- Part 2 ------------------
// Now we can press up to 9999 times.
sum = 0;
queue.push({ acc: 0, presses: undefined })
uniqueNumbers = { "0" : true };

while (queue.length) {
    const { acc, presses } = queue.shift()!;

    // Let's push this into the queue with new states.
    for (const action of data) {
        const next = { acc: parseButtonPress(acc, action), presses };

        if (next.acc > 9999 || uniqueNumbers[next.acc]) continue;
        uniqueNumbers[next.acc] = true
        sum += next.acc
        queue.push(next);
    }
}


console.log("Part 2: ", sum);