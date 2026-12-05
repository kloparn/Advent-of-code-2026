import { readFileSync } from "node:fs";

export type FileObject = {
    [key: string]: string | number | number[] | boolean | null | FileObject | FileObject[];
} | number[] | string[][] | string[] | string;

export const importFiledata = (path: string, parseFunction: (data: string) => FileObject): FileObject => {
    return parseFunction(readFileSync(path, "utf8"));
}

type PermutationOptions = {
    minLength: number;
    maxLength: number;
    allowRepeat?: boolean;
    uniqueSequences?: boolean;
};

export const getPermutations = <T>(items: T[],{ minLength, maxLength, allowRepeat = false, uniqueSequences = true,}: PermutationOptions): T[][] => {
    const source = uniqueSequences ? [...items].sort() : items;
    const result: T[][] = [];
    const used = new Array<boolean>(source.length).fill(false);
    const current: T[] = [];

    function backtrack() {
        if (current.length >= minLength) {
            result.push([...current]);
        }

        if (current.length === maxLength) {
            return;
        }

        for (let i = 0; i < source.length; i++) {
            if (!allowRepeat && used[i]) continue;
            
            if (uniqueSequences &&i > 0 &&source[i] === source[i - 1] &&!used[i - 1]) {
                continue;
            }

            used[i] = true;
            current.push(source[i]);
            backtrack();
            current.pop();
            used[i] = false;
        }
    }

    backtrack();
    return result;
}

export const numToOctal = (num: number): number => {
    // We will divide until we have a number 0.
    let result = [];

    while (num > 0) {
        const div = Math.floor(num / 8);
        const remainder = num % 8;

        result.unshift(remainder)

        num = div;
    }

    return Number(result.join(""))
}