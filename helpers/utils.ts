import { readFileSync } from "node:fs";

export type FileObject = {
    [key: string]: string | number | number[] | boolean | null | FileObject | FileObject[];
} | number[] | string[] & Iterable<string, number>;

export const importFiledata = (path: string, parseFunction: (data: string) => FileObject): FileObject => {
    return parseFunction(readFileSync(path, "utf8"));
}